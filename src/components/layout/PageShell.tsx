import { useEffect, type ReactNode } from 'react'

export function PageShell({ eyebrow, title, intro, children }: { eyebrow: string; title: string; intro?: string; children: ReactNode }) {
  useEffect(() => {
    document.title = `${title} — TECHSTUFF`
    const desc = document.querySelector('meta[name="description"]')
    if (desc && intro) desc.setAttribute('content', intro)
  }, [title, intro])
  return (
    <div className="relative px-6 py-16 md:px-12 md:py-24">
      <div className="absolute inset-x-0 top-0 h-64 bg-gradient-to-b from-[rgba(124,232,255,0.04)] to-transparent" aria-hidden="true" />
      <div className="relative mx-auto max-w-7xl">
        <div className="flex items-center gap-4">
          <span className="h-px w-10 bg-[rgba(124,232,255,0.5)]" aria-hidden="true" />
          <p className="font-mono text-[11px] tracking-[0.22em] text-[var(--cryo)]">{eyebrow}</p>
        </div>
        <h1 className="mt-6 max-w-4xl font-display text-[clamp(2.5rem,6vw,5.5rem)] font-bold leading-[0.95] tracking-[-0.04em] text-[var(--frost)]">{title}</h1>
        {intro && <p className="mt-8 max-w-2xl text-base leading-relaxed text-[var(--muted)] md:text-lg">{intro}</p>}
        <div className="mt-14 md:mt-16">{children}</div>
      </div>
    </div>
  )
}
