import { useEffect, useState } from 'react'
import { useUI } from '../../data/store'

export function Preloader() {
  const loaded = useUI((s) => s.loaded)
  const progress = useUI((s) => s.loadProgress)
  const webglFailed = useUI((s) => s.webglFailed)
  const setLoaded = useUI((s) => s.setLoaded)
  const setLoadProgress = useUI((s) => s.setLoadProgress)
  const [visible, setVisible] = useState(true)
  const [status, setStatus] = useState('INITIALIZING SPATIAL SYSTEMS...')

  useEffect(() => {
    let mounted = true
    const mark = (p: number, msg: string) => {
      if (!mounted) return
      setLoadProgress(Math.max(useUI.getState().loadProgress, p))
      setStatus(msg)
    }
    mark(10, 'INITIALIZING SPATIAL SYSTEMS...')
    document.fonts.ready.then(() => mark(35, 'TYPOGRAPHY ONLINE...')).catch(() => mark(35, 'TYPOGRAPHY ONLINE...'))
    const t1 = setTimeout(() => mark(55, 'CALIBRATING SYSTEMS...'), 200)
    const t2 = setTimeout(() => {
      if (useUI.getState().webglFailed) { mark(100, 'WEBGL UNAVAILABLE — LOADING FALLBACK'); setLoaded(true); return }
      mark(75, 'RENDERING ENVIRONMENT...')
    }, 500)
    const timeout = setTimeout(() => {
      if (!useUI.getState().loaded) { mark(100, 'LOAD TIMEOUT — CONTINUING'); setLoaded(true) }
    }, 10000)
    return () => { mounted = false; clearTimeout(t1); clearTimeout(t2); clearTimeout(timeout) }
  }, [setLoadProgress, setLoaded])

  useEffect(() => {
    if (webglFailed) { setLoadProgress(100); setStatus('WEBGL UNAVAILABLE — LOADING FALLBACK'); setLoaded(true) }
  }, [webglFailed, setLoadProgress, setLoaded])

  useEffect(() => {
    if (loaded || progress >= 100) {
      setStatus('ENVIRONMENT READY')
      const t = setTimeout(() => setVisible(false), 800)
      return () => clearTimeout(t)
    }
  }, [loaded, progress])

  if (!visible) return null

  const shown = Math.min(100, progress)
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[var(--void)] text-[var(--frost)] transition-opacity duration-700" style={{ opacity: loaded ? 0 : 1 }} aria-hidden={loaded}>
      <div className="w-[min(560px,calc(100vw-3rem))]">
        <p className="font-mono text-[11px] tracking-[0.24em] text-[var(--muted)]">TECHSTUFF ENVIRONMENT</p>
        <p className="mt-3 font-mono text-[12px] tracking-[0.18em] text-[var(--frost)]">{status}</p>
        <div className="mt-8 h-px w-full bg-[var(--ice-line)]">
          <div className="h-px bg-[var(--cryo)] transition-[width] duration-200" style={{ width: `${shown}%` }} />
        </div>
        <div className="mt-4 flex justify-between font-mono text-[11px] tracking-[0.16em] text-[var(--muted)]">
          <span>SYSTEM</span>
          <span>{String(shown).padStart(2, '0')}%</span>
        </div>
      </div>
    </div>
  )
}
