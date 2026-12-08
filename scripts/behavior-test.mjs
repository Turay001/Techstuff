import { chromium } from 'playwright'

const BASE = process.env.BASE_URL || 'http://localhost:4173'
const browser = await chromium.launch()

const out = { base: BASE }

function relativeLuminance([r, g, b]) {
  const channel = (v) => {
    const c = v / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  }
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b)
}

function parseRgb(value) {
  const m = value.match(/rgba?\(([^)]+)\)/)
  if (!m) return null
  const parts = m[1].split(',').map((n) => Number(n.trim()))
  return parts.slice(0, 3)
}

function contrast(a, b) {
  if (!a || !b) return null
  const l1 = relativeLuminance(a)
  const l2 = relativeLuminance(b)
  const [hi, lo] = l1 > l2 ? [l1, l2] : [l2, l1]
  return Math.round(((hi + 0.05) / (lo + 0.05)) * 100) / 100
}

// 1. Theme toggle persists across navigation and reload.
{
  const page = await browser.newPage({ viewport: { width: 1366, height: 900 } })
  await page.goto(BASE + '/', { waitUntil: 'networkidle' })
  const before = await page.evaluate(() => ({
    theme: document.documentElement.dataset.theme,
    stored: localStorage.getItem('techstuff-theme'),
  }))
  await page.locator('button[aria-label^="Switch to"]').first().click()
  await page.waitForTimeout(150)
  const after = await page.evaluate(() => ({
    theme: document.documentElement.dataset.theme,
    stored: localStorage.getItem('techstuff-theme'),
  }))
  await page.reload({ waitUntil: 'networkidle' })
  const reloaded = await page.evaluate(() => document.documentElement.dataset.theme)
  await page.goto(BASE + '/about', { waitUntil: 'networkidle' })
  const navigated = await page.evaluate(() => document.documentElement.dataset.theme)
  out.theme = { before, after, reloaded, navigated, ok: after.theme !== before.theme && reloaded === after.theme && navigated === after.theme }
  await page.close()
}

