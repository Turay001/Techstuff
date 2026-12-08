import { chromium } from 'playwright'
const b = await chromium.launch()
const p = await b.newPage({ viewport: { width: 1366, height: 900 } })
await p.goto('http://localhost:4173/os-masterclass/', { waitUntil: 'networkidle' })
await p.waitForTimeout(500)
console.log(await p.evaluate(() => {
  const btns = [...document.querySelectorAll('nav[aria-label="Registration progress"] button')]
  return btns.map((b) => ({
    label: b.getAttribute('aria-label'),
    text: b.textContent,
    html: b.innerHTML.slice(0, 200),
  }))
}))
await b.close()
