import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { artifacts } from '../../data/artifacts'
import { useUI } from '../../data/store'

export function ArtifactDrawer() {
  const id = useUI((s) => s.inspectedArtifact)
  const setId = useUI((s) => s.setInspectedArtifact)
  const ref = useRef<HTMLDivElement>(null)
  const artifact = artifacts.find((a) => a.id === id)

  useEffect(() => {
    if (!artifact) return
    const prev = document.activeElement as HTMLElement | null
    const panel = ref.current
    const focusables = () => Array.from(panel?.querySelectorAll<HTMLElement>('button,[href],[tabindex]:not([tabindex="-1"])') ?? [])
    focusables()[0]?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.preventDefault(); setId(null) }
      if (e.key === 'Tab') {
        const f = focusables(); if (!f.length) return
        const first = f[0], last = f[f.length - 1]
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
      }
    }
    document.addEventListener('keydown', onKey)
    return () => { document.removeEventListener('keydown', onKey); prev?.focus() }
  }, [artifact, setId])

  if (!artifact) return null

  return (
    <div className="fixed inset-0 z-[80]" role="dialog" aria-modal="true" aria-label={`${artifact.name} details`}>
      <div className="absolute inset-0 bg-[rgba(8,10,12,0.52)]" onClick={() => setId(null)} />
      <aside
        ref={ref}
        className="frost-panel absolute inset-y-0 right-0 w-full overflow-y-auto p-6 md:top-6 md:right-6 md:bottom-6 md:w-[min(440px,calc(100vw-3rem))] md:p-8"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="font-mono text-[11px] tracking-[0.2em] text-[var(--cryo)]">{artifact.node}</p>
            <h2 className="mt-3 font-display text-4xl font-bold tracking-[-0.03em] text-[var(--frost)]">{artifact.name}</h2>
          </div>
          <button type="button" data-interactive="enter" className="font-mono text-[11px] tracking-[0.14em] text-[var(--muted)] hover:text-[var(--frost)]" onClick={() => setId(null)}>
            [ ESC / RETURN TO ORBIT ]
          </button>
        </div>
        <p className="mt-8 text-base leading-relaxed text-[var(--muted)]">{artifact.description}</p>
        <div className="mt-10">
          <p className="font-mono text-[11px] tracking-[0.18em] text-[var(--frost)]">CAPABILITIES</p>
          <ul className="mt-4 space-y-0 border-t border-[rgba(232,238,242,0.16)]">
            {artifact.capabilities.map((c) => (
              <li key={c.label} className="border-b border-[rgba(232,238,242,0.16)]">
                {c.to ? (
                  <Link
                    to={c.to}
                    onClick={() => setId(null)}
                    className="group flex items-center justify-between gap-4 py-3 text-sm text-[var(--frost)] transition-colors hover:text-[var(--cryo)]"
                  >
                    <span className="leading-relaxed">{c.label}</span>
                    <span className="shrink-0 font-mono text-[10px] tracking-[0.12em] text-[var(--muted)] transition-colors group-hover:text-[var(--cryo)]" aria-hidden="true">[ OPEN ]</span>
                  </Link>
                ) : (
                  <span className="block py-3 text-sm leading-relaxed text-[var(--frost)]">{c.label}</span>
                )}
              </li>
            ))}
          </ul>
        </div>
        <div className="mt-10">
          <p className="font-mono text-[11px] tracking-[0.18em] text-[var(--frost)]">DIVISIONS</p>
          <div className="mt-4 flex flex-col gap-2">
            {artifact.links.map((l) => (
              <Link key={l.to} to={l.to} onClick={() => setId(null)} className="font-mono text-[11px] tracking-[0.12em] text-[var(--cryo)] hover:text-[var(--frost)]">
                [ {l.label} ]
              </Link>
            ))}
          </div>
        </div>
        <p className="mt-10 font-mono text-[10px] tracking-[0.14em] text-[var(--muted)]">DRAG TO ROTATE OBJECT // ESC TO EXIT</p>
      </aside>
    </div>
  )
}
