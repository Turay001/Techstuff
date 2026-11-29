import { Link } from 'react-router-dom'
import { content } from '../../data/content'

export function Manifesto() {
  return (
    <section
      id="identity"
      aria-label="Identity"
      className="section relative flex min-h-[90svh] items-center px-6 py-24 md:px-12 lg:px-20"
      style={{ height: '90svh' }}
    >
      <div className="absolute inset-x-0 bottom-0 h-[60%] bg-gradient-to-t from-[rgba(8,10,12,0.9)] via-[rgba(8,10,12,0.42)] to-transparent md:inset-y-0 md:right-0 md:h-full md:w-[58%] md:bg-gradient-to-l md:from-[rgba(8,10,12,0.82)] md:via-[rgba(8,10,12,0.35)]" />
      <div className="relative z-10 grid w-full max-w-7xl lg:grid-cols-12">
        <div className="lg:col-span-6 lg:col-start-7">
          <p className="mb-5 font-mono text-[11px] tracking-[0.22em] text-[var(--cryo)]">01 // IDENTITY</p>
          <h2 className="max-w-3xl font-display text-[clamp(2.5rem,6vw,5.8rem)] font-bold leading-[0.95] tracking-[-0.04em] text-[var(--frost)]">
            {content.manifesto.headline}
          </h2>
          <p className="mt-8 max-w-xl text-base leading-relaxed text-[var(--muted)] md:text-lg">
            {content.manifesto.support}
          </p>
          <ul className="mt-8 max-w-xl space-y-3">
            {content.manifesto.proofPoints.map((p) => (
              <li key={p} className="border-l border-[rgba(124,232,255,0.3)] pl-4 font-mono text-[11px] leading-relaxed tracking-[0.06em] text-[var(--muted)]">
                {p}
              </li>
            ))}
          </ul>
          <div className="mt-10">
            <Link to="/about" data-interactive="enter" className="btn-secondary">
              [ ABOUT TECHSTUFF ]
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
