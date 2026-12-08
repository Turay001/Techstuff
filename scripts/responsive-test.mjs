import { chromium } from 'playwright'
import fs from 'node:fs'

const BASE = process.env.BASE_URL || 'http://localhost:4173'
const routes = [
  '/', '/about', '/services',
  '/services/software-web-development', '/services/ai-automation',
  '/services/it-support-computer-services', '/services/networking-infrastructure',
  '/services/creative-digital-services', '/services/technology-consulting',
  '/products', '/products/celebr', '/products/school-management-system',
  '/academy', '/academy/os-installation-masterclass', '/academy/ai-literacy',
  '/academy/ai-workflow-automation-masterclass', '/academy/web-development-training',
  '/academy/computer-maintenance', '/academy/networking', '/academy/digital-skills-essentials',
  '/portfolio', '/partnerships', '/contact', '/faq', '/privacy', '/terms',
  '/accessibility', '/this-route-does-not-exist', '/os-masterclass/',
]
const widths = [320, 375, 430, 768, 1024, 1366, 1920]

const browser = await chromium.launch()
const overflow = []
const navFailures = []
const loadFailures = []

for (const width of widths) {
  const page = await browser.newPage({ viewport: { width, height: 900 } })
  for (const route of routes) {
    try {
      await page.goto(BASE + route, { waitUntil: 'domcontentloaded', timeout: 30000 })
      await page.waitForSelector('h1', { timeout: 15000 })
      await page.waitForTimeout(200)
      const m = await page.evaluate(() => {
        const client = document.documentElement.clientWidth
        const offenders = [...document.querySelectorAll('body *')]
          .map((el) => ({ el, r: el.getBoundingClientRect() }))
          .filter(({ r }) => r.right > client + 1 && r.width > 0 && r.height > 0)
          .slice(0, 5)
          .map(({ el, r }) => `${el.tagName}.${String(el.className).slice(0, 36)} right=${Math.round(r.right)}`)
        return { scroll: document.documentElement.scrollWidth, client, offenders }
      })
      if (m.scroll > m.client) overflow.push({ width, route, ...m })
    } catch (error) {
      loadFailures.push({ width, route, error: String(error).split('\n')[0] })
    }
  }
  await page.close()
}

// At 375 the primary site nav must be reachable and complete on every route.
// The standalone registration portal has its own navigation, so it is skipped.
{
  const page = await browser.newPage({ viewport: { width: 375, height: 812 } })
  for (const route of routes) {
    if (route === '/os-masterclass/') continue
    try {
      await page.goto(BASE + route, { waitUntil: 'domcontentloaded', timeout: 30000 })
      await page.waitForSelector('h1', { timeout: 15000 })
      await page.waitForTimeout(150)
      const toggle = page.locator('header button[aria-controls="primary-mobile-menu"]')
      const box = await toggle.boundingBox()
      await toggle.click()
      await page.waitForTimeout(120)
      const state = await page.evaluate(() => {
        const menu = document.querySelector('#primary-mobile-menu')
        const links = [...(menu?.querySelectorAll('a[href]') ?? [])].filter((a) => a.getBoundingClientRect().height > 0)
        const cta = menu?.querySelector('.btn-primary')
        const ctaBox = cta?.getBoundingClientRect()
        return {
          expanded: document.querySelector('header button[aria-controls="primary-mobile-menu"]')?.getAttribute('aria-expanded'),
          linkCount: links.length,
          links: links.map((a) => a.getAttribute('href')),
          cta: ctaBox ? { w: Math.round(ctaBox.width), h: Math.round(ctaBox.height), left: Math.round(ctaBox.left), right: Math.round(ctaBox.right) } : null,
        }
      })
      await page.keyboard.press('Escape')
      await page.waitForTimeout(100)
      const afterEscape = await page.evaluate(() => document.querySelector('header button[aria-controls="primary-mobile-menu"]')?.getAttribute('aria-expanded'))
      const primary = ['/about', '/services', '/products', '/academy', '/portfolio', '/partnerships', '/contact']
      const complete = state.expanded === 'true' && afterEscape === 'false' && primary.every((href) => state.links.includes(href)) && state.cta && state.cta.h >= 44 && state.cta.right <= 375
      if (!complete || !box || box.width < 44 || box.height < 44) {
        navFailures.push({ route, box, state, afterEscape })
      }
    } catch (error) {
      navFailures.push({ route, error: String(error).split('\n')[0] })
    }
  }
  await page.close()
}

// Sitemap: every entry must load and match an indexable page; noindex routes stay out.
const sitemap = fs.readFileSync('dist/sitemap.xml', 'utf8')
const sitemapPaths = [...sitemap.matchAll(/<loc>https:\/\/techstuff\.tech([^<]*)<\/loc>/g)].map((m) => m[1] || '/')
const noindexRoutes = ['/academy/ai-literacy', '/academy/ai-workflow-automation-masterclass', '/academy/web-development-training', '/academy/computer-maintenance', '/academy/networking', '/academy/digital-skills-essentials', '/os-masterclass/']
const sitemapCheck = { entries: sitemapPaths.length, bad: [], leakedNoindex: sitemapPaths.filter((p) => noindexRoutes.includes(p)) }
{
  const page = await browser.newPage()
  for (const path of sitemapPaths) {
    const response = await page.request.get(BASE + path)
    if (!response.ok()) sitemapCheck.bad.push({ path, status: response.status() })
  }
  await page.close()
}

console.log(JSON.stringify({
  widths,
  routes: routes.length,
  overflowCount: overflow.length,
  overflow: overflow.slice(0, 20),
  navFailureCount: navFailures.length,
  navFailures,
  loadFailureCount: loadFailures.length,
  loadFailures: loadFailures.slice(0, 10),
  sitemap: sitemapCheck,
}, null, 2))

await browser.close()
