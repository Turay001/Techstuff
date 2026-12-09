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

// Accept the journey "leave without submitting" confirmation and beforeunload
// prompts so navigation between sections can continue.
page.on('dialog', (dialog) => {
  void dialog.accept()
})

// --- Home experience ---
await page.goto(base + '/', { waitUntil: 'networkidle' })
await page.waitForTimeout(1200)
check('home canvas removed', (await page.locator('canvas').count()) === 0)
check('standard site header present', (await page.locator('header.site-header').count()) === 1)
const homeH1 = await page.locator('h1').first().innerText().catch(() => '')
check('home hero heading present', homeH1.trim().length > 10, homeH1.trim().slice(0, 60))
const sectionIds = ['core', 'identity', 'divisions', 'directory', 'offerings', 'contact']
const sections = await page.evaluate((ids) => ids.map((id) => Boolean(document.getElementById(id))), sectionIds)
check('home section anchors present', sections.every(Boolean), JSON.stringify(sections))
const themeToggle = page.getByRole('button', { name: /Switch to (light|dark) mode/i }).first()
check('theme toggle present', (await themeToggle.count()) > 0)
if (await themeToggle.count()) {
  const before = await page.evaluate(() => document.documentElement.dataset.theme || 'dark')
  await themeToggle.click()
  await page.waitForTimeout(300)
  const after = await page.evaluate(() => document.documentElement.dataset.theme || 'dark')
  check('theme toggle switches theme', before !== after, `${before} -> ${after}`)
  await page.getByRole('button', { name: /Switch to (light|dark) mode/i }).first().click()
  await page.waitForTimeout(200)
}

// --- Contact portal ---
await page.goto(base + '/contact', { waitUntil: 'networkidle' })
await page.waitForTimeout(600)
const contactHeading = (await page.locator('h1').first().innerText().catch(() => '')).trim()
check('contact uses the portal heading', contactHeading === 'How Can We Help You?', contactHeading)
const portalLinks = await page.locator('section[aria-labelledby="contact-options-heading"] a').evaluateAll((links) =>
  links.map((link) => ({ text: link.textContent?.trim() ?? '', href: link.getAttribute('href') ?? '' })),
)
for (const journey of [
  '/request-product',
  '/request-service',
  '/academy/enquiry',
  '/partnerships/enquiry',
]) {
  check(`contact exposes ${journey}`, portalLinks.some((link) => link.href === journey))
}
const whatsappPortal = portalLinks.find((link) => link.href.includes('wa.me/23274260405'))
check('contact WhatsApp option prefills the number', Boolean(whatsappPortal))
check(
  'contact WhatsApp option prefills a greeting',
  Boolean(whatsappPortal && /%20|Hello|text=/.test(whatsappPortal.href)),
  whatsappPortal?.href.slice(0, 90),
)
const displayEmail = await page
  .locator('a', { hasText: 'kynxjones@gmail.com' })
  .first()
  .getAttribute('href')
  .catch(() => null)
check(
  'support email is displayed and routes to the monitored inbox',
  displayEmail === 'mailto:kynxjones@gmail.com',
  displayEmail ?? 'missing',
)
const floatingCards = await page
  .locator('section[aria-labelledby="contact-options-heading"] .panel')
  .count()
check('contact options render as floating cards', floatingCards >= 6, `cards=${floatingCards}`)

// --- Product request uses the same percentage-only progress pattern ---
await page.goto(base + '/request-product', { waitUntil: 'networkidle' })
await page.waitForTimeout(500)
const productProgress = page.getByRole('progressbar', { name: 'Request completion' })
check('product request shows a percentage progress bar', (await productProgress.count()) === 1)
const productInitialProgress = Number(await productProgress.getAttribute('aria-valuenow'))
check('product request progress starts at 0%', productInitialProgress === 0, `${productInitialProgress}%`)
const productStepCount = await page.getByText(/STEP\s+0?\d+\s*\/\s*0?\d+/i).count()
check('product request hides the step count', productStepCount === 0)

