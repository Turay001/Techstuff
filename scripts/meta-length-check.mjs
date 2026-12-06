import { chromium } from '@playwright/test'
const browser = await chromium.launch({ channel: 'chrome', headless: true })
const page = await (await browser.newContext()).newPage()
const routes = ['/', '/about', '/services', '/products', '/academy', '/portfolio', '/partnerships', '/contact', '/faq']
for (const r of routes) {
  await page.goto('http://127.0.0.1:4173' + r, { waitUntil: 'networkidle' })
  await page.waitForTimeout(r === '/' ? 4000 : 400)
  const m = await page.evaluate(() => ({ title: document.title, desc: document.querySelector('meta[name=description]')?.content ?? '' }))
  console.log(r, m.title.length, m.desc.length, m.title)
}
await browser.close()
