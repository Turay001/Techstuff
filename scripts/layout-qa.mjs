import { chromium } from '@playwright/test'
import fs from 'node:fs/promises'

const outDir = 'docs/screenshots'
await fs.mkdir(outDir, { recursive: true })
const browser = await chromium.launch({ channel: 'chrome', headless: true })
const viewports = [
  [1440,900],[1280,800],[768,1024],[390,844],[360,800]
]
const stages = [
  ['core',0],['manifesto',0.22],['artifacts',0.45],['capabilities',0.72],['contact',0.92]
]

for (const [w,h] of viewports) {
  const page = await (await browser.newContext({ viewport: { width: w, height: h } })).newPage()
  await page.goto('http://127.0.0.1:4173', { waitUntil: 'domcontentloaded', timeout: 30000 })
  await page.waitForTimeout(3000)
  for (const [name,p] of stages) {
    await page.evaluate((pct) => {
      const spacer = document.getElementById('scroll-spacer')
      if (!spacer) return
      window.scrollTo(0, spacer.offsetTop + spacer.offsetHeight * pct)
    }, p)
    await page.waitForTimeout(900)
    await page.screenshot({ path: `${outDir}/qa-${w}-${name}.png`, fullPage: false })
  }
  // index
  await page.evaluate(() => window.scrollTo(0,0))
  await page.waitForTimeout(500)
  await page.getByRole('button', { name: '[INDEX]' }).click().catch(()=>{})
  await page.waitForTimeout(400)
  await page.screenshot({ path: `${outDir}/qa-${w}-index.png`, fullPage: false })
  await page.keyboard.press('Escape').catch(()=>{})
  // inspection
  await page.evaluate(() => { const s=document.getElementById('scroll-spacer'); if(s) window.scrollTo(0,s.offsetTop+s.offsetHeight*0.45) })
  await page.waitForTimeout(800)
  await page.getByRole('button', { name: '[ INSPECT ]' }).first().click().catch(()=>{})
  await page.waitForTimeout(500)
  await page.screenshot({ path: `${outDir}/qa-${w}-inspect.png`, fullPage: false })
  await page.close()
}
await browser.close()
console.log('ok')
