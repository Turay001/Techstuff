import { content } from '../../data/content'

export function Manifesto() {
  return (
    <section
      id="manifesto"
      aria-label="Manifesto"
      className="section flex min-h-[90svh] items-center px-6 py-24 md:px-12 lg:px-20"
      style={{ height: '90svh' }}
    >
      <div className="mx-auto max-w-6xl">
        <p className="mb-5 font-mono text-[11px] tracking-[0.22em] text-[var(--cryo)]">01 // MANIFESTO</p>
        <h2
          className="font-display text-[clamp(2.5rem,7vw,7rem)] font-bold leading-[0.95] tracking-[-0.04em] text-[var(--frost)]"
          aria-label={content.manifesto.headline}
        >
          {content.manifesto.headline}
        </h2>
        <p className="mt-10 max-w-2xl text-[clamp(1rem,1.8vw,1.35rem)] leading-relaxed text-[var(--muted)]">
          {content.manifesto.support}
        </p>
      </div>
    </section>
  )
}
