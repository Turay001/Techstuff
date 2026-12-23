import { Link } from 'react-router-dom'
import { company } from '../../content/company'
import { home } from '../../content/home'
import { Reveal } from '../ui/Reveal'

export function Contact() {
  const whatsapp = `https://wa.me/${company.phone.whatsapp}`

  return (
    <section
      id="contact"
      aria-label="Contact TechStuff"
      className="section relative flex min-h-0 items-center px-5 py-20 sm:px-6 sm:py-24 md:px-12 md:py-28 lg:px-20"
    >
      <div className="section-scrim absolute inset-0" aria-hidden="true" />
      <div className="relative z-10 grid w-full max-w-7xl lg:grid-cols-12">
        <Reveal className="lg:col-span-7">
          <p className="mb-5 font-mono text-[10px] tracking-[0.22em] text-[var(--cryo)] md:text-[11px]">
            {home.contact.eyebrow}
          </p>
          <h2 className="font-display text-[clamp(2.6rem,6.4vw,5.8rem)] font-bold leading-[0.95] tracking-[-0.045em] text-[var(--frost)]">
            {home.contact.heading}
          </h2>
          <p className="mt-7 max-w-xl text-sm leading-relaxed text-[var(--muted)] md:text-base">
            {home.contact.description}
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <Link to={home.contact.primary.to} data-interactive="enter" className="btn-primary">
              [ {home.contact.primary.label.toUpperCase()} ]
            </Link>
            <Link to={home.contact.secondary.to} data-interactive="enter" className="btn-secondary">
              [ {home.contact.secondary.label.toUpperCase()} ]
            </Link>
          </div>
          <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3 font-mono text-[10px] tracking-[0.14em] text-[var(--muted)]">
            <a href={whatsapp} target="_blank" rel="noreferrer noopener" className="transition-colors hover:text-[var(--frost)]">
              WHATSAPP {company.phone.display}
            </a>
            {company.email && (
              <a href={`mailto:${company.emailHref}`} className="transition-colors hover:text-[var(--frost)]">{company.email}</a>
            )}
            <Link to="/contact" className="transition-colors hover:text-[var(--frost)]">[ CONTACT PAGE ]</Link>
          </div>
          <div className="mt-12">
            <button
              type="button"
              data-interactive="enter"
              className="inline-flex min-h-[44px] items-center font-mono text-[10px] tracking-[0.14em] text-[var(--muted)] transition-colors hover:text-[var(--frost)]"
              onClick={() => window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })}
            >
              [ BACK TO TOP ]
            </button>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
