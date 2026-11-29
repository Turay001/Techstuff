import { artifacts } from '../../data/artifacts'
import { useUI } from '../../data/store'

export function Artifacts() {
  const setInspected = useUI((s) => s.setInspectedArtifact)
  return (
    <section
      id="divisions"
      aria-label="Divisions"
      className="section relative px-6 py-24 md:px-12 lg:px-20"
      style={{ minHeight: '180svh', paddingTop: '18svh' }}
    >
      <div className="absolute inset-0 bg-gradient-to-b from-[rgba(8,10,12,0.25)] via-transparent to-[rgba(8,10,12,0.25)]" />
      <div className="relative z-10 mx-auto max-w-7xl">
        <div className="grid lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="mb-5 font-mono text-[11px] tracking-[0.22em] text-[var(--cryo)]">02 // DIVISIONS</p>
            <h2 className="font-display text-[clamp(2.2rem,5vw,4.8rem)] font-bold leading-[0.95] tracking-[-0.04em] text-[var(--frost)]">
              HOW WE DELIVER
            </h2>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-[var(--muted)]">
              Three areas of work. Inspect each for the divisions inside.
            </p>
          </div>
        </div>
        <div className="mt-14 grid gap-5 md:grid-cols-3 md:gap-6">
          {artifacts.map((a) => (
            <article key={a.id} className="panel group flex flex-col p-6 md:p-7">
              <div className="flex items-center justify-between gap-4">
                <p className="font-mono text-[11px] tracking-[0.2em] text-[var(--cryo)]">{a.node}</p>
                <span className="h-px w-8 bg-[var(--ice-line)] transition-colors group-hover:bg-[rgba(124,232,255,0.35)]" aria-hidden="true" />
              </div>
              <h3 className="mt-5 font-display text-2xl font-bold tracking-[-0.02em] text-[var(--frost)]">{a.name}</h3>
              <p className="mt-4 flex-1 text-sm leading-relaxed text-[var(--muted)]">{a.description}</p>
              <button
                type="button"
                data-interactive="inspect"
                className="mt-8 inline-flex items-center justify-center border border-[var(--ice-line)] px-4 py-3 font-mono text-[11px] tracking-[0.16em] text-[var(--frost)] transition hover:border-[var(--cryo)] hover:text-[var(--cryo)]"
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