// 2. Home uses the standard site layout with no immersive controls.
{
  const page = await browser.newPage({ viewport: { width: 1366, height: 900 } })
  await page.goto(BASE + '/', { waitUntil: 'networkidle' })
  out.homeLayout = await page.evaluate(() => {
    const header = document.querySelector('header')
    const main = document.querySelector('main#main-content')
    const footer = document.querySelector('footer')
    const text = document.body.innerText
    return {
      header: Boolean(header),
      headerPosition: header ? getComputedStyle(header).position : null,
      mainPageBg: main?.classList.contains('page-bg') ?? false,
      footer: Boolean(footer),
      canvases: document.querySelectorAll('canvas').length,
      preloader: Boolean(document.querySelector('#preloader, [data-preloader]')),
      hasSoundControl: /\[SOUND/i.test(text),
      hasIndexControl: /\[INDEX\]/i.test(text),
      heroHeading: document.querySelector('h1')?.textContent?.trim().slice(0, 40),
    }
  })
  out.homeLayout.ok =
    out.homeLayout.header &&
    out.homeLayout.headerPosition === 'sticky' &&
    out.homeLayout.mainPageBg &&
    out.homeLayout.footer &&
    out.homeLayout.canvases === 0 &&
    !out.homeLayout.preloader &&
    !out.homeLayout.hasSoundControl &&
    !out.homeLayout.hasIndexControl &&
    Boolean(out.homeLayout.heroHeading)
  await page.close()
}

// 3. Contact form: validation announces errors and focuses the first invalid field.
{
  const page = await browser.newPage({ viewport: { width: 1366, height: 900 } })
  await page.goto(BASE + '/contact', { waitUntil: 'networkidle' })
  await page.locator('form button[type="submit"]').first().click()
  await page.waitForTimeout(250)
  out.contactForm = await page.evaluate(() => {
    const field = document.querySelector('#fullName')
    const summary = document.querySelector('[role="alert"]')
    const errorEl = document.querySelector('#fullName-error')
    const style = errorEl ? getComputedStyle(errorEl) : null
    return {
      focusedId: document.activeElement?.id,
      ariaInvalid: field?.getAttribute('aria-invalid'),
      ariaRequired: field?.getAttribute('aria-required'),
      describedBy: field?.getAttribute('aria-describedby'),
      summaryRole: summary ? 'alert' : null,
      summaryText: summary?.textContent?.trim().slice(0, 120),
      errorText: errorEl?.textContent?.trim(),
      errorColor: style?.color,
      errorFontSize: style?.fontSize,
    }
  })
  out.contactForm.ok = out.contactForm.focusedId === 'fullName' && out.contactForm.summaryRole === 'alert' && out.contactForm.ariaInvalid === 'true'
  const errorBackground = await page.evaluate(() => {
    let el = document.querySelector('#fullName-error')
    while (el) {
      const color = getComputedStyle(el).backgroundColor
      if (color && color !== 'rgba(0, 0, 0, 0)' && color !== 'transparent') return color
      el = el.parentElement
    }
    return getComputedStyle(document.body).backgroundColor
  })
  out.contactForm.errorBackground = errorBackground
  out.contactForm.errorContrast = contrast(parseRgb(out.contactForm.errorColor), parseRgb(errorBackground))
  await page.close()
}

// 4. FAQ uses native disclosure.
{
  const page = await browser.newPage({ viewport: { width: 1366, height: 900 } })
  await page.goto(BASE + '/faq', { waitUntil: 'networkidle' })
  const before = await page.evaluate(() => Boolean(document.querySelector('details')?.open))
  await page.locator('details summary').first().click()
  await page.waitForTimeout(150)
  const after = await page.evaluate(() => {
    const details = document.querySelector('details')
    const summary = details?.querySelector('summary')
    return {
      open: Boolean(details?.open),
      summaryTag: summary?.tagName,
      answerVisible: details ? details.getBoundingClientRect().height > 0 : false,
    }
  })
  out.faq = { before, after, ok: !before && after.open && after.summaryTag === 'SUMMARY' }
  await page.close()
}

// 5. JSON-LD is replaced, not accumulated, across client-side route changes.
{
  const page = await browser.newPage({ viewport: { width: 1366, height: 900 } })
  const graphTypes = async () => page.evaluate(() => [...document.querySelectorAll('script[type="application/ld+json"]')].map((node) => {
    try {
      const data = JSON.parse(node.textContent)
      return data['@graph'] ? data['@graph'].map((n) => n['@type']) : [data['@type']]
    } catch {
      return ['INVALID']
    }
  }))
  await page.goto(BASE + '/about', { waitUntil: 'networkidle' })
  const about = await graphTypes()
  await page.locator('footer a[href="/faq"]').first().click()
  await page.waitForTimeout(500)
  const faq = await graphTypes()
  await page.locator('header a[href="/"]').first().click()
  await page.waitForTimeout(500)
  const home = await graphTypes()
  out.structuredData = {
    about, faq, home,
    ok: about.length === 1 && faq.length === 1 && home.length === 1 &&
      faq[0].includes('FAQPage') && faq[0].includes('BreadcrumbList') &&
      home[0].includes('Organization') && !home[0].includes('BreadcrumbList'),
  }
  await page.close()
}

// 6. Reduced motion still renders the standard home with no canvas or preloader.
{
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' })
  await page.goto(BASE + '/', { waitUntil: 'networkidle' })
  await page.waitForTimeout(500)
  out.motionGate = await page.evaluate(() => ({
    canvases: document.querySelectorAll('canvas').length,
    preloader: Boolean(document.querySelector('#preloader, [data-preloader]')),
    heroHeading: document.querySelector('h1')?.textContent?.trim().slice(0, 40),
  }))
  out.motionGate.ok = out.motionGate.canvases === 0 && !out.motionGate.preloader && Boolean(out.motionGate.heroHeading)
  await page.close()
}

// 7. Manifest and 404 page exist and are well formed.
{
  const page = await browser.newPage()
  const manifest = await page.request.get(BASE + '/manifest.webmanifest')
  const manifestJson = manifest.ok() ? await manifest.json() : null
  const notFound = await page.request.get(BASE + '/404.html')
  out.assets = {
    manifestStatus: manifest.status(),
    manifestName: manifestJson?.name,
    manifestIcons: manifestJson?.icons?.length,
    notFoundStatus: notFound.status(),
    notFoundTitle: notFound.ok() ? (await notFound.text()).match(/<title>([^<]+)/)?.[1] : null,
  }
  await page.close()
}

console.log(JSON.stringify(out, null, 2))
await browser.close()
