import { Link } from 'react-router-dom'
import { home } from '../../content/home'
import { company } from '../../content/company'

export function Hero() {
  return (
    <section
      id="core"
      aria-label="TechStuff introduction"
      className="relative px-6 pb-14 pt-14 md:px-12 md:pb-20 md:pt-20 lg:px-20"
    >
      <div
        className="absolute inset-x-0 top-0 h-72 bg-gradient-to-b from-[rgba(124,232,255,0.045)] to-transparent"
        aria-hidden="true"
      />
      <div className="relative mx-auto max-w-7xl">
        <div className="flex items-center gap-4">
          <span className="h-px w-10 bg-[rgba(124,232,255,0.5)]" aria-hidden="true" />
          <p className="font-mono text-[10px] tracking-[0.22em] text-[var(--cryo)] md:text-[11px]">
            {home.hero.eyebrow}
          </p>
        </div>

        <h1 className="mt-6 max-w-4xl font-display text-[clamp(2.6rem,7vw,5.5rem)] font-bold leading-[0.94] tracking-[-0.045em] text-[var(--frost)]">
          {home.hero.title.split('\n').map((line) => (
            <span className="block" key={line}>
              {line}
            </span>
          ))}
        </h1>

        <p className="mt-7 max-w-3xl font-display text-xl font-bold leading-[1.15] tracking-[-0.02em] text-[var(--frost)] md:text-3xl">
          {home.hero.support}
        </p>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[var(--muted)] md:text-base">
          {home.hero.description}
        </p>
        <p className="mt-5 font-mono text-[10px] tracking-[0.18em] text-[var(--cryo)]">
          {company.tagline} · {company.location.display}
        </p>

        <div className="mt-9 flex flex-wrap gap-3">
          <Link to={home.hero.primary.to} data-interactive="enter" className="btn-primary">
            [ {home.hero.primary.label} ]
          </Link>
          <Link to={home.hero.secondary.to} data-interactive="enter" className="btn-secondary">
            [ {home.hero.secondary.label} ]
          </Link>
          <Link
            to={home.hero.tertiary.to}
            data-interactive="enter"
            className="inline-flex min-h-[44px] items-center px-1 py-3 font-mono text-[11px] tracking-[0.16em] text-[var(--muted)] underline decoration-[var(--ice-line)] underline-offset-4 transition-colors hover:text-[var(--frost)]"
          >
            {home.hero.tertiary.label}
          </Link>
        </div>
      </div>
    </section>
  )
}
