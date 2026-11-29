import { useEffect, useRef } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { stages } from '../../data/content'
import { useUI } from '../../data/store'
import { scrollToTarget } from '../../hooks/useScrollRig'

const pageLinks = [
  { to: '/about', label: 'ABOUT' },
  { to: '/divisions', label: 'DIVISIONS' },
  { to: '/projects', label: 'PROJECTS' },
  { to: '/academy', label: 'ACADEMY' },
  { to: '/shop', label: 'SHOP' },
  { to: '/contact', label: 'CONTACT' },
]

export function IndexOverlay() {
  const open = useUI((s) => s.indexOpen)
  const active = useUI((s) => s.activeStage)
  const setOpen = useUI((s) => s.setIndexOpen)
  const panelRef = useRef<HTMLDivElement>(null)
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    if (!open) return
    const prev = document.activeElement as HTMLElement | null
    const panel = panelRef.current
    const focusables = () => Array.from(panel?.querySelectorAll<HTMLElement>('button,[href],[tabindex]:not([tabindex="-1"])') ?? [])
    focusables()[0]?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.preventDefault(); setOpen(false); return }
      if (e.key === 'Tab') {
        const f = focusables(); if (!f.length) return
        const first = f[0], last = f[f.length - 1]
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
      }
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault()
        const f = focusables()
        const i = f.indexOf(document.activeElement as HTMLElement)
        const next = e.key === 'ArrowDown' ? (i + 1) % f.length : (i - 1 + f.length) % f.length
        f[next]?.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => { document.removeEventListener('keydown', onKey); prev?.focus() }
  }, [open, setOpen])

  if (!open) return null

  const goStage = (idx: number) => {
    setOpen(false)
    const scroll = () => {
      const pct = [0, 0.2, 0.35, 0.65, 0.85][idx] ?? 0
      const spacer = document.getElementById('scroll-spacer')
      if (spacer) scrollToTarget(spacer.offsetTop + spacer.offsetHeight * pct)
      else scrollToTarget(`#${stages[idx].id}`)
    }
    if (location.pathname !== '/') {
      navigate('/')
      setTimeout(scroll, 150)
    } else {
      setTimeout(scroll, 0)
    }
  }

  const goPage = (to: string) => { setOpen(false); setTimeout(() => navigate(to), 0) }

  return (
    <div id="index-overlay" role="dialog" aria-modal="true" aria-label="Site index" className="fixed inset-0 z-[90] overflow-y-auto bg-[rgba(8,10,12,0.92)] backdrop-blur-md">
      <div ref={panelRef} className="mx-auto flex min-h-full max-w-7xl flex-col justify-center px-6 py-16 md:px-20">
        <div className="mb-10 flex items-center justify-between font-mono text-[11px] tracking-[0.2em] text-[var(--muted)]">
          <span>INDEX</span>
          <button type="button" data-interactive="enter" onClick={() => setOpen(false)} className="hover:text-[var(--frost)]">[CLOSE]</button>
        </div>
        <div className="grid gap-12 lg:grid-cols-12">
          <nav aria-label="Home stages" className="lg:col-span-7">
            <p className="mb-4 font-mono text-[10px] tracking-[0.18em] text-[var(--muted)]">EXPERIENCE</p>
            <ul className="space-y-1">
              {stages.map((s, i) => (
                <li key={s.id}>
                  <button type="button" data-interactive="enter" className={`flex w-full items-baseline gap-6 border-b border-[var(--ice-line)] py-4 text-left hover:text-[var(--cryo)] ${i === active ? 'text-[var(--cryo)]' : 'text-[var(--frost)]'}`} onClick={() => goStage(i)}>
                    <span className="font-mono text-[12px] tracking-[0.18em] text-[var(--muted)]">{s.index}</span>
                    <span className="font-display text-[clamp(1.8rem,4vw,3.5rem)] font-bold tracking-[-0.03em]">{s.label}</span>
                  </button>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-label="Organization pages" className="lg:col-span-5">
            <p className="mb-4 font-mono text-[10px] tracking-[0.18em] text-[var(--muted)]">ORGANIZATION</p>
            <ul className="space-y-2">
              {pageLinks.map((p) => (
                <li key={p.to}>
                  <button type="button" data-interactive="enter" onClick={() => goPage(p.to)} className="block w-full border-b border-[var(--ice-line)] py-3 text-left font-mono text-[12px] tracking-[0.14em] text-[var(--frost)] hover:text-[var(--cryo)]">
                    {p.label}
                  </button>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
    </div>
  )
}
