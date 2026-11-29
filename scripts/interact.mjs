import { chromium } from '@playwright/test'
const browser = await chromium.launch({ channel: 'chrome', headless: true })
const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage()
const errors = []
page.on('pageerror', e => errors.push(String(e)))
page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
await page.goto('http://127.0.0.1:4173', { waitUntil: 'domcontentloaded', timeout: 30000 })
await page.waitForTimeout(3500)

// Open index
await page.getByRole('button', { name: '[INDEX]' }).click()
await page.waitForTimeout(300)
const indexOpen = await page.locator('#index-overlay').isVisible().catch(() => false)
await page.keyboard.press('Escape')
await page.waitForTimeout(200)
const indexClosed = await page.locator('#index-overlay').isVisible().catch(() => false)

// Inspect artifact
await page.evaluate(() => document.getElementById('artifacts')?.scrollIntoView())
await page.waitForTimeout(800)
await page.getByRole('button', { name: '[ INSPECT ]' }).first().click()
await page.waitForTimeout(500)
const drawer = await page.locator('[role="dialog"][aria-label*="details"]').isVisible().catch(() => false)
await page.keyboard.press('Escape')
await page.waitForTimeout(300)
const drawerClosed = await page.locator('[role="dialog"][aria-label*="details"]').isVisible().catch(() => false)

// Contact copy
await page.evaluate(() => document.getElementById('contact')?.scrollIntoView())
await page.waitForTimeout(500)
const mail = await page.locator('a[href^="mailto:"]').first().getAttribute('href')

console.log(JSON.stringify({ indexOpen, indexClosed, drawer, drawerClosed, mail, errors }, null, 2))
await browser.close()
