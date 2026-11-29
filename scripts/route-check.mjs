import { chromium } from '@playwright/test'
const browser = await chromium.launch({ channel: 'chrome', headless: true })
const page = await (await browser.newContext({ viewport: { width: 1280, height: 800 } })).newPage()
const errs = []
page.on('pageerror', e => errs.push(String(e)))
page.on('console', m => { if (m.type() === 'error') errs.push(m.text()) })
const paths = ['/', '/about','/divisions','/divisions/software-development','/projects','/academy','/shop','/contact','/faq','/privacy','/terms','/accessibility','/nope']
for (const path of paths) {
  await page.goto('http://127.0.0.1:4173' + path, { waitUntil: 'domcontentloaded', timeout: 30000 })
  await page.waitForTimeout(800)
  const h1 = await page.$eval('h1', e => e.textContent?.trim().slice(0, 60)).catch(() => '')
  console.log(path, '=>', h1)
}
console.log('errors', errs.length)
if (errs.length) console.log(errs.slice(0,5))
await browser.close()
