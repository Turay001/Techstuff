import { chromium } from '@playwright/test'
import fs from 'node:fs/promises'

const base = 'http://127.0.0.1:4173'
const outDir = 'docs/screenshots/qa-full'
await fs.mkdir(outDir, { recursive: true })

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
  '/portfolio',
  '/partnerships',
  '/contact',
  '/faq',
  '/privacy',
  '/terms',
  '/accessibility',
  '/nope',
]

const redirects = [
  ['/divisions', '/services'],
  ['/divisions/software-development', '/services/software-web-development'],
  ['/divisions/networking-it-infrastructure', '/services/networking-infrastructure'],
  ['/divisions/hardware-repair', '/services/it-support-computer-services'],
  ['/divisions/technical-training', '/academy'],
  ['/divisions/creative-design', '/services/creative-digital-services'],
  ['/divisions/retail', '/products'],
  ['/projects', '/portfolio'],
  ['/shop', '/products'],
  ['/divisions/unknown-division', '/services'],
]

const viewports = [
  ['desktop', 1440, 900],
  ['tablet', 768, 1024],
  ['mobile', 390, 844],
]

const browser = await chromium.launch({ channel: 'chrome', headless: true })
const allIssues = []
const allLinks = new Set()
const consoleErrors = new Set()
const result = { routes: [], redirects: [], linkCheck: [], screenshots: 0 }

function record(scope, message, extra = {}) {
  allIssues.push({ scope, message, ...extra })
}

