import { Link } from 'react-router-dom'
import { artifacts } from '../../data/artifacts'
import { home } from '../../content/home'
import { Reveal } from '../ui/Reveal'

export function Artifacts() {
  return (
    <section
      id="divisions"
      aria-label="TechStuff divisions"
      className="section relative px-5 py-20 sm:px-6 sm:py-24 md:px-12 md:py-28 lg:px-20"
    >
      <div className="section-scrim absolute inset-0" aria-hidden="true" />
      <div className="relative z-10 mx-auto max-w-7xl">
        <Reveal>
          <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <p className="mb-5 font-mono text-[10px] tracking-[0.22em] text-[var(--cryo)] md:text-[11px]">
                {home.divisions.eyebrow}
              </p>
              <h2 className="font-display text-[clamp(2.2rem,5vw,4.6rem)] font-bold leading-[0.95] tracking-[-0.045em] text-[var(--frost)]">
                {home.divisions.heading}
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-[var(--muted)] lg:col-span-4">
              {home.divisions.intro}
            </p>
          </div>
        </Reveal>

        <div className="mt-12 grid gap-5 md:grid-cols-3 md:gap-6">
          {artifacts.map((artifact, index) => (
            <Reveal key={artifact.id} delay={index * 90}>
              <article className="panel group flex h-full flex-col p-6 md:p-7">
                <div className="flex items-center justify-between gap-4">
                  <p className="font-mono text-[10px] tracking-[0.2em] text-[var(--cryo)]">{artifact.node}</p>
                  <span className="h-px w-8 bg-[var(--ice-line)] transition-colors group-hover:bg-[rgba(124,232,255,0.35)]" aria-hidden="true" />
                </div>
                <h3 className="mt-5 font-display text-2xl font-bold tracking-[-0.025em] text-[var(--frost)]">{artifact.name}</h3>
                <p className="mt-4 text-sm leading-relaxed text-[var(--muted)]">{artifact.description}</p>
                <ul className="mt-5 space-y-0 border-t border-[var(--ice-line)]">
                  {artifact.capabilities.slice(0, 4).map((capability) => (
                    <li key={capability.label} className="border-b border-[var(--ice-line)]">
                      {capability.to ? (
                        <Link
                          to={capability.to}
                          className="block py-2.5 text-sm leading-relaxed text-[var(--muted)] transition-colors hover:text-[var(--cryo)]"
                        >
                          {capability.label}
                        </Link>
                      ) : (
                        <span className="block py-2.5 text-sm leading-relaxed text-[var(--muted)]">{capability.label}</span>
                      )}
                    </li>
                  ))}
                </ul>
                <div className="mt-auto flex flex-wrap items-center gap-4 pt-6">
                  <Link
                    to={artifact.links[0].to}
                    data-interactive="enter"
                    className="inline-flex items-center gap-2 font-mono text-[10px] tracking-[0.14em] text-[var(--cryo)] transition-colors hover:text-[var(--frost)]"
                  >
                    <span>[ {artifact.links[0].label.toUpperCase()} ]</span>
                    <span aria-hidden="true" className="card-arrow transition-transform duration-200 group-hover:translate-x-1">→</span>
                  </Link>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
