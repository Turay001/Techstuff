import { chromium } from 'playwright'
import fs from 'node:fs'
import path from 'node:path'

const BASE = process.env.BASE_URL || 'http://localhost:4173'
const axeSource = fs.readFileSync(path.join('node_modules', 'axe-core', 'axe.min.js'), 'utf8')

const routes = [
  '/',
  '/about',
  '/services',
  '/services/software-web-development',
  '/services/ai-automation',
  '/services/it-support-computer-services',
  '/services/networking-infrastructure',
  '/services/creative-digital-services',
  '/services/technology-consulting',
  '/products',
  '/products/celebr',
  '/products/school-management-system',
  '/academy',
  '/academy/os-installation-masterclass',
  '/academy/ai-literacy',
  '/academy/ai-workflow-automation-masterclass',
  '/academy/web-development-training',
  '/academy/computer-maintenance',
  '/academy/networking',
  '/academy/digital-skills-essentials',
  '/portfolio',
  '/partnerships',
  '/contact',
  '/faq',
  '/privacy',
  '/terms',
  '/accessibility',
  '/this-route-does-not-exist',
  '/os-masterclass/',
]

const widths = [320, 375, 430, 768, 1024, 1366, 1920]

const browser = await chromium.launch()
const results = []
const consoleErrors = []

for (const route of routes) {
  const page = await browser.newPage({ viewport: { width: 1366, height: 900 } })
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push({ route, type: 'console', text: msg.text() })
  })
  page.on('pageerror', (err) => consoleErrors.push({ route, type: 'pageerror', text: String(err) }))

  const response = await page.goto(BASE + route, { waitUntil: 'networkidle', timeout: 60000 })
  await page.waitForTimeout(route === '/os-masterclass/' ? 1200 : 400)

  const meta = await page.evaluate(() => {
    const desc = document.querySelector('meta[name="description"]')?.getAttribute('content') ?? ''
    const robots = document.querySelector('meta[name="robots"]')?.getAttribute('content') ?? ''
    const canon = [...document.querySelectorAll('link[rel="canonical"]')].map((l) => l.href)
    const scripts = [...document.querySelectorAll('script[type="application/ld+json"]')].map((s) => s.textContent)
    let types = []
    for (const text of scripts) {
      try {
        const data = JSON.parse(text)
        if (data['@graph']) types = types.concat(data['@graph'].map((n) => n['@type']))
        else types.push(data['@type'])
      } catch {
        types.push('INVALID_JSON')
      }
    }
    return {
      title: document.title,
      titleLength: document.title.length,
      description: desc,
      descriptionLength: desc.length,
      robots,
      canon,
      h1: [...document.querySelectorAll('h1')].map((h) => h.textContent.trim()),
      jsonLdScripts: scripts.length,
      jsonLdTypes: types,
      mainCount: document.querySelectorAll('main').length,
      headerCount: document.querySelectorAll('header').length,
      navCount: document.querySelectorAll('nav').length,
      footerCount: document.querySelectorAll('footer').length,
      skipLink: Boolean(document.querySelector('a[href="#main-content"]')),
    }
  })

  await page.addScriptTag({ content: axeSource })
  let axe = { violations: [], error: null }
  try {
    const raw = await page.evaluate(async () => {
      // eslint-disable-next-line no-undef
      return await axe.run(document, {
        runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] },
      })
    })
    axe.violations = raw.violations.map((v) => ({
      id: v.id,
      impact: v.impact,
      help: v.help,
      nodes: v.nodes.length,
      targets: v.nodes.slice(0, 4).map((n) => n.target.join(' ')),
    }))
  } catch (err) {
    axe.error = String(err)
  }

  const serious = axe.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')

  // Skip link focus test
  await page.keyboard.press('Tab')
  const skipFocus = await page.evaluate(() => {
    const el = document.activeElement
    const style = el ? getComputedStyle(el) : null
    return {
      text: el?.textContent?.trim().slice(0, 60),
      href: el?.getAttribute?.('href'),
      outline: style ? `${style.outlineStyle} ${style.outlineWidth}` : null,
      top: el ? Math.round(el.getBoundingClientRect().top) : null,
    }
  })

  // Primary control target sizes
  const targets = await page.evaluate(() => {
    const sels = ['.btn-primary', '.btn-secondary', '.site-nav-link', '.theme-toggle', '.menu-toggle']
    const out = []
    for (const sel of sels) {
      for (const el of document.querySelectorAll(sel)) {
        const r = el.getBoundingClientRect()
        if (r.width === 0 && r.height === 0) continue
        out.push({ sel, text: el.textContent.trim().slice(0, 24), w: Math.round(r.width), h: Math.round(r.height) })
      }
    }
    return out
  })

  results.push({ route, status: response?.status(), meta, axe, serious, skipFocus, targets })
  await page.close()
}

