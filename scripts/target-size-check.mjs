import { chromium } from '@playwright/test'
const browser = await chromium.launch({ channel: 'chrome', headless: true })
const page = await (await browser.newContext({ viewport: { width: 390, height: 844 } })).newPage()
for (const route of ['/', '/about', '/services', '/products', '/academy', '/portfolio', '/partnerships', '/contact', '/faq']) {
  await page.goto('http://127.0.0.1:4173' + route, { waitUntil: 'networkidle' })
  await page.waitForTimeout(route === '/' ? 5000 : 600)
  const small = await page.evaluate(() => {
    const seen = new Set()
    const out = []
    for (const el of document.querySelectorAll('a[href], button, select, input, textarea')) {
      const r = el.getBoundingClientRect()
      if (r.width === 0 || r.height === 0) continue
      if (getComputedStyle(el).visibility === 'hidden') continue
      if (r.width < 24 || r.height < 24) {
        const label = (el.getAttribute('aria-label') || el.textContent || el.getAttribute('href') || '').trim().slice(0, 48)
        const key = `${label}|${Math.round(r.width)}x${Math.round(r.height)}`
        if (seen.has(key)) continue
        seen.add(key)
        out.push({ label, w: Math.round(r.width), h: Math.round(r.height) })
      }
    }
    return out
  })
  console.log(route, small.length, small.slice(0, 8))
}
await browser.close()
