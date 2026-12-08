import { chromium } from 'playwright'
import fs from 'node:fs'
import path from 'node:path'
import zlib from 'node:zlib'

const BASE = 'http://localhost:4173'

const browser = await chromium.launch()

async function measure(route, label) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })
  const page = await context.newPage()
  const cdp = await context.newCDPSession(page)
  await cdp.send('Network.enable')
  await cdp.send('Network.emulateNetworkConditions', {
    offline: false,
    latency: 150,
    downloadThroughput: (1.6 * 1024 * 1024) / 8,
    uploadThroughput: (750 * 1024) / 8,
    connectionType: 'cellular4g',
  })
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 })

  await page.addInitScript(() => {
    window.__lcp = null
    window.__cls = 0
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) window.__lcp = { time: entry.startTime, size: entry.size, element: entry.element ? entry.element.tagName + '.' + String(entry.element.className).slice(0, 40) : null }
    }).observe({ type: 'largest-contentful-paint', buffered: true })
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) if (!entry.hadRecentInput) window.__cls += entry.value
    }).observe({ type: 'layout-shift', buffered: true })
  })

  const start = Date.now()
  await page.goto(BASE + route, { waitUntil: 'load', timeout: 120000 })
  await page.waitForTimeout(3500)
  await page.waitForLoadState('networkidle').catch(() => {})
  const result = await page.evaluate(() => {
    const nav = performance.getEntriesByType('navigation')[0]
    const resources = performance.getEntriesByType('resource').map((r) => ({
      url: r.name,
      type: r.initiatorType,
      transfer: r.transferSize,
      encoded: r.encodedBodySize,
      decoded: r.decodedBodySize,
      duration: Math.round(r.duration),
    }))
    return {
      lcp: window.__lcp,
      cls: window.__cls,
      domContentLoaded: Math.round(nav.domContentLoadedEventEnd),
      load: Math.round(nav.loadEventEnd),
      resources,
      bodyWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
      fcp: performance.getEntriesByName('first-contentful-paint')[0]?.startTime ?? null,
    }
  })
  result.wallMs = Date.now() - start
  result.scriptTransfer = result.resources.filter((r) => r.type === 'script').reduce((a, r) => a + r.transfer, 0)
  result.scriptCount = result.resources.filter((r) => r.type === 'script').length
  result.cssTransfer = result.resources.filter((r) => r.type === 'link').reduce((a, r) => a + r.transfer, 0)
  result.fontCount = result.resources.filter((r) => r.type === 'css' || /\.woff2?/.test(r.url)).length
  result.thirdParty = [...new Set(result.resources.map((r) => { try { return new URL(r.url).origin } catch { return r.url } }).filter((o) => o !== new URL(BASE).origin))]
  result.label = label
  delete result.resources
  await context.close()
  return result
}

const home = await measure('/', 'homepage')
const portal = await measure('/os-masterclass/', 'portal')

// Gzip sizes of all files referenced by built HTML (entry scripts + preloads + css).
function gzipSize(file) {
  return zlib.gzipSync(fs.readFileSync(file)).length
}
function assetsFromHtml(file) {
  const html = fs.readFileSync(file, 'utf8')
  return [...html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)].map((m) => m[1])
}
const homeAssets = assetsFromHtml('dist/index.html')
const portalAssets = assetsFromHtml('dist/os-masterclass/index.html')
const sizeReport = (list) => list.map((a) => ({ asset: a, gzip: gzipSize(path.join('dist', a.replace(/^\//, ''))) }))
const homeSizes = sizeReport(homeAssets)
const portalSizes = sizeReport(portalAssets)

console.log(JSON.stringify({
  home,
  portal,
  initialAssets: { home: homeSizes, homeTotal: homeSizes.reduce((a, x) => a + x.gzip, 0), portal: portalSizes, portalTotal: portalSizes.reduce((a, x) => a + x.gzip, 0) },
}, null, 2))

await browser.close()
