import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import { chromium } from '@playwright/test'

/*
 * End-to-end QA for the product request flow and the private request desk.
 *
 * Start the built app first (Express serves dist and the API):
 *   npm run build
 *   DATA_DIR=./data ADMIN_EMAIL=... ADMIN_PASSWORD=... npm start
 *
 * Then run:
 *   QA_BASE_URL=http://127.0.0.1:8787 \
 *   QA_ADMIN_EMAIL=... QA_ADMIN_PASSWORD=... \
 *   node scripts/qa-product-requests.mjs
 */

const base = (process.env.QA_BASE_URL || 'http://127.0.0.1:8787').replace(/\/+$/, '')
const adminEmail = process.env.QA_ADMIN_EMAIL || 'admin@techstuff.test'
const adminPassword = process.env.QA_ADMIN_PASSWORD || 'qa-admin-password'
const outDir = 'docs/screenshots/product-requests'

const pngBytes = new Uint8Array([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44,
  0x52, 0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x01, 0x08, 0x02, 0x00, 0x00, 0x00,
])

await fs.mkdir(outDir, { recursive: true })

const browser = await chromium.launch({ channel: 'chrome', headless: true })
const failures = []
const results = { base, steps: [], publicReference: null, issues: failures }

function pass(message) {
  results.steps.push(message)
  console.log(`  ok - ${message}`)
}

async function noHorizontalOverflow(page, label) {
  const { scrollWidth, innerWidth } = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }))
  assert.ok(
    scrollWidth <= innerWidth + 1,
    `${label}: horizontal overflow (${scrollWidth} > ${innerWidth})`,
  )
  pass(`${label}: no horizontal overflow at ${innerWidth}px`)
}

