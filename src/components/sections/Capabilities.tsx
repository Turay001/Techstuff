import { capabilities } from '../../data/capabilities'

export function Capabilities() {
  return (
    <section
      id="capabilities"
      aria-label="Capabilities"
      className="section px-6 py-24 md:px-12 lg:px-20"
      style={{ minHeight: '120svh' }}
    >
      <div className="mx-auto max-w-7xl">
        <p className="mb-5 font-mono text-[11px] tracking-[0.22em] text-[var(--cryo)]">03 // CAPABILITIES</p>
        <h2 className="font-display text-[clamp(2.2rem,5vw,5rem)] font-bold leading-[0.95] tracking-[-0.04em] text-[var(--frost)]">
          ENGINEERED CAPABILITY
        </h2>
        <div className="mt-16 grid gap-0 border-t border-[var(--ice-line)] md:grid-cols-3">
          {capabilities.map((col) => (
            <div key={col.title} className="border-b border-[var(--ice-line)] py-8 md:border-b-0 md:border-r md:px-8 md:last:border-r-0 md:first:pl-0">
              <p className="font-mono text-[11px] tracking-[0.2em] text-[var(--muted)]">{col.index}</p>
              <h3 className="mt-3 font-display text-3xl font-bold tracking-[-0.02em] text-[var(--frost)]">{col.title}</h3>
              <ul className="mt-8 space-y-0">
                {col.items.map((item) => (
                  <li key={item} className="border-t border-[var(--ice-line)] py-4 font-mono text-[12px] tracking-[0.06em] text-[var(--muted)] transition hover:text-[var(--frost)]">
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
