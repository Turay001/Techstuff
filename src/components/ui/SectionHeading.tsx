import type { ReactNode } from 'react'

export function SectionHeading({
  id,
  eyebrow,
  heading,
  intro,
  align = 'left',
}: {
  id?: string
  eyebrow?: string
  heading: string
  intro?: string
  align?: 'left' | 'center'
}) {
  return (
    <div className={align === 'center' ? 'mx-auto max-w-3xl text-center' : 'max-w-3xl'}>
      {eyebrow && (
        <div className={`flex items-center gap-3 ${align === 'center' ? 'justify-center' : ''}`}>
          <span className="h-px w-8 bg-[rgba(124,232,255,0.45)]" aria-hidden="true" />
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--cryo)]">{eyebrow}</p>
        </div>
      )}
      <h2 id={id} className="mt-4 font-display text-[clamp(1.8rem,3.4vw,2.9rem)] font-bold leading-[1.02] tracking-[-0.035em] text-[var(--frost)]">
        {heading}
      </h2>
      {intro && <p className="mt-4 text-sm leading-relaxed text-[var(--muted)] md:text-base">{intro}</p>}
    </div>
  )
}

export function DetailRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="border-t border-[var(--ice-line)] py-3.5">
      <dt className="font-mono text-[9px] uppercase tracking-[0.16em] text-[var(--muted)]">{label}</dt>
      <dd className="mt-1.5 text-sm leading-relaxed text-[var(--frost)]">{children}</dd>
    </div>
  )
}
