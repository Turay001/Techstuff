import { chromium } from '@playwright/test'

const base = 'http://127.0.0.1:4173'
const browser = await chromium.launch({ channel: 'chrome', headless: true })
const context = await browser.newContext({ viewport: { width: 1440, height: 900 } })
const page = await context.newPage()
const issues = []
const check = (name, condition, detail = '') => {
  console.log(`${condition ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`)
  if (!condition) issues.push(`${name}${detail ? ` — ${detail}` : ''}`)
}

// --- Home experience ---
await page.goto(base + '/', { waitUntil: 'networkidle' })
await page.waitForTimeout(5200)
check('home canvas rendered', (await page.locator('canvas').count()) === 1)
check('home HUD present', (await page.locator('header.hud').count()) === 1)
const sectionIds = ['core', 'identity', 'divisions', 'directory', 'contact']
const sections = await page.evaluate((ids) => ids.map((id) => Boolean(document.getElementById(id))), sectionIds)
check('home section anchors present', sections.every(Boolean), JSON.stringify(sections))
const preloaderCleared = await page
  .waitForFunction(
    () =>
      !Array.from(document.querySelectorAll('div')).some(
        (d) =>
          d.textContent?.includes('TECHSTUFF ENVIRONMENT') &&
          Number(getComputedStyle(d).opacity) > 0 &&
          d.getBoundingClientRect().width > 0,
      ),
    null,
    { timeout: 12000 },
  )
  .then(() => true)
  .catch(() => false)
check('home preloader cleared', preloaderCleared)

await page.getByRole('button', { name: '[INDEX]' }).click()
await page.waitForTimeout(400)
check('index overlay opens', await page.locator('#index-overlay').isVisible())
await page.keyboard.press('Escape')
await page.waitForTimeout(300)
check('index overlay closes on Escape', !(await page.locator('#index-overlay').isVisible().catch(() => false)))

await page.evaluate(() => document.getElementById('directory')?.scrollIntoView())
await page.waitForTimeout(1000)
const inspect = page.getByRole('button', { name: /^INSPECT$/ }).first()
if (await inspect.count()) {
  await inspect.click()
  await page.waitForTimeout(400)
  const dialog = page.locator('[role="dialog"]').first()
  check('artifact detail dialog opens', await dialog.isVisible().catch(() => false))
  await page.keyboard.press('Escape')
  await page.waitForTimeout(300)
  check('artifact detail dialog closes', !(await dialog.isVisible().catch(() => false)))
} else {
  check('artifact inspect control exists', false)
}

// --- Contact form validation + handoff ---
await page.goto(base + '/contact', { waitUntil: 'networkidle' })
await page.waitForTimeout(600)
await page.getByRole('button', { name: '[ PREPARE MESSAGE ]' }).click()
await page.waitForTimeout(300)
const invalidCount = await page.locator('[aria-invalid="true"]').count()
check('contact empty submit flags required fields', invalidCount === 3, `aria-invalid=${invalidCount}`)
const focused = await page.evaluate(() => document.activeElement?.id)
check('contact focus moves to first invalid field', focused === 'fullName', `focused=${focused}`)
const errorCount = await page.locator('[id$="-error"]').count()
check('contact renders inline error messages', errorCount === 3, `errors=${errorCount}`)

await page.fill('#fullName', 'QA Tester')
await page.fill('#email', 'qa@example.com')
await page.fill('#message', 'This is an automated QA message. Please ignore.')
const popupPromise = context.waitForEvent('page', { timeout: 5000 }).catch(() => null)
await page.getByRole('button', { name: '[ PREPARE MESSAGE ]' }).click()
const popup = await popupPromise
await page.waitForTimeout(500)
const status = await page.getByRole('status').textContent().catch(() => '')
check('contact form explains handoff', /Nothing is submitted/i.test(status ?? ''), status?.trim())
if (popup) {
  const url = popup.url()
  check('contact handoff opens WhatsApp', /whatsapp\.com/.test(url) && url.includes('23274260405'), url.slice(0, 80))
  await popup.close()
} else {
  check('contact handoff opens WhatsApp', false, 'no popup opened')
}

// --- Partnership form validation + handoff ---
await page.goto(base + '/partnerships', { waitUntil: 'networkidle' })
await page.waitForTimeout(600)
await page.getByRole('button', { name: '[ PREPARE ENQUIRY ]' }).click()
await page.waitForTimeout(300)
const partnerInvalid = await page.locator('[aria-invalid="true"]').count()
check('partnership empty submit flags required fields', partnerInvalid === 4, `aria-invalid=${partnerInvalid}`)
await page.fill('#organizationName', 'QA Org')
await page.fill('#contactName', 'QA Tester')
await page.fill('#email', 'qa@example.com')
await page.fill('#proposal', 'Automated QA collaboration proposal.')
const partnerPopupPromise = context.waitForEvent('page', { timeout: 5000 }).catch(() => null)
await page.getByRole('button', { name: '[ PREPARE ENQUIRY ]' }).click()
const partnerPopup = await partnerPopupPromise
await page.waitForTimeout(500)
const partnerStatus = await page.getByRole('status').textContent().catch(() => '')
check('partnership form explains handoff', /Nothing is submitted/i.test(partnerStatus ?? ''), partnerStatus?.trim())
if (partnerPopup) {
  check('partnership handoff opens WhatsApp', /whatsapp\.com/.test(partnerPopup.url()) && partnerPopup.url().includes('23274260405'), partnerPopup.url().slice(0, 80))
  await partnerPopup.close()
} else {
  check('partnership handoff opens WhatsApp', false, 'no popup opened')
}

// --- Mobile navigation ---
await page.setViewportSize({ width: 390, height: 844 })
await page.goto(base + '/about', { waitUntil: 'networkidle' })
await page.waitForTimeout(800)
const mobileNav = page.getByRole('navigation', { name: 'Primary mobile' })
check('mobile nav present', await mobileNav.isVisible())
const mobileLinks = await mobileNav.getByRole('link').allTextContents()
check('mobile nav exposes all sections', mobileLinks.length >= 7, mobileLinks.join(', '))
await mobileNav.getByRole('link', { name: 'ACADEMY' }).click()
await page.waitForTimeout(900)
check('mobile nav navigates to Academy', new URL(page.url()).pathname === '/academy', page.url())
const academyRegister = page.getByRole('link', { name: /REGISTER FOR THE MASTERCLASS/i }).first()
check('Academy registration CTA present', (await academyRegister.count()) > 0)
if (await academyRegister.count()) {
  const href = await academyRegister.getAttribute('href')
  check('Academy registration CTA points to configured URL', href === 'https://turay001.github.io/techstuff-os-site/', href ?? '')
}
const pageText = await page.locator('body').innerText()
check('Academy publishes configured fee', pageText.includes('NLe 650'))
check('Academy publishes payment method', pageText.includes('Orange Money only'))
check('Academy marks venue pending', /Venue[\s\S]{0,40}To be confirmed|Venue[\s\S]{0,40}to be confirmed/i.test(pageText))
check('Academy avoids public placeholder tokens', !/\[PLACEHOLDER\]/i.test(pageText))

// --- Legacy redirects from a real click path ---
await page.goto(base + '/divisions', { waitUntil: 'networkidle' })
check('legacy /divisions redirects', new URL(page.url()).pathname === '/services', page.url())

await browser.close()
console.log(JSON.stringify({ issueCount: issues.length, issues }, null, 2))
if (issues.length) process.exitCode = 1
