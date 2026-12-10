import fs from 'node:fs/promises'
import path from 'node:path'

/**
 * Rewrites sitemap.xml and robots.txt in dist/ with the confirmed public origin.
 * Vite copies the files from public/ verbatim. When VITE_SITE_URL is set, we
 * normalise sitemap/robots to that origin. If not set, we keep the default
 * production URLs already present in public files.
 */
const root = process.cwd()
const dist = path.join(root, 'dist')

async function readEnvFile(name) {
  try {
    const text = await fs.readFile(path.join(root, name), 'utf8')
    const values = {}
    for (const line of text.split(/\r?\n/)) {
      const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/)
      if (!match) continue
      const value = match[2].replace(/^(['"])(.*)\1$/, '$2').trim()
      if (value) values[match[1]] = value
    }
    return values
  } catch {
    return {}
  }
}

function isOnrenderHost(value) {
  try {
    return /\.onrender\.com$/i.test(new URL(value).hostname)
  } catch {
    return false
  }
}

async function resolveSiteUrl() {
  const envUrl = process.env.VITE_SITE_URL?.trim()
  if (envUrl && !isOnrenderHost(envUrl)) return envUrl
  for (const file of ['.env', '.env.local', '.env.production', '.env.production.local']) {
    const values = await readEnvFile(file)
    if (values.VITE_SITE_URL && !isOnrenderHost(values.VITE_SITE_URL)) return values.VITE_SITE_URL
  }
  return 'https://techstuff.tech'
}

const siteUrl = (await resolveSiteUrl()).replace(/\/+$/, '')

if (!siteUrl) {
  console.warn('[seo] VITE_SITE_URL is not set. dist/sitemap.xml and dist/robots.txt keep their default URLs.')
  process.exit(0)
}

let origin
try {
  origin = new URL(siteUrl).origin
} catch {
  console.error(`[seo] VITE_SITE_URL is not a valid absolute URL: ${siteUrl}`)
  process.exit(1)
}

const sitemapPath = path.join(dist, 'sitemap.xml')
const sitemap = await fs.readFile(sitemapPath, 'utf8')
const rewritten = sitemap
  .replace(/<loc>https?:\/\/[^<]+?(\/[^<]*)<\/loc>/g, (_match, route) => `<loc>${origin}${route === '/' ? '/' : route}</loc>`)
  .replace(/<loc>(\/[^<]*)<\/loc>/g, (_match, route) => `<loc>${origin}${route === '/' ? '/' : route}</loc>`)
await fs.writeFile(sitemapPath, rewritten, 'utf8')

const robotsPath = path.join(dist, 'robots.txt')
const robots = await fs.readFile(robotsPath, 'utf8')
const robotsRewritten = robots.replace(/^Sitemap:.*$/m, `Sitemap: ${origin}/sitemap.xml`)
await fs.writeFile(robotsPath, robotsRewritten, 'utf8')

console.log(`[seo] Rewrote sitemap.xml and robots.txt with origin ${origin}`)
