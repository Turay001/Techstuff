import { chromium } from '@playwright/test'
const browser = await chromium.launch({ channel: 'chrome', headless: true })
const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage()
await page.goto('http://127.0.0.1:4173', { waitUntil: 'domcontentloaded', timeout: 30000 })
await page.waitForTimeout(3500)
const info = await page.evaluate(() => ({
  title: document.title,
  canvas: !!document.querySelector('canvas'),
  preloaderVisible: !!Array.from(document.querySelectorAll('div')).find(d => d.textContent?.includes('TECHSTUFF ENVIRONMENT') && getComputedStyle(d).opacity !== '0'),
  sections: ['core','manifesto','artifacts','capabilities','contact'].map(id=>!!document.getElementById(id)),
  hud: !!document.querySelector('header.hud'),
  indexBtn: !!Array.from(document.querySelectorAll('button')).find(b => b.textContent?.includes('[INDEX]')),
  soundBtn: !!Array.from(document.querySelectorAll('button')).find(b => b.textContent?.includes('[SOUND:')),
}))
console.log(JSON.stringify(info, null, 2))
await browser.close()
