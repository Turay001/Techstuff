import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { company } from '../content/company'
import { home } from '../content/home'
import { usePageMeta } from '../lib/seo'
import { SiteHeader } from '../components/layout/SiteHeader'
import { SiteFooter } from '../components/layout/SiteFooter'
import { Hero } from '../components/sections/Hero'
import { HomeSections } from '../components/sections/HomeSections'

function StickyMobileCta() {
  const [show, setShow] = useState(false)

  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 520)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <div
      className={`fixed inset-x-0 bottom-0 z-[900] border-t border-[rgba(197,166,106,0.2)] bg-[rgba(16,8,23,0.94)] px-4 py-3 backdrop-blur-md transition-transform duration-300 md:hidden ${show ? 'translate-y-0' : 'translate-y-full'}`}
      aria-label="Quick action"
    >
      <div className="mx-auto flex max-w-7xl items-center gap-3">
        <a
          href={`https://wa.me/${company.phone.whatsapp}`}
          target="_blank"
          rel="noreferrer noopener"
          className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-full border border-[rgba(245,241,236,0.2)] px-4 font-mono text-[10px] tracking-[0.12em] text-[var(--frost)]"
        >
          WhatsApp
        </a>
        <Link to="/contact" className="nav-pill-cta flex-1 justify-center">
          Start a project
        </Link>
      </div>
    </div>
  )
}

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

      <main id="main-content">
        <Hero />
        <HomeSections />
      </main>

      <SiteFooter />
      <StickyMobileCta />

      <noscript>
        <div style={{ padding: '2rem', color: '#f5f1ec', background: '#100817' }}>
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
