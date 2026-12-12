import { Link } from 'react-router-dom'
import { home } from '../../content/home'
import { company } from '../../content/company'

function HeroVisual() {
  return (
    <div className="hero-visual" aria-hidden="true">
      <svg viewBox="0 0 400 400" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="heroGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="currentColor" stopOpacity="0.22" />
            <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="200" cy="200" r="170" fill="url(#heroGlow)" className="hero-pulse" />
        <circle cx="200" cy="200" r="150" stroke="currentColor" strokeOpacity="0.12" />
        <circle cx="200" cy="200" r="108" stroke="currentColor" strokeOpacity="0.16" />
        <circle cx="200" cy="200" r="62" stroke="currentColor" strokeOpacity="0.18" />
        <circle cx="200" cy="200" r="18" stroke="currentColor" strokeOpacity="0.35" />
        <circle cx="200" cy="200" r="3" fill="currentColor" fillOpacity="0.7" />
        <g className="hero-orbit">
          <circle cx="200" cy="50" r="4" fill="currentColor" fillOpacity="0.75" />
          <circle cx="350" cy="200" r="3" fill="currentColor" fillOpacity="0.45" />
          <circle cx="200" cy="350" r="2.5" fill="currentColor" fillOpacity="0.35" />
          <path d="M200 50 L200 92 M350 200 L308 200 M200 350 L200 308" stroke="currentColor" strokeOpacity="0.28" />
        </g>
        <g className="hero-orbit-rev">
          <circle cx="200" cy="92" r="3" fill="currentColor" fillOpacity="0.6" />
          <circle cx="308" cy="200" r="2.5" fill="currentColor" fillOpacity="0.4" />
          <circle cx="92" cy="200" r="3" fill="currentColor" fillOpacity="0.4" />
          <path d="M92 200 L138 200 M262 200 L308 200" stroke="currentColor" strokeOpacity="0.2" />
        </g>
        <path d="M50 200 L138 200 M262 200 L350 200 M200 50 L200 138 M200 262 L200 350" stroke="currentColor" strokeOpacity="0.14" />
        <path d="M104 104 L140 140 M260 260 L296 296 M296 104 L260 140 M140 260 L104 296" stroke="currentColor" strokeOpacity="0.1" />
        <rect x="134" y="134" width="132" height="132" rx="2" stroke="currentColor" strokeOpacity="0.1" />
        <path d="M134 165 L110 165 L110 140 M266 165 L290 165 L290 140 M134 235 L110 235 L110 260 M266 235 L290 235 L290 260" stroke="currentColor" strokeOpacity="0.22" />
        <circle cx="110" cy="140" r="2.5" fill="currentColor" fillOpacity="0.55" />
        <circle cx="290" cy="140" r="2.5" fill="currentColor" fillOpacity="0.55" />
        <circle cx="110" cy="260" r="2.5" fill="currentColor" fillOpacity="0.55" />
        <circle cx="290" cy="260" r="2.5" fill="currentColor" fillOpacity="0.55" />
      </svg>
    </div>
  )
}

export function Hero() {
  return (
    <section
      id="core"
      aria-label="TechStuff introduction"
      className="relative overflow-hidden px-6 pb-14 pt-14 md:px-12 md:pb-24 md:pt-20 lg:px-20"
    >
      <div
        className="absolute inset-x-0 top-0 h-72 bg-gradient-to-b from-[rgba(124,232,255,0.055)] to-transparent"
        aria-hidden="true"
      />
      <HeroVisual />
      <div className="relative mx-auto max-w-7xl">
        <div className="flex items-center gap-4">
          <span className="h-px w-10 bg-[rgba(124,232,255,0.5)]" aria-hidden="true" />
          <p className="font-mono text-[11px] tracking-[0.22em] text-[var(--cryo)] md:text-[11px]">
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
        <p className="mt-5 max-w-2xl text-base leading-relaxed text-[var(--muted)] md:text-lg">
          {home.hero.description}
        </p>
        <p className="mt-6 font-mono text-[11px] tracking-[0.18em] text-[var(--cryo)]">
          {company.tagline} <span aria-hidden="true" className="text-[var(--muted)]">·</span> {company.location.display}
        </p>

        <div className="mt-10 flex flex-wrap items-center gap-3">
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
