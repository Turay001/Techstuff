import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import { createRequire } from 'node:module'
import { chromium } from '@playwright/test'

const require = createRequire(import.meta.url)
const axePath = require.resolve('axe-core/axe.min.js')
const axeSource = await fs.readFile(axePath, 'utf8')
const base = (process.env.QA_BASE_URL || 'http://127.0.0.1:8787').replace(/\/+$/, '')
const adminEmail = process.env.QA_ADMIN_EMAIL || 'admin@techstuff.test'
const adminPassword = process.env.QA_ADMIN_PASSWORD || 'qa-admin-password'
const outDir = 'docs/screenshots/product-requests'
const tags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']
const report = { base, scans: [] }
const failures = []

await fs.mkdir(outDir, { recursive: true })
const browser = await chromium.launch({ channel: 'chrome', headless: true })

async function scan(page, label, { allow = [] } = {}) {
  // The app sends a strict script-src CSP. Inject axe through the DevTools
  // runtime rather than an inline <script>, so the production policy stays on.
  await page.evaluate(axeSource)
  const result = await page.evaluate(async (runTags) => {
    // eslint-disable-next-line no-undef
    return axe.run(document, {
      runOnly: { type: 'tag', values: runTags },
    })
  }, tags)
  const violations = result.violations.map((violation) => ({
    id: violation.id,
    impact: violation.impact,
    help: violation.help,
    nodes: violation.nodes.map((node) => node.target.join(' ')),
  }))
  report.scans.push({ label, violations })
  const blocking = violations.filter(
    (violation) =>
      ['serious', 'critical'].includes(violation.impact) && !allow.includes(violation.id),
  )
  if (blocking.length > 0) {
    failures.push(`${label}: ${blocking.map((item) => `${item.id} (${item.help})`).join('; ')}`)
  }
  console.log(
    `${label}: ${violations.length === 0 ? 'no violations' : `${violations.length} violation(s)`}`,
  )
  for (const violation of violations) {
    console.log(`  - ${violation.impact}: ${violation.id} — ${violation.help}`)
    for (const node of violation.nodes.slice(0, 5)) console.log(`      ${node}`)
  }
}

try {
  const publicContext = await browser.newContext({ viewport: { width: 1440, height: 900 } })
  const publicPage = await publicContext.newPage()
  await publicPage.goto(`${base}/request-product`, { waitUntil: 'networkidle' })
  await scan(publicPage, 'request-product (desktop)')

  const mobileContext = await browser.newContext({ viewport: { width: 390, height: 844 } })
  const mobilePage = await mobileContext.newPage()
  await mobilePage.goto(`${base}/request-product`, { waitUntil: 'networkidle' })
  await scan(mobilePage, 'request-product (mobile)')

  const adminContext = await browser.newContext({ viewport: { width: 1440, height: 900 } })
  const adminPage = await adminContext.newPage()
  await adminPage.goto(`${base}/admin/login`, { waitUntil: 'networkidle' })
  await scan(adminPage, 'admin-login')

  await adminPage.locator('#adminEmail').fill(adminEmail)
  await adminPage.locator('#adminPassword').fill(adminPassword)
  await adminPage.getByRole('button', { name: /SIGN IN/ }).click()
  await adminPage.waitForURL(/\/admin\/requests$/)
  await adminPage.getByRole('heading', { level: 1, name: 'Product requests' }).waitFor()
  await scan(adminPage, 'admin-requests')

  const listResponse = await adminContext.request.get(
    `${base}/api/admin/requests?page=1&pageSize=1`,
  )
  const list = await listResponse.json()
  if (list.items?.[0]) {
    await adminPage.goto(`${base}/admin/requests/${list.items[0].id}`, {
      waitUntil: 'networkidle',
    })
    await adminPage.getByRole('heading', { level: 1 }).waitFor()
    await scan(adminPage, 'admin-request-detail')
  }

  await publicContext.close()
  await mobileContext.close()
  await adminContext.close()
} catch (error) {
  failures.push(error instanceof Error ? error.stack || error.message : String(error))
  console.error(error)
} finally {
  await browser.close()
  report.ok = failures.length === 0
  report.failures = failures
  await fs.writeFile(`${outDir}/axe-report.json`, JSON.stringify(report, null, 2))
  console.log(JSON.stringify({ ok: report.ok, failures, report: `${outDir}/axe-report.json` }, null, 2))
}

assert.deepEqual(failures, [])
