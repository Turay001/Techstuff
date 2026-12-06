import { useEffect, useRef } from 'react'
import { cursorState } from '../../data/store'

export function CustomCursor() {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    if (!fine) return
    const el = ref.current
    if (!el) return
    document.documentElement.style.cursor = 'none'
    let x = window.innerWidth / 2, y = window.innerHeight / 2
    let tx = x, ty = y
    let raf = 0
    const onMove = (e: PointerEvent) => { tx = e.clientX; ty = e.clientY; el.style.opacity = '1' }
    const onLeave = () => { el.style.opacity = '0' }
    const onOver = (e: Event) => {
      const t = e.target as HTMLElement | null
      const interactive = t?.closest('[data-interactive],a,button')
      const kind = interactive?.getAttribute('data-interactive')
      const label = el.querySelector('[data-label]') as HTMLElement
      if (kind === 'inspect') label.textContent = 'INSPECT'
      else if (kind === 'drag') label.textContent = 'DRAG'
      else if (kind === 'enter' || interactive) label.textContent = 'ENTER'
      else label.textContent = ''
      el.dataset.mode = label.textContent ? 'active' : 'default'
    }
    const loop = () => {
      x += (tx - x) * 0.18
      y += (ty - y) * 0.18
      el.style.transform = `translate3d(${x}px,${y}px,0)`
      const label = el.querySelector('[data-label]') as HTMLElement
      if (cursorState.label && !label.textContent) { label.textContent = cursorState.label; el.dataset.mode = 'active' }
      if (!cursorState.label && (label.textContent === 'INSPECT' || label.textContent === 'DRAG') && !document.querySelector('[data-interactive]:hover,a:hover,button:hover')) { label.textContent = ''; el.dataset.mode = 'default' }
      raf = requestAnimationFrame(loop)
    }
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerover', onOver)
    document.addEventListener('mouseleave', onLeave)
    raf = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerover', onOver)
      document.removeEventListener('mouseleave', onLeave)
      document.documentElement.style.cursor = ''
    }
  }, [])

  return (
    <div ref={ref} className="pointer-events-none fixed left-0 top-0 z-[120] hidden md:block" style={{ opacity: 0 }}>
      <div className="-translate-x-1/2 -translate-y-1/2 border border-[rgba(232,238,242,0.7)] w-7 h-7 flex items-center justify-center">
        <div className="w-px h-3 bg-[rgba(232,238,242,0.7)] absolute" />
        <div className="h-px w-3 bg-[rgba(232,238,242,0.7)] absolute" />
      </div>
      <div data-label className="absolute left-5 top-[-6px] font-mono text-[9px] tracking-[0.16em] text-[var(--cryo)] whitespace-nowrap" />
    </div>
  )
}