// Responsive overflow checks
const overflow = []
for (const width of widths) {
  const page = await browser.newPage({ viewport: { width, height: 900 } })
  for (const route of ['/', '/services', '/academy', '/contact', '/os-masterclass/']) {
    await page.goto(BASE + route, { waitUntil: 'networkidle', timeout: 60000 })
    await page.waitForTimeout(300)
    const m = await page.evaluate(() => ({
      scroll: document.documentElement.scrollWidth,
      client: document.documentElement.clientWidth,
      offenders: [...document.querySelectorAll('body *')]
        .map((el) => ({ el, r: el.getBoundingClientRect() }))
        .filter(({ r }) => r.right > document.documentElement.clientWidth + 1 && r.width > 0)
        .slice(0, 6)
        .map(({ el, r }) => `${el.tagName}.${String(el.className).slice(0, 40)} right=${Math.round(r.right)}`),
    }))
    overflow.push({ width, route, ...m })
  }
  await page.close()
}

// Mobile nav reachability at 375
const navPage = await browser.newPage({ viewport: { width: 375, height: 812 } })
await navPage.goto(BASE + '/', { waitUntil: 'networkidle' })
const navCheck = await navPage.evaluate(() => {
  const btn = document.querySelector('header button[aria-controls="primary-mobile-menu"]')
  if (!btn) return { found: false }
  const r = btn.getBoundingClientRect()
  return { found: true, w: Math.round(r.width), h: Math.round(r.height), label: btn.getAttribute('aria-label') || btn.textContent.trim() }
})
if (navCheck.found) {
  await navPage.click('header button[aria-controls="primary-mobile-menu"]')
  await navPage.waitForTimeout(250)
  navCheck.open = await navPage.evaluate(() => {
    const links = [...document.querySelectorAll('#primary-mobile-menu a[href]')].map((a) => ({
      text: a.textContent.trim().slice(0, 30),
      href: a.getAttribute('href'),
      visible: a.getBoundingClientRect().height > 0,
    }))
    const cta = document.querySelector('#primary-mobile-menu .btn-primary')
    const ctaBox = cta?.getBoundingClientRect()
    return {
      links,
      cta: ctaBox ? { text: cta.textContent.trim(), w: Math.round(ctaBox.width), h: Math.round(ctaBox.height) } : null,
      expanded: document.querySelector('header button[aria-controls="primary-mobile-menu"]')?.getAttribute('aria-expanded'),
    }
  })
  await navPage.keyboard.press('Escape')
  await navPage.waitForTimeout(150)
  navCheck.afterEscape = await navPage.evaluate(() => document.querySelector('header button[aria-controls="primary-mobile-menu"]')?.getAttribute('aria-expanded'))
}
await navPage.close()

// Portal functional checks
const portal = await browser.newPage({ viewport: { width: 375, height: 812 } })
const portalConsole = []
portal.on('console', (m) => { if (m.type() === 'error') portalConsole.push(m.text()) })
portal.on('pageerror', (e) => portalConsole.push(String(e)))
await portal.goto(BASE + '/os-masterclass/', { waitUntil: 'networkidle' })
await portal.waitForTimeout(1000)
const portalState = await portal.evaluate(() => ({
  lucide: Boolean(window.lucide),
  qrcode: Boolean(window.qrcode),
  icons: document.querySelectorAll('#root svg.lucide, #root svg[class*="lucide"]').length,
  allSvg: document.querySelectorAll('#root svg').length,
  steps: [...document.querySelectorAll('nav[aria-label="Registration progress"] li')].map((li) => ({
    label: li.textContent.trim().slice(0, 40),
    current: li.querySelector('[aria-current="step"]') !== null,
  })),
  buttons: [...document.querySelectorAll('#root button')].slice(0, 12).map((b) => ({
    text: b.textContent.trim().slice(0, 30),
    disabled: b.disabled,
    h: Math.round(b.getBoundingClientRect().height),
  })),
  nextDisabled: (() => {
    const btn = [...document.querySelectorAll('#root button')].find((b) => /next/i.test(b.textContent))
    return btn ? btn.disabled : null
  })(),
  draftKeys: Object.keys(localStorage),
  bodyScroll: { scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth },
}))
await portal.close()

await browser.close()

const payload = { base: BASE, results, consoleErrors, overflow, navCheck, portal: { console: portalConsole, ...portalState } }
fs.writeFileSync('audit-report.json', JSON.stringify(payload, null, 2))
console.log(JSON.stringify({
  routes: results.map((r) => ({
    route: r.route,
    status: r.status,
    title: `${r.meta.titleLength} ${r.meta.title}`,
    desc: r.meta.descriptionLength,
    robots: r.meta.robots,
    canon: r.meta.canon.length,
    h1: r.meta.h1.length,
    ld: r.meta.jsonLdScripts,
    ldTypes: r.meta.jsonLdTypes,
    axe: r.axe.violations.length,
    serious: r.serious.map((v) => `${v.id}(${v.nodes})`),
    skip: r.skipFocus,
  })),
  consoleErrors,
  overflowIssues: overflow.filter((o) => o.scroll > o.client),
  navCheck,
  portal: payload.portal,
}, null, 2))
