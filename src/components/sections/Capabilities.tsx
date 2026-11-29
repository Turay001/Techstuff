import { capabilities } from '../../data/capabilities'

export function Capabilities() {
  return (
    <section
      id="directory"
      aria-label="Directory"
      className="section relative px-6 py-24 md:px-12 lg:px-20"
      style={{ minHeight: '120svh' }}
    >
      <div className="absolute inset-0 bg-gradient-to-b from-[rgba(8,10,12,0.55)] via-[rgba(8,10,12,0.15)] to-[rgba(8,10,12,0.55)]" />
      <div className="relative z-10 mx-auto max-w-7xl">
        <div className="max-w-3xl">
          <p className="mb-5 font-mono text-[11px] tracking-[0.22em] text-[var(--cryo)]">03 // DIRECTORY</p>
          <h2 className="font-display text-[clamp(2.2rem,5vw,4.8rem)] font-bold leading-[0.95] tracking-[-0.04em] text-[var(--frost)]">
            ORGANIZATION DIRECTORY
          </h2>
        </div>
        <div className="mt-14 grid gap-0 border-t border-[var(--ice-line)] md:grid-cols-3">
          {capabilities.map((col) => (
            <div key={col.title} className="border-b border-[var(--ice-line)] py-8 md:border-b-0 md:border-r md:px-8 md:py-10 md:first:pl-0 md:last:border-r-0">
              <p className="font-mono text-[11px] tracking-[0.2em] text-[var(--muted)]">{col.index}</p>
              <h3 className="mt-3 font-display text-3xl font-bold tracking-[-0.02em] text-[var(--frost)]">{col.title}</h3>
              <ul className="mt-8 space-y-0">
                {col.items.map((item) => (
                  <li key={item.label} className="group border-t border-[var(--ice-line)] py-4 transition-colors hover:border-[rgba(124,232,255,0.2)]">
                    <div className="font-mono text-[12px] tracking-[0.06em] text-[var(--frost)] transition-colors group-hover:text-[var(--cryo)]">{item.label}</div>
                    <div className="mt-1.5 text-sm leading-relaxed text-[var(--muted)]">{item.detail}</div>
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
