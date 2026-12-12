import { Link } from 'react-router-dom'
import { home } from '../../content/home'
import { services } from '../../content/services'
import { Reveal } from '../ui/Reveal'
import { StatusBadge } from '../ui/StatusBadge'

export function Capabilities() {
  return (
    <section
      id="directory"
      aria-label="Technology services"
      className="section relative px-5 py-20 sm:px-6 sm:py-24 md:px-12 md:py-28 lg:px-20"
    >
      <div className="section-scrim absolute inset-0" aria-hidden="true" />
      <div className="relative z-10 mx-auto max-w-7xl">
        <Reveal>
          <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <p className="mb-5 font-mono text-[10px] tracking-[0.22em] text-[var(--cryo)] md:text-[11px]">
                {home.offerings.eyebrow}
              </p>
              <h2 className="font-display text-[clamp(2.2rem,5vw,4.6rem)] font-bold leading-[0.95] tracking-[-0.045em] text-[var(--frost)]">
                {home.offerings.heading}
              </h2>
            </div>
            <div className="lg:col-span-4">
              <p className="text-sm leading-relaxed text-[var(--muted)]">{home.offerings.intro}</p>
              <Link to={home.offerings.cta.to} data-interactive="enter" className="mt-5 inline-flex min-h-[44px] items-center font-mono text-[10px] tracking-[0.14em] text-[var(--cryo)] transition-colors hover:text-[var(--frost)]">
                [ {home.offerings.cta.label.toUpperCase()} ]
              </Link>
            </div>
          </div>
        </Reveal>

        <div className="mt-12 grid gap-px border border-[rgba(232,238,242,0.16)] bg-[rgba(232,238,242,0.1)] sm:grid-cols-2 xl:grid-cols-3">
          {services.map((service, index) => (
            <Reveal key={service.slug} delay={index * 60}>
              <article className="interactive-card group flex h-full flex-col bg-[rgba(12,16,20,0.88)] p-6 transition-colors hover:bg-[rgba(18,24,30,0.94)] md:p-7">
                <div className="flex items-start justify-between gap-4">
                  <span className="font-mono text-[10px] tracking-[0.18em] text-[var(--cryo)]">{service.index}</span>
                  <StatusBadge tone="pending">{service.statusLabel}</StatusBadge>
                </div>
                <h3 className="mt-5 font-display text-xl font-bold tracking-[-0.02em] text-[var(--frost)]">{service.name}</h3>
                <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">{service.summary}</p>
                <Link
                  to={`/services/${service.slug}`}
                  data-interactive="enter"
                  className="mt-auto pt-6 inline-flex min-h-[44px] items-end gap-2 font-mono text-[10px] tracking-[0.14em] text-[var(--muted)] transition-colors group-hover:text-[var(--cryo)]"
                >
                  <span>[ VIEW SERVICE ]</span>
                  <span aria-hidden="true" className="card-arrow">→</span>
                </Link>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
