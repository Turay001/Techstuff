import type { ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { company } from '../../content/company'
import { usePageMeta, useStructuredData } from '../../lib/seo'

export type Breadcrumb = {
  label: string
  to?: string
}

export function PageShell({
  eyebrow,
  title,
  intro,
  children,
  metaDescription,
  metaTitle,
  breadcrumbs,
  actions,
  heroAside,
  path,
  noindex = false,
}: {
  eyebrow: string
  title: string
  intro?: string
  children: ReactNode
  metaDescription?: string
  /** SEO title used in the document title; keeps long visible headings short. */
  metaTitle?: string
  breadcrumbs?: Breadcrumb[]
  actions?: ReactNode
  /** Optional hero companion rendered beside the intro on wide screens. */
  heroAside?: ReactNode
  path?: string
  noindex?: boolean
}) {
  const location = useLocation()
  const routePath = path ?? location.pathname
  const description = metaDescription ?? intro ?? company.shortDescription
  usePageMeta({ title: metaTitle ?? `${title} | ${company.name}`, description, path: routePath, noindex })

  const breadcrumbItems = (breadcrumbs ?? []).filter((c) => c.to || c.label)
  useStructuredData(
    `breadcrumb-${routePath}`,
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${company.website}/` },
        ...breadcrumbItems.map((crumb, i) => ({
          '@type': 'ListItem',
          position: i + 2,
          name: crumb.label,
          ...(crumb.to ? { item: `${company.website}${crumb.to}` } : {}),
        })),
      ],
    },
  )

  const heroCopy = (
    <>
      <div className="flex items-center gap-4">
        <span className="h-px w-10 bg-[rgba(197,166,106,0.6)]" aria-hidden="true" />
        <p className="font-mono text-[10px] tracking-[0.22em] text-[var(--cryo)]">{eyebrow}</p>
      </div>
      <h1 className="mt-6 max-w-4xl font-display text-[clamp(2.4rem,5.6vw,5rem)] font-bold leading-[0.96] tracking-[-0.045em] text-[var(--frost)]">
        {title}
      </h1>
      {intro && <p className="mt-7 max-w-3xl text-sm leading-relaxed text-[var(--muted)] md:text-base">{intro}</p>}
      {actions && <div className="mt-8 flex flex-wrap gap-3">{actions}</div>}
    </>
  )

  return (
    <div className="relative px-6 py-14 md:px-12 md:py-20">
      <div className="absolute inset-x-0 top-0 h-72 bg-gradient-to-b from-[rgba(197,166,106,0.08)] to-transparent" aria-hidden="true" />
      <div className="relative mx-auto max-w-7xl">
        {breadcrumbs && breadcrumbs.length > 0 && (
          <nav aria-label="Breadcrumb" className="mb-8 flex flex-wrap items-center gap-2 font-mono text-[9px] uppercase tracking-[0.16em] text-[var(--muted)]">
            <Link to="/" className="transition-colors hover:text-[var(--frost)]">Home</Link>
            {breadcrumbs.map((crumb) => (
              <span key={`${crumb.label}-${crumb.to ?? 'current'}`} className="flex items-center gap-2">
                <span aria-hidden="true">/</span>
                {crumb.to ? (
                  <Link to={crumb.to} className="transition-colors hover:text-[var(--frost)]">{crumb.label}</Link>
                ) : (
                  <span className="text-[var(--frost)]">{crumb.label}</span>
                )}
              </span>
            ))}
          </nav>
        )}

        {heroAside ? (
          <div className="academy-hero-split grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-center lg:gap-12">
            <div className="min-w-0">{heroCopy}</div>
            <div className="min-w-0">{heroAside}</div>
          </div>
        ) : (
          heroCopy
        )}
        <div className="mt-12 md:mt-14">{children}</div>
      </div>
    </div>
  )
}
