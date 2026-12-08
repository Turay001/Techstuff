import { useEffect } from 'react'
import { company } from '../content/company'

export type PageMeta = {
  title: string
  description: string
  path?: string
  image?: string
  type?: 'website' | 'article'
  noindex?: boolean
}

type SchemaNode = Record<string, unknown>

const structuredData = new Map<string, SchemaNode[]>()
const structuredDataOrder: string[] = []

function renderStructuredData() {
  if (typeof document === 'undefined') return
  let element = document.getElementById('techstuff-structured-data') as HTMLScriptElement | null
  if (structuredData.size === 0) {
    element?.remove()
    return
  }
  if (!element) {
    element = document.createElement('script')
    element.id = 'techstuff-structured-data'
    element.type = 'application/ld+json'
    document.head.appendChild(element)
  }
  const graph: SchemaNode[] = []
  for (const key of structuredDataOrder) {
    for (const node of structuredData.get(key) ?? []) {
      if ('@context' in node) {
        const { '@context': _context, ...rest } = node
        graph.push(rest)
      } else {
        graph.push(node)
      }
    }
  }
  element.text = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph })
}

function setMeta(attr: 'name' | 'property', key: string, content: string) {
  let element = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`)
  if (!element) {
    element = document.createElement('meta')
    element.setAttribute(attr, key)
    document.head.appendChild(element)
  }
  element.setAttribute('content', content)
}

function setCanonical(href: string) {
  let element = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
  if (!element) {
    element = document.createElement('link')
    element.setAttribute('rel', 'canonical')
    document.head.appendChild(element)
  }
  element.setAttribute('href', href)
}

function absoluteUrl(path: string) {
  if (/^https?:\/\//i.test(path)) return path
  const base = company.website || (typeof window !== 'undefined' ? window.location.origin : 'https://techstuff.tech')
  return new URL(path, base).toString()
}

function fitTitle(title: string) {
  if (title.length <= 60) return title
  const trimmed = title.slice(0, 60)
  const lastSpace = trimmed.lastIndexOf(' ')
  return `${trimmed.slice(0, lastSpace > 30 ? lastSpace : 60).trimEnd()}`
}

/**
 * Keeps title, description, canonical and social metadata in sync for each
 * public route in this single-page application.
 */
export function usePageMeta({ title, description, path, image = '/og-image.png', type = 'website', noindex = false }: PageMeta) {
  useEffect(() => {
    const routePath = path ?? (typeof window !== 'undefined' ? window.location.pathname : '/')
    const url = absoluteUrl(routePath)
    const imageUrl = absoluteUrl(image)
    const safeTitle = fitTitle(title)

    document.title = safeTitle
    setMeta('name', 'description', description)
    setMeta('name', 'robots', noindex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large')
    setMeta('property', 'og:site_name', company.name)
    setMeta('property', 'og:locale', 'en_SL')
    setMeta('property', 'og:title', safeTitle)
    setMeta('property', 'og:description', description)
    setMeta('property', 'og:type', type)
    setMeta('property', 'og:url', url)
    setMeta('property', 'og:image', imageUrl)
    setMeta('name', 'twitter:card', 'summary_large_image')
    setMeta('name', 'twitter:title', safeTitle)
    setMeta('name', 'twitter:description', description)
    setMeta('name', 'twitter:image', imageUrl)
    setMeta('name', 'twitter:url', url)
    setCanonical(url)
  }, [title, description, path, image, type, noindex])
}

/**
 * Registers structured data for the current route. All registered nodes are
 * rendered into a single JSON-LD graph, and each node is removed when its
 * component unmounts so an old route cannot leave stale schema behind.
 */
export function useStructuredData(id: string, data: SchemaNode | SchemaNode[]) {
  useEffect(() => {
    const nodes = Array.isArray(data) ? data : [data]
    if (!structuredData.has(id)) structuredDataOrder.push(id)
    structuredData.set(id, nodes)
    renderStructuredData()

    return () => {
      structuredData.delete(id)
      const index = structuredDataOrder.indexOf(id)
      if (index >= 0) structuredDataOrder.splice(index, 1)
      renderStructuredData()
    }
  }, [id, data])
}