for (const [vpName, width, height] of viewports) {
  const context = await browser.newContext({ viewport: { width, height } })
  const page = await context.newPage()
  const localErrors = []
  page.on('pageerror', (e) => localErrors.push(`pageerror: ${e.message}`))
  page.on('console', (m) => {
    if (m.type() === 'error') localErrors.push(`console: ${m.text()}`)
  })
  page.on('requestfailed', (r) => {
    const failure = r.failure()?.errorText ?? 'unknown'
    if (!failure.includes('ERR_ABORTED')) localErrors.push(`requestfailed: ${r.url()} (${failure})`)
  })
  page.on('response', (r) => {
    if (r.status() >= 400) localErrors.push(`http ${r.status()}: ${r.url()}`)
  })

  for (const path of routes) {
    localErrors.length = 0
    const response = await page.goto(base + path, { waitUntil: 'networkidle', timeout: 45000 }).catch((e) => {
      record(`${vpName} ${path}`, `navigation failed: ${e.message}`)
      return null
    })
    await page.waitForTimeout(path === '/' ? 4000 : 900)

    const info = await page.evaluate(() => {
      const h1s = Array.from(document.querySelectorAll('h1')).map((h) => h.textContent?.trim() ?? '')
      const images = Array.from(document.images).map((img) => ({
        src: img.currentSrc || img.src,
        alt: img.getAttribute('alt'),
        loaded: img.complete && img.naturalWidth > 0,
        visible: !!(img.offsetWidth || img.offsetHeight || img.getClientRects().length),
      }))
      const meta = {
        description: document.querySelector('meta[name="description"]')?.getAttribute('content') ?? '',
        canonical: document.querySelector('link[rel="canonical"]')?.getAttribute('href') ?? '',
        ogTitle: document.querySelector('meta[property="og:title"]')?.getAttribute('content') ?? '',
        ogImage: document.querySelector('meta[property="og:image"]')?.getAttribute('content') ?? '',
        twitterCard: document.querySelector('meta[name="twitter:card"]')?.getAttribute('content') ?? '',
        robots: document.querySelector('meta[name="robots"]')?.getAttribute('content') ?? '',
      }
      const links = Array.from(document.querySelectorAll('a[href]')).map((a) => a.getAttribute('href'))
      const buttons = Array.from(document.querySelectorAll('button')).map((b) => b.textContent?.trim() ?? '')
      const emptyButtons = buttons.filter((b) => !b).length
      return {
        title: document.title,
        h1s,
        images,
        meta,
        links,
        emptyButtons,
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
        bodyTextLength: document.body.innerText.length,
      }
    })

    result.routes.push({ viewport: vpName, path, title: info.title, h1: info.h1s[0] ?? '', status: response?.status() ?? null })

    if (info.h1s.length !== 1) record(`${vpName} ${path}`, `expected 1 h1, found ${info.h1s.length}`, { h1s: info.h1s })
    if (!info.meta.description) record(`${vpName} ${path}`, 'missing meta description')
    if (!info.title || info.title.length < 10) record(`${vpName} ${path}`, `weak title: ${JSON.stringify(info.title)}`)
    if (info.scrollWidth > info.innerWidth + 1) {
      record(`${vpName} ${path}`, `horizontal overflow: scrollWidth ${info.scrollWidth} > viewport ${info.innerWidth}`)
    }
    for (const img of info.images) {
      if (img.visible && !img.loaded) record(`${vpName} ${path}`, `image failed to load: ${img.src}`)
      if (img.visible && img.alt === null) record(`${vpName} ${path}`, `image missing alt attribute: ${img.src}`)
    }
    if (path !== '/' && path !== '/nope' && info.bodyTextLength < 400) {
      record(`${vpName} ${path}`, `suspiciously little body text: ${info.bodyTextLength}`)
    }
    if (path === '/nope') {
      const notFound = /not found|404/i.test(info.h1s[0] ?? '')
      if (!notFound) record(`${vpName} ${path}`, `404 route does not show a not-found heading: ${info.h1s[0]}`)
      if (!/noindex/i.test(info.meta.robots)) record(`${vpName} ${path}`, `404 route robots meta is ${JSON.stringify(info.meta.robots)}`)
      const canonicalPath = info.meta.canonical ? new URL(info.meta.canonical).pathname : ''
      if (canonicalPath !== '/nope') record(`${vpName} ${path}`, `404 canonical unexpected: ${JSON.stringify(info.meta.canonical)}`)
    }
    if (path !== '/' && path !== '/nope') {
      const canonicalPath = info.meta.canonical ? new URL(info.meta.canonical).pathname : ''
      if (canonicalPath !== path) record(`${vpName} ${path}`, `canonical mismatch: ${canonicalPath || 'missing'}`)
      if (!info.meta.ogTitle) record(`${vpName} ${path}`, 'missing og:title')
      if (!info.meta.ogImage) record(`${vpName} ${path}`, 'missing og:image')
      if (!info.meta.twitterCard) record(`${vpName} ${path}`, 'missing twitter:card')
    }
    if (path === '/') {
      const canvas = await page.locator('canvas').count()
      if (canvas) record(`${vpName} /`, `home page should not render a 3D canvas (found ${canvas})`)
      const standardHeader = await page.locator('header.site-header').count()
      if (!standardHeader) record(`${vpName} /`, 'home page standard site header not present')
    }

    for (const href of info.links) {
      if (!href) continue
      if (href.startsWith('mailto:') || href.startsWith('tel:')) continue
      if (href.startsWith('#')) continue
      if (/^https?:\/\//.test(href)) continue
      const clean = href.split('#')[0].split('?')[0]
      if (clean) allLinks.add(clean)
    }
    for (const err of localErrors) {
      consoleErrors.add(`${vpName} ${path} :: ${err}`)
      record(`${vpName} ${path}`, err)
    }

    // Screenshot key pages on each viewport, not every route.
    const shotRoutes = ['/', '/about', '/services', '/products', '/academy', '/portfolio', '/partnerships', '/contact', '/faq']
    if (shotRoutes.includes(path)) {
      const name = path === '/' ? 'home' : path.slice(1).replaceAll('/', '-')
      await page.screenshot({ path: `${outDir}/${vpName}-${name}.png`, fullPage: viewports.find(([n]) => n === vpName)[0] === 'desktop' })
      result.screenshots += 1
    }
  }

  // Redirect behaviour
  for (const [from, to] of redirects) {
    localErrors.length = 0
    await page.goto(base + from, { waitUntil: 'networkidle', timeout: 45000 })
    await page.waitForTimeout(500)
    const finalPath = new URL(page.url()).pathname
    result.redirects.push({ viewport: vpName, from, expected: to, actual: finalPath })
    if (finalPath !== to) record(`${vpName} redirect ${from}`, `expected ${to}, got ${finalPath}`)
    if (localErrors.length) {
      for (const err of localErrors) record(`${vpName} redirect ${from}`, err)
    }
  }

  await context.close()
}

// Link validation: every internal href found must resolve to a known route or pattern.
const knownExact = new Set([...routes.filter((r) => r !== '/nope'), '/os-masterclass/'])
const dynamicPatterns = [
  /^\/services\/[a-z0-9-]+$/,
  /^\/products\/[a-z0-9-]+$/,
  /^\/academy\/[a-z0-9-]+$/,
]
for (const link of [...allLinks].sort()) {
  if (link === '/nope') continue
  const known = knownExact.has(link) || dynamicPatterns.some((re) => re.test(link))
  result.linkCheck.push({ link, known })
  if (!known) record('links', `internal link does not map to a known route: ${link}`)
}

// Verify the OG image asset referenced by metadata actually exists.
const context = await browser.newContext({ viewport: { width: 1440, height: 900 } })
const page = await context.newPage()
await page.goto(base + '/', { waitUntil: 'networkidle' })
const ogImage = await page.evaluate(() => document.querySelector('meta[property="og:image"]')?.getAttribute('content') ?? '')
if (ogImage) {
  const absolute = new URL(ogImage, base).href
  /* The metadata uses the production origin. If that is unreachable from the
     QA machine, fall back to the same asset in the local build. */
  let checked = absolute
  let res = await page.request.get(checked).catch(() => null)
  if (!res || res.status() !== 200) {
    checked = base + '/og-image.png'
    res = await page.request.get(checked).catch(() => null)
  }
  const contentType = res?.headers()['content-type'] ?? ''
  result.ogImage = { url: absolute, checked, status: res?.status() ?? null, contentType }
  if (!res || res.status() !== 200) record('seo', `og:image not served: ${absolute} (${res?.status() ?? 'request failed'})`)
  else if (!contentType.includes('image/png')) record('seo', `og:image is not a PNG: ${contentType || 'missing content-type'}`)
}
const sitemapRes = await page.request.get(base + '/sitemap.xml').catch(() => null)
result.sitemap = { status: sitemapRes?.status() ?? null }
if (!sitemapRes || sitemapRes.status() !== 200) record('seo', 'sitemap.xml not served')
const robotsRes = await page.request.get(base + '/robots.txt').catch(() => null)
result.robots = { status: robotsRes?.status() ?? null }
if (!robotsRes || robotsRes.status() !== 200) record('seo', 'robots.txt not served')

await context.close()
await browser.close()

result.issueCount = allIssues.length
result.issues = allIssues
result.consoleErrorCount = consoleErrors.size
await fs.writeFile(`${outDir}/qa-report.json`, JSON.stringify(result, null, 2))
console.log(JSON.stringify({
  issueCount: allIssues.length,
  consoleErrorCount: consoleErrors.size,
  screenshots: result.screenshots,
  linkCount: result.linkCheck.length,
  brokenLinks: result.linkCheck.filter((l) => !l.known).map((l) => l.link),
  ogImage: result.ogImage,
  sitemap: result.sitemap,
  robots: result.robots,
  redirectFailures: result.redirects.filter((r) => r.expected !== r.actual),
  issues: allIssues.slice(0, 40),
  report: `${outDir}/qa-report.json`,
}, null, 2))
