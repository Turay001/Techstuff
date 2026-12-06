import { Link } from 'react-router-dom'
import { home } from '../../content/home'
import { company } from '../../content/company'
import { scrollToTarget } from '../../hooks/useScrollRig'

export function Hero() {
  const goNext = () => {
    const spacer = document.getElementById('scroll-spacer')
    if (spacer) scrollToTarget(spacer.offsetTop + spacer.offsetHeight * 0.18)
    else scrollToTarget('#identity')
  }

  return (
    <section
      id="core"
      aria-label="TechStuff introduction"
      className="section relative flex min-h-[105svh] items-end px-6 pb-[14svh] pt-[20svh] md:px-12 lg:px-20"
    >
      <div className="absolute inset-x-0 bottom-0 h-[72%] bg-gradient-to-t from-[rgba(8,10,12,0.98)] via-[rgba(8,10,12,0.72)] to-transparent md:inset-y-0 md:left-0 md:h-full md:w-[68%] md:bg-gradient-to-r md:from-[rgba(8,10,12,0.94)] md:via-[rgba(8,10,12,0.62)] md:to-transparent" />
      <div className="relative z-10 grid w-full max-w-7xl gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <p className="mb-6 font-mono text-[10px] tracking-[0.22em] text-[var(--muted)] md:text-[11px]">
            {home.hero.eyebrow}
          </p>
          <h1 className="font-display text-[clamp(2.9rem,8.4vw,7rem)] font-bold leading-[0.92] tracking-[-0.045em] text-[var(--frost)]">
            {home.hero.title.split('\n').map((line) => (
              <span className="block" key={line}>{line}</span>
            ))}
          </h1>
          <p className="mt-7 max-w-2xl font-display text-xl font-bold leading-[1.15] tracking-[-0.02em] text-[var(--frost)] md:text-3xl">
            {home.hero.support}
          </p>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-[var(--muted)] md:text-base">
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
              className="inline-flex items-center px-1 py-3 font-mono text-[11px] tracking-[0.16em] text-[var(--muted)] underline decoration-[var(--ice-line)] underline-offset-4 transition-colors hover:text-[var(--frost)]"
            >
              {home.hero.tertiary.label}
            </Link>
          </div>
          <button
            type="button"
            data-interactive="enter"
            onClick={goNext}
            className="mt-10 inline-flex items-center gap-3 font-mono text-[10px] tracking-[0.18em] text-[var(--muted)] transition-colors hover:text-[var(--frost)]"
          >
            <span className="h-px w-8 bg-[var(--ice-line)]" aria-hidden="true" />
            SCROLL TO EXPLORE
          </button>
        </div>
      </div>
    </section>
  )
}