// --- Service journey validation + progress ---
await page.goto(base + '/request-service', { waitUntil: 'networkidle' })
await page.waitForTimeout(600)
const serviceHeading = (await page.locator('h1').first().innerText().catch(() => '')).trim()
check('service journey loads', /Tell us what you need/i.test(serviceHeading), serviceHeading)
const serviceProgress = page.getByRole('progressbar', { name: 'Request completion' })
check('service journey shows a percentage progress bar', (await serviceProgress.count()) === 1)
const initialProgress = Number(await serviceProgress.getAttribute('aria-valuenow'))
check('service progress starts at 0%', initialProgress === 0, `${initialProgress}%`)
const stepCountVisible = await page.getByText(/STEP\s+0?\d+\s*\/\s*0?\d+/i).count()
check('service journey hides the step count', stepCountVisible === 0)
await page.getByRole('button', { name: '[ CONTINUE ]' }).click()
await page.waitForTimeout(300)
const serviceInvalid = await page.locator('[aria-invalid="true"]').count()
check('service journey flags a missing service', serviceInvalid >= 1, `aria-invalid=${serviceInvalid}`)
const serviceFocused = await page.evaluate(() => document.activeElement?.id)
check('service journey focuses the first invalid field', serviceFocused === 'serviceCategory', `focused=${serviceFocused}`)
const serviceError = await page.locator('#serviceCategory-error').textContent().catch(() => '')
check('service journey renders an inline error', Boolean(serviceError?.trim()), serviceError?.trim())
await page.getByRole('radio', { name: /Website Development/i }).check()
const selectedProgress = Number(await serviceProgress.getAttribute('aria-valuenow'))
check(
  'service progress increases when a field is answered',
  selectedProgress > initialProgress,
  `${initialProgress}% -> ${selectedProgress}%`,
)
await page.getByRole('button', { name: '[ CONTINUE ]' }).click()
await page.waitForTimeout(400)
check('service journey advances to requirement', /Tell us about the requirement/i.test(await page.locator('h2').first().innerText()))
await page.fill('#description', 'Automated QA walkthrough of the service request journey requirements.')
await page.getByRole('button', { name: '[ CONTINUE ]' }).click()
await page.waitForTimeout(300)
check('service journey reaches uploads', (await page.getByRole('button', { name: '[ BROWSE FILES ]' }).count()) === 1)
await page.getByRole('button', { name: '[ CONTINUE ]' }).click()
await page.waitForTimeout(300)
await page.getByRole('button', { name: '[ CONTINUE ]' }).click()
await page.waitForTimeout(300)
await page.fill('#fullName', 'QA Tester')
await page.fill('#email', 'qa@example.com')
await page.fill('#phone', '076123456')
await page.getByRole('button', { name: '[ CONTINUE ]' }).click()
await page.waitForTimeout(400)
const serviceSubmit = page.getByRole('button', { name: /\[ SUBMIT SERVICE REQUEST \]/ })
check('service journey reaches review with a submit action', (await serviceSubmit.count()) === 1)

// --- Partnership CTA replaces the inline form ---
await page.goto(base + '/partnerships', { waitUntil: 'networkidle' })
await page.waitForTimeout(600)
const partnershipCta = page.getByRole('link', { name: /\[ OPEN PARTNERSHIP ENQUIRY \]/ })
check('partnership page links to the full enquiry journey', (await partnershipCta.count()) === 1)
const partnershipCtaHref = await partnershipCta.getAttribute('href').catch(() => null)
check('partnership CTA targets /partnerships/enquiry', partnershipCtaHref === '/partnerships/enquiry', partnershipCtaHref ?? '')
check(
  'partnership page no longer renders the inline form',
  (await page.getByRole('button', { name: '[ PREPARE ENQUIRY ]' }).count()) === 0,
)
await page.goto(base + '/partnerships/enquiry', { waitUntil: 'networkidle' })
await page.waitForTimeout(600)
check(
  'partnership journey loads',
  /explore what we can build together/i.test(await page.locator('h1').first().innerText()),
)

// --- Academy CTA to the enquiry journey ---
await page.goto(base + '/academy', { waitUntil: 'networkidle' })
await page.waitForTimeout(600)
check(
  'Academy page links to the enquiry journey',
  (await page.getByRole('link', { name: /\[ ACADEMY ENQUIRY \]/ }).count()) === 1,
)
await page.goto(base + '/academy/enquiry', { waitUntil: 'networkidle' })
await page.waitForTimeout(600)
check(
  'Academy journey loads',
  /find the right programme/i.test(await page.locator('h1').first().innerText()),
)

// --- Mobile navigation ---
await page.setViewportSize({ width: 390, height: 844 })
await page.goto(base + '/about', { waitUntil: 'networkidle' })
await page.waitForTimeout(800)
const menuButton = page.getByRole('button', { name: /^MENU$/ })
if (await menuButton.count()) await menuButton.click()
await page.waitForTimeout(300)
const mobileNav = page.getByRole('navigation', { name: 'Primary mobile' })
check('mobile nav present', await mobileNav.isVisible())
const mobileLinks = await mobileNav.getByRole('link').allTextContents()
check('mobile nav exposes all sections', mobileLinks.length >= 7, mobileLinks.join(', '))
await mobileNav.getByRole('link', { name: 'ACADEMY' }).click()
await page.waitForTimeout(900)
check('mobile nav navigates to Academy', new URL(page.url()).pathname === '/academy', page.url())
const academyRegister = page.getByRole('link', { name: /REGISTER NOW/i }).first()
check('Academy registration CTA present', (await academyRegister.count()) > 0)
if (await academyRegister.count()) {
  const href = await academyRegister.getAttribute('href')
  check('Academy registration CTA points to the on-site portal', href === '/os-masterclass/', href ?? '')
}
const pageText = await page.locator('body').innerText()
check('Academy publishes configured fee', pageText.includes('NLe 650'))
check('Academy publishes payment method', pageText.includes('Orange Money only'))
check('Academy marks venue and session times as unconfirmed', /venue[\s\S]{0,120}confirmed/i.test(pageText))
check('Academy avoids public placeholder tokens', !/\[PLACEHOLDER\]/i.test(pageText))

// --- Legacy redirects from a real click path ---
await page.goto(base + '/divisions', { waitUntil: 'networkidle' })
check('legacy /divisions redirects', new URL(page.url()).pathname === '/services', page.url())

await browser.close()
console.log(JSON.stringify({ issueCount: issues.length, issues }, null, 2))
if (issues.length) process.exitCode = 1
