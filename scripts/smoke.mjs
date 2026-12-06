import { chromium } from '@playwright/test'
import fs from 'node:fs/promises'

const outDir = 'docs/screenshots'
await fs.mkdir(outDir, { recursive: true })

const browser = await chromium.launch({ channel: 'chrome', headless: true })
const context = await browser.newContext({ viewport: { width: 1440, height: 900 } })
const page = await context.newPage()
const errors = []
page.on('pageerror', (e) => errors.push(`pageerror:${e.message}`))
page.on('console', (msg) => { if (msg.type() === 'error') errors.push(`console:${msg.text()}`) })

await page.goto('http://127.0.0.1:4173', { waitUntil: 'networkidle', timeout: 30000 })
await page.waitForTimeout(2500)
await page.screenshot({ path: `${outDir}/desktop-hero.png`, fullPage: false })

for (const [name, y] of [['manifesto', 0.22], ['artifacts', 0.45], ['capabilities', 0.72], ['contact', 0.95]]) {
  await page.evaluate((p) => {
    const spacer = document.getElementById('scroll-spacer')
    if (!spacer) return
    const top = spacer.offsetTop + spacer.offsetHeight * p
    window.scrollTo(0, top)
  }, y)
  await page.waitForTimeout(1200)
  await page.screenshot({ path: `${outDir}/desktop-${name}.png`, fullPage: false })
}

await page.setViewportSize({ width: 390, height: 844 })
await page.goto('http://127.0.0.1:4173', { waitUntil: 'networkidle', timeout: 30000 })
await page.waitForTimeout(2000)
await page.screenshot({ path: `${outDir}/mobile-hero.png`, fullPage: false })

await browser.close()
console.log(JSON.stringify({ errors }, null, 2))
