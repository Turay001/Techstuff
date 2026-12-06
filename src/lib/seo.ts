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

/**
 * Keeps title, description, canonical and social metadata in sync for each
 * public route in this single-page application.
 */
export function usePageMeta({ title, description, path, image = '/og-image.png', type = 'website', noindex = false }: PageMeta) {
  useEffect(() => {
    const routePath = path ?? (typeof window !== 'undefined' ? window.location.pathname : '/')
    const url = absoluteUrl(routePath)
    const imageUrl = absoluteUrl(image)

    document.title = title
    setMeta('name', 'description', description)
    setMeta('name', 'robots', noindex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large')
    setMeta('property', 'og:site_name', company.name)
    setMeta('property', 'og:locale', 'en_SL')
    setMeta('property', 'og:title', title)
    setMeta('property', 'og:description', description)
    setMeta('property', 'og:type', type)
    setMeta('property', 'og:url', url)
    setMeta('property', 'og:image', imageUrl)
    setMeta('name', 'twitter:card', 'summary_large_image')
    setMeta('name', 'twitter:title', title)
    setMeta('name', 'twitter:description', description)
    setMeta('name', 'twitter:image', imageUrl)
    setMeta('name', 'twitter:url', url)
    setCanonical(url)
  }, [title, description, path, image, type, noindex])
}

export function useStructuredData(id: string, data: unknown) {
  useEffect(() => {
    const elId = `ld-${id}`
    let el = document.getElementById(elId) as HTMLScriptElement | null
    if (!el) {
      el = document.createElement('script')
      el.id = elId
      el.type = 'application/ld+json'
      document.head.appendChild(el)
    }
    el.text = JSON.stringify(data)
    return () => {
      // keep structured data stable during route transitions; next route replaces it
    }
  }, [id, data])
}
