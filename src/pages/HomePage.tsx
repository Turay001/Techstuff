import { company } from '../content/company'
import { home } from '../content/home'
import { usePageMeta } from '../lib/seo'
import { SiteHeader } from '../components/layout/SiteHeader'
import { SiteFooter } from '../components/layout/SiteFooter'
import { Hero } from '../components/sections/Hero'
import { HomeSections } from '../components/sections/HomeSections'

export default function HomePage() {
  usePageMeta({
    title: home.meta.title,
    description: home.meta.description,
    path: '/',
  })

  return (
    <div className="min-h-screen bg-[var(--void)] text-[var(--frost)]">
      <a className="skip-link" href="#main-content">Skip to content</a>
      <SiteHeader />

      <main id="main-content" className="page-bg">
        <Hero />
        <HomeSections />
      </main>

      <SiteFooter />

      <noscript>
        <div style={{ padding: '2rem', color: '#e8eef2', background: '#080a0c' }}>
          <h1>{company.name}</h1>
          <p>{company.tagline}</p>
          <p>{company.description}</p>
          <p>WhatsApp: {company.phone.display}</p>
          {company.email ? <p><a href={`mailto:${company.emailHref}`}>{company.email}</a></p> : null}
        </div>
      </noscript>
    </div>
  )
}
