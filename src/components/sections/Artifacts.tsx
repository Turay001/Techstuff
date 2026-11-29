import { artifacts } from '../../data/artifacts'
import { useUI } from '../../data/store'

export function Artifacts() {
  const setInspected = useUI((s) => s.setInspectedArtifact)
  return (
    <section
      id="artifacts"
      aria-label="Artifacts"
      className="section px-6 py-24 md:px-12 lg:px-20"
      style={{ minHeight: '180svh', paddingTop: '20svh' }}
    >
      <div className="mx-auto max-w-7xl">
        <p className="mb-5 font-mono text-[11px] tracking-[0.22em] text-[var(--cryo)]">02 // ARTIFACTS</p>
        <h2 className="font-display text-[clamp(2.2rem,5vw,5rem)] font-bold leading-[0.95] tracking-[-0.04em] text-[var(--frost)]">
          CORE SYSTEMS
        </h2>
        <p className="mt-6 max-w-2xl text-base leading-relaxed text-[var(--muted)]">
          Three domains of capability, engineered as practical tools for real operations.
        </p>
        <div className="mt-16 grid gap-6 md:grid-cols-3">
          {artifacts.map((a) => (
            <article key={a.id} className="frost-panel p-6 md:p-7">
              <p className="font-mono text-[11px] tracking-[0.2em] text-[var(--cryo)]">{a.node}</p>
              <h3 className="mt-4 font-display text-2xl font-bold tracking-[-0.02em] text-[var(--frost)]">{a.name}</h3>
              <p className="mt-4 text-sm leading-relaxed text-[var(--muted)]">{a.description}</p>
              <button
                type="button"
                data-interactive="inspect"
                className="mt-8 border border-[var(--ice-line)] px-4 py-3 font-mono text-[11px] tracking-[0.16em] text-[var(--frost)] transition hover:border-[var(--cryo)] hover:text-[var(--cryo)]"
                onClick={() => setInspected(a.id)}
                aria-haspopup="dialog"
              >
                [ INSPECT ]
              </button>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
