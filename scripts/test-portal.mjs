import { chromium } from 'playwright'

const BASE = 'http://localhost:4173'
const png = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64',
)

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1366, height: 900 } })
const errors = []
page.on('pageerror', (e) => errors.push(String(e)))
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()) })

await page.goto(`${BASE}/os-masterclass/`, { waitUntil: 'networkidle' })
await page.waitForTimeout(400)

const out = { errors, steps: [] }

const state = async (label) => {
  const s = await page.evaluate(() => {
    const nav = document.querySelector('nav[aria-label="Registration progress"]')
    return {
      current: nav?.querySelector('[aria-current="step"]')?.getAttribute('aria-label') ?? null,
      stepText: [...document.querySelectorAll('form section')].map((sec) => sec.querySelector('h2')?.textContent ?? sec.textContent.slice(0, 40)),
      enabledSteps: [...(nav?.querySelectorAll('button') ?? [])].map((b) => ({
        label: b.getAttribute('aria-label'),
        disabled: b.disabled,
      })),
      continueText: [...document.querySelectorAll('form button')].find((b) => /Continue|Submit/.test(b.textContent))?.textContent.trim(),
      errors: [...document.querySelectorAll('[role="alert"], [role="status"]')].map((n) => n.textContent.trim()),
    }
  })
  out.steps.push({ label, ...s })
  return s
}

// 1. Empty form should not advance and should announce validation.
await page.getByRole('button', { name: /Continue/ }).click()
await page.waitForTimeout(250)
await state('empty-submit')
out.validationSummary = await page.evaluate(() => [...document.querySelectorAll('[role="status"]')].map((n) => n.textContent.trim()))

// 2. Fill step 1 and verify draft persistence.
await page.fill('#name', 'Test Participant')
await page.fill('#email', 'participant@example.com')
await page.fill('#phone', '+232 76 123456')
await page.waitForTimeout(500)
out.draft = await page.evaluate(() => {
  const raw = localStorage.getItem('techstuff-os-registration-draft-v1')
  return raw ? JSON.parse(raw) : null
})
await page.reload({ waitUntil: 'networkidle' })
await page.waitForTimeout(700)
out.restored = await page.evaluate(() => ({
  name: document.querySelector('#name')?.value,
  email: document.querySelector('#email')?.value,
  phone: document.querySelector('#phone')?.value,
  current: document.querySelector('nav[aria-label="Registration progress"] [aria-current="step"]')?.getAttribute('aria-label'),
}))
await page.getByRole('button', { name: /Continue/ }).click()
await page.waitForTimeout(350)
await state('after-step-1')

// 3. Step 2: own laptop.
await page.locator('input[name="laptop"][value="yes"]').check({ force: true })
await page.fill('#model', 'HP ProBook 450')
await page.fill('#os', 'Windows 10')
await page.getByRole('button', { name: /Continue/ }).click()
await page.waitForTimeout(350)
await state('after-step-2')

// 4. Step 3: skill + track.
await page.locator('input[name="skill"]').first().check({ force: true })
await page.locator('input[name="tracks"]').first().check({ force: true })
await page.getByRole('button', { name: /Continue/ }).click()
await page.waitForTimeout(350)
await state('after-step-3')

// 5. Step 4: choose a cohort.
out.cohorts = await page.evaluate(() => [...document.querySelectorAll('input[name="session"]')].map((i) => i.value))
await page.locator('input[name="session"]').first().check({ force: true })
await page.getByRole('button', { name: /Continue/ }).click()
await page.waitForTimeout(350)
await state('after-step-4')

// 6. Step 5: payment screenshot.
await page.setInputFiles('#receipt', { name: 'receipt.png', mimeType: 'image/png', buffer: png })
await page.waitForTimeout(800)
await page.getByRole('button', { name: /Continue/ }).click()
await page.waitForTimeout(350)
await state('after-step-5')

// 7. Step 6: passport photo.
await page.setInputFiles('#passportPhoto', { name: 'passport.png', mimeType: 'image/png', buffer: png })
await page.waitForTimeout(800)
out.passportPreview = await page.evaluate(() => Boolean(document.querySelector('img[alt="Preview of your passport photo"]')))
await page.getByRole('button', { name: /Continue/ }).click()
await page.waitForTimeout(350)
const review = await state('after-step-6')
out.receiptPreview = await page.evaluate(() => Boolean(document.querySelector('img[alt="Preview of your Orange Money payment screenshot"]')))
out.reviewSchedule = await page.evaluate(() => {
  const text = document.querySelector('main')?.innerText ?? ''
  const match = text.match(/5 days per week[^\n]*/)?.[0] ?? null
  return { match, internalPhraseVisible: /to be confirmed/i.test(text) }
})
out.submit = await page.evaluate(() => {
  const btn = [...document.querySelectorAll('form button[type="submit"]')][0]
  return btn ? { text: btn.textContent.trim(), disabled: btn.disabled } : null
})

// 8. Print styles.
await page.emulateMedia({ media: 'print' })
out.print = await page.evaluate(() => {
  const el = document.createElement('div')
  el.className = 'no-print'
  el.textContent = 'x'
  document.body.appendChild(el)
  const hidden = getComputedStyle(el).display === 'none'
  el.remove()
  return { noPrintHidden: hidden }
})
await page.emulateMedia({ media: 'screen' })

// 9. Submit in preview mode (no backend configured).
// The deployed Apps Script URL is production, so never submit fake data here.
out.afterSubmit = { skipped: 'live backend configured; submit intentionally not exercised' }

out.finalErrors = errors
await browser.close()
console.log(JSON.stringify(out, null, 2))
