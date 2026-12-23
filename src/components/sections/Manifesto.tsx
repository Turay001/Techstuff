import { Link } from 'react-router-dom'
import { home } from '../../content/home'
import { Reveal } from '../ui/Reveal'

export function Manifesto() {
  return (
    <section
      id="identity"
      aria-label="Technology with purpose"
      className="section relative flex min-h-0 items-center px-5 py-20 sm:px-6 sm:py-24 md:px-12 md:py-28 lg:px-20"
    >
      <div className="section-scrim absolute inset-0" aria-hidden="true" />
      <div className="relative z-10 grid w-full max-w-7xl lg:grid-cols-12">
        <Reveal className="lg:col-span-7 lg:col-start-6">
          <p className="mb-5 font-mono text-[10px] tracking-[0.22em] text-[var(--cryo)] md:text-[11px]">
            {home.purpose.eyebrow}
          </p>
          <h2 className="max-w-3xl font-display text-[clamp(2.4rem,5.6vw,5.3rem)] font-bold leading-[0.96] tracking-[-0.045em] text-[var(--frost)]">
            {home.purpose.heading}
          </h2>
          <div className="mt-8 max-w-xl space-y-4 text-sm leading-relaxed text-[var(--muted)] md:text-base">
            {home.purpose.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
          <ul className="mt-10 grid gap-0 border-y border-[var(--ice-line)] sm:grid-cols-3">
            {home.purpose.points.map((point) => (
              <li
                key={point}
                className="border-b border-[var(--ice-line)] py-4 pr-4 text-sm leading-relaxed text-[var(--muted)] last:border-b-0 sm:border-b-0 sm:border-r sm:px-4 sm:py-4 sm:first:pl-0 sm:last:border-r-0"
              >
                {point}
              </li>
            ))}
          </ul>
          <div className="mt-10">
            <Link to={home.purpose.cta.to} data-interactive="enter" className="btn-secondary">
              [ {home.purpose.cta.label} ]
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
