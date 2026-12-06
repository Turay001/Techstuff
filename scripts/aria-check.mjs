import { chromium } from '@playwright/test'
const browser = await chromium.launch({ channel: 'chrome', headless: true })
const page = await (await browser.newContext({ viewport: { width: 1280, height: 900 } })).newPage()
const routes = ['/', '/about', '/services', '/services/software-web-development', '/products', '/products/celebr', '/academy', '/portfolio', '/partnerships', '/contact', '/faq', '/privacy', '/terms', '/accessibility', '/nope']
for (const route of routes) {
  await page.goto('http://127.0.0.1:4173' + route, { waitUntil: 'networkidle' })
  await page.waitForTimeout(route === '/' ? 3500 : 500)
  const problems = await page.evaluate(() => {
    const out = []
    const ids = Array.from(document.querySelectorAll('[id]')).map(e => e.id)
    const dupes = ids.filter((id, i) => ids.indexOf(id) !== i)
    if (dupes.length) out.push('duplicate ids: ' + [...new Set(dupes)].join(', '))
    for (const el of document.querySelectorAll('[aria-labelledby]')) {
      for (const ref of (el.getAttribute('aria-labelledby') || '').split(/\s+/).filter(Boolean)) {
        if (!document.getElementById(ref)) out.push(`aria-labelledby missing target #${ref} on <${el.tagName.toLowerCase()}>`)
      }
    }
    for (const el of document.querySelectorAll('[aria-describedby]')) {
      for (const ref of (el.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean)) {
        if (!document.getElementById(ref)) out.push(`aria-describedby missing target #${ref} on <${el.tagName.toLowerCase()}>`)
      }
    }
    for (const el of document.querySelectorAll('[aria-controls]')) {
      const ref = el.getAttribute('aria-controls')
      if (ref && !document.getElementById(ref) && el.getAttribute('aria-expanded') === 'true') out.push(`aria-controls missing target #${ref}`)
    }
    return out
  })
  console.log(route, problems.length ? problems : 'ok')
}
await browser.close()
