import { Link } from 'react-router-dom'
import { home } from '../../content/home'

export function Manifesto() {
  return (
    <section
      id="identity"
      aria-label="Technology with purpose"
      className="section relative flex min-h-[100svh] items-center px-6 py-28 md:px-12 lg:px-20"
    >
      <div className="absolute inset-x-0 bottom-0 h-[68%] bg-gradient-to-t from-[rgba(8,10,12,0.97)] via-[rgba(8,10,12,0.7)] to-transparent md:inset-y-0 md:right-0 md:h-full md:w-[66%] md:bg-gradient-to-l md:from-[rgba(8,10,12,0.94)] md:via-[rgba(8,10,12,0.62)] md:to-transparent" />
      <div className="relative z-10 grid w-full max-w-7xl lg:grid-cols-12">
        <div className="lg:col-span-7 lg:col-start-6">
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
          <ul className="mt-8 grid gap-0 border-y border-[rgba(232,238,242,0.16)] sm:grid-cols-3">
            {home.purpose.points.map((point) => (
              <li key={point} className="border-b border-[rgba(232,238,242,0.16)] py-3 pr-4 text-sm leading-relaxed text-[var(--muted)] sm:border-b-0 sm:border-r sm:px-4 sm:first:pl-0 sm:last:border-r-0">
                {point}
              </li>
            ))}
          </ul>
          <div className="mt-9">
            <Link to={home.purpose.cta.to} data-interactive="enter" className="btn-secondary">
              [ {home.purpose.cta.label} ]
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