try {
  /* ------------------------------------------------------------------ *
   * Public request flow (desktop, with an attachment and AI fallback)
   * ------------------------------------------------------------------ */
  const publicContext = await browser.newContext({
    viewport: { width: 1440, height: 900 },
  })
  const page = await publicContext.newPage()
  const consoleErrors = []
  page.on('pageerror', (error) => consoleErrors.push(`pageerror: ${error.message}`))
  page.on('console', (message) => {
    // The AI-unavailable check intentionally receives a 503; that is covered
    // by the explicit fallback assertion below.
    if (message.type() === 'error' && !/503/.test(message.text())) {
      consoleErrors.push(`console: ${message.text()}`)
    }
  })
  page.on('response', (response) => {
    if (response.status() >= 500 && !response.url().endsWith('/api/product-requests/extract')) {
      consoleErrors.push(`http ${response.status()}: ${response.url()}`)
    }
  })

  await page.goto(`${base}/request-product`, { waitUntil: 'networkidle' })
  await page.getByRole('heading', { level: 1, name: 'What are you looking for?' }).waitFor()
  pass('public request page rendered with a single h1')
  await noHorizontalOverflow(page, 'request page (desktop)')

  await page.locator('label', { hasText: 'Computers and Laptops' }).click()
  await page.locator('#productDescription').fill(
    'I need a reliable laptop for school work, light design projects and everyday browsing.',
  )
  await page.locator('#productName').fill('Dell Latitude laptop')
  await page.locator('#brandPreference').fill('Dell')
  await page.getByRole('button', { name: /CONTINUE/ }).click()

  await page.locator('input[type="file"]').setInputFiles({
    name: 'reference.png',
    mimeType: 'image/png',
    buffer: Buffer.from(pngBytes),
  })
  await page.getByText(/· Uploaded/).first().waitFor({ timeout: 20_000 })
  pass('attachment uploaded and marked ready')

  const aiButton = page.getByRole('button', { name: /Check for product details/i })
  await aiButton.waitFor()
  await aiButton.click()
  await page.getByText(/not configured/i).waitFor({ timeout: 20_000 })
  pass('AI-unavailable fallback is shown without blocking the upload')
  await page.getByRole('button', { name: /CONTINUE/ }).click()

  await page.locator('#estimatedBudget').fill('7500')
  await page.locator('#currency').selectOption('USD')
  await page.locator('#deliveryTimeline').selectOption('within-two-weeks')
  await page.getByRole('button', { name: /CONTINUE/ }).click()

  await page.locator('#clientName').fill('Aminata Kamara')
  await page.locator('#organization').fill('QA Test Organisation')
  await page.locator('#email').fill('aminata.qa@example.com')
  await page.locator('#phone').fill('+232 76 123456')
  await page.locator('#location').fill('12 Wilkinson Road, Freetown')
  await page.locator('#contactPreference').selectOption('whatsapp')
  await page.getByRole('button', { name: /CONTINUE/ }).click()

  await page.locator('#privacyConsent').check()
  await page.getByRole('button', { name: /SUBMIT PRODUCT REQUEST/ }).click()
  await page
    .getByRole('heading', { level: 1, name: /request has been received/i })
    .waitFor({ timeout: 20_000 })
  const reference = (await page.getByText(/^TS-PR-\d{8}-[A-F0-9]{6}$/).textContent())?.trim()
  assert.match(reference ?? '', /^TS-PR-\d{8}-[A-F0-9]{6}$/)
  results.publicReference = reference
  pass(`request submitted and confirmation rendered (${reference})`)
  await page.screenshot({ path: `${outDir}/desktop-confirmation.png`, fullPage: true })

  assert.deepEqual(consoleErrors, [], 'public flow produced browser errors')
  pass('public flow produced no console, page or 5xx errors')

  /* ------------------------------------------------------------------ *
   * Admin access control and request desk
   * ------------------------------------------------------------------ */
  const adminContext = await browser.newContext({ viewport: { width: 1440, height: 900 } })
  const adminPage = await adminContext.newPage()
  const adminErrors = []
  adminPage.on('pageerror', (error) => adminErrors.push(`pageerror: ${error.message}`))
  adminPage.on('console', (message) => {
    // The unauthenticated session probe on the sign-in page is expected to 401.
    if (message.type() === 'error' && !/401/.test(message.text())) {
      adminErrors.push(`console: ${message.text()}`)
    }
  })

  await adminPage.goto(`${base}/admin/requests`, { waitUntil: 'networkidle' })
  await adminPage.waitForURL(/\/admin\/login$/)
  pass('anonymous visitor is redirected from the request desk to sign in')

  await adminPage.locator('#adminEmail').fill(adminEmail)
  await adminPage.locator('#adminPassword').fill(adminPassword)
  await adminPage.getByRole('button', { name: /SIGN IN/ }).click()
  await adminPage.waitForURL(/\/admin\/requests$/)
  await adminPage.getByRole('heading', { level: 1, name: 'Product requests' }).waitFor()
  pass('admin sign-in succeeds and the request list renders')
  await adminPage.screenshot({ path: `${outDir}/desktop-admin-list.png`, fullPage: true })

  await adminPage.locator('#requestSearch').fill(reference)
  await adminPage.getByRole('button', { name: /APPLY FILTERS/ }).click()
  await adminPage.getByRole('link', { name: new RegExp(reference) }).click()
  await adminPage.waitForURL(/\/admin\/requests\/\d+$/)
  await adminPage.getByRole('heading', { level: 1, name: 'Aminata Kamara' }).waitFor()
  await adminPage.getByText('reference.png').waitFor()
  pass('search finds the submitted request and the private attachment is listed')

  const attachmentHref = await adminPage
    .getByRole('link', { name: /DOWNLOAD/ })
    .first()
    .getAttribute('href')
  assert.ok(attachmentHref, 'attachment download link is present')

  const anonymousDownload = await publicContext.request.get(`${base}${attachmentHref}`)
  assert.equal(anonymousDownload.status(), 401)
  const adminDownload = await adminContext.request.get(`${base}${attachmentHref}`)
  assert.equal(adminDownload.status(), 200)
  assert.match(adminDownload.headers()['content-disposition'] ?? '', /^attachment;/)
  const downloaded = Buffer.from(await adminDownload.body())
  assert.equal(downloaded.subarray(0, 8).toString('hex'), Buffer.from(pngBytes).subarray(0, 8).toString('hex'))
  pass('attachments are private to signed-in staff and download correctly')

  await adminPage.locator('#requestStatusUpdate').selectOption('under-review')
  await adminPage.locator('#statusNote').fill('QA: checking supplier availability.')
  await adminPage.locator('#sourcingDetails').fill('QA: two suppliers can supply this specification.')
  await adminPage.locator('#quotationAmount').fill('12500')
  await adminPage.locator('#quotationNotes').fill('QA: quotation valid for seven days.')
  await adminPage.getByRole('button', { name: /SAVE CHANGES/ }).click()
  await adminPage.getByText(/Status changed to/i).waitFor({ timeout: 20_000 })
  pass('status, sourcing and quotation details saved')

  await adminPage.locator('#internalNote').fill('QA: called the client and confirmed the delivery address.')
  await adminPage.getByRole('button', { name: /SAVE NOTE/ }).click()
  await adminPage.getByText(/QA: called the client and confirmed the delivery address\./).waitFor()
  pass('internal note saved and rendered')

  await adminPage.getByText(/skipped/i).first().waitFor({ timeout: 20_000 })
  pass('skipped notifications are recorded instead of blocking the workflow')
  await adminPage.screenshot({ path: `${outDir}/desktop-admin-detail.png`, fullPage: true })

  assert.deepEqual(adminErrors, [], 'admin flow produced browser errors')
  pass('admin flow produced no console or page errors')

  /* ------------------------------------------------------------------ *
   * Mobile layout
   * ------------------------------------------------------------------ */
  const mobileContext = await browser.newContext({ viewport: { width: 390, height: 844 } })
  const mobilePage = await mobileContext.newPage()
  await mobilePage.goto(`${base}/request-product`, { waitUntil: 'networkidle' })
  await noHorizontalOverflow(mobilePage, 'request page (mobile)')
  await mobilePage.screenshot({ path: `${outDir}/mobile-request.png`, fullPage: true })

  await mobilePage.goto(`${base}/admin/login`, { waitUntil: 'networkidle' })
  await noHorizontalOverflow(mobilePage, 'admin sign-in (mobile)')
  await mobilePage.screenshot({ path: `${outDir}/mobile-admin-login.png`, fullPage: true })

  await mobilePage.locator('#adminEmail').fill(adminEmail)
  await mobilePage.locator('#adminPassword').fill(adminPassword)
  await mobilePage.getByRole('button', { name: /SIGN IN/ }).click()
  await mobilePage.waitForURL(/\/admin\/requests$/)
  await mobilePage.getByRole('heading', { level: 1, name: 'Product requests' }).waitFor()
  await noHorizontalOverflow(mobilePage, 'admin request list (mobile)')
  await mobilePage.screenshot({ path: `${outDir}/mobile-admin-list.png`, fullPage: true })

  await mobilePage.getByRole('link', { name: new RegExp(reference ?? 'TS-PR-') }).first().click()
  await mobilePage.waitForURL(/\/admin\/requests\/\d+$/)
  await mobilePage.getByRole('heading', { level: 1, name: 'Aminata Kamara' }).waitFor()
  await noHorizontalOverflow(mobilePage, 'admin request detail (mobile)')
  await mobilePage.screenshot({ path: `${outDir}/mobile-admin-detail.png`, fullPage: true })
  pass('admin list and detail remain usable on mobile')

  await mobilePage.goto(`${base}/products`, { waitUntil: 'networkidle' })
  const requestLinkVisible = await mobilePage
    .getByRole('link', { name: /Request a Product/i })
    .first()
    .isVisible()
  assert.ok(requestLinkVisible, 'discovery entry point is visible on mobile')
  pass('discovery entry point is visible in mobile navigation/content')

  await publicContext.close()
  await adminContext.close()
  await mobileContext.close()
} catch (error) {
  failures.push(error instanceof Error ? error.stack || error.message : String(error))
  console.error(error)
} finally {
  await browser.close()
  await fs.writeFile(`${outDir}/qa-report.json`, JSON.stringify(results, null, 2))
  console.log(
    JSON.stringify(
      {
        ok: failures.length === 0,
        reference: results.publicReference,
        steps: results.steps.length,
        failures,
        report: `${outDir}/qa-report.json`,
      },
      null,
      2,
    ),
  )
}

if (failures.length > 0) process.exitCode = 1
