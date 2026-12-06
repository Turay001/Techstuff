import { Link } from 'react-router-dom'
import { artifacts } from '../../data/artifacts'
import { home } from '../../content/home'
import { useUI } from '../../data/store'

export function Artifacts() {
  const setInspected = useUI((s) => s.setInspectedArtifact)

  return (
    <section
      id="divisions"
      aria-label="TechStuff divisions"
      className="section relative px-6 py-28 md:px-12 lg:px-20"
    >
      <div className="absolute inset-0 bg-gradient-to-b from-[rgba(8,10,12,0.72)] via-[rgba(8,10,12,0.52)] to-[rgba(8,10,12,0.72)]" />
      <div className="relative z-10 mx-auto max-w-7xl">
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

        <div className="mt-12 grid gap-5 md:grid-cols-3 md:gap-6">
          {artifacts.map((artifact) => (
            <article key={artifact.id} className="panel group flex flex-col p-6 md:p-7">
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
                  className="font-mono text-[10px] tracking-[0.14em] text-[var(--cryo)] transition-colors hover:text-[var(--frost)]"
                >
                  [ {artifact.links[0].label.toUpperCase()} ]
                </Link>
                <button
                  type="button"
                  data-interactive="inspect"
                  className="font-mono text-[10px] tracking-[0.14em] text-[var(--muted)] transition-colors hover:text-[var(--frost)]"
                  onClick={() => setInspected(artifact.id)}
                  aria-haspopup="dialog"
                >
                  INSPECT
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
