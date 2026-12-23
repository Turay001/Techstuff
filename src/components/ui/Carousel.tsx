import { Children, useCallback, useEffect, useId, useRef, useState, type ReactNode } from 'react'

type Props = {
  children: ReactNode
  ariaLabel: string
  className?: string
  /** Visible slides per breakpoint (min-width px -> count). Defaults to 1 / 2 / 3. */
  breakpoints?: Array<{ minWidth: number; slides: number }>
}

const DEFAULT_BREAKPOINTS = [
  { minWidth: 0, slides: 1.08 },
  { minWidth: 640, slides: 1.6 },
  { minWidth: 768, slides: 2.1 },
  { minWidth: 1024, slides: 3 },
]

function slidesForWidth(width: number, bps: Array<{ minWidth: number; slides: number }>) {
  let v = bps[0]?.slides ?? 1
  for (const bp of bps) if (width >= bp.minWidth) v = bp.slides
  return v
}

export function Carousel({ children, ariaLabel, className = '', breakpoints = DEFAULT_BREAKPOINTS }: Props) {
  const items = Children.toArray(children)
  const trackRef = useRef<HTMLDivElement | null>(null)
  const [active, setActive] = useState(0)
  const [slidesPerView, setSlidesPerView] = useState(1)
  const [canPrev, setCanPrev] = useState(false)
  const [canNext, setCanNext] = useState(false)
  const [paused, setPaused] = useState(false)
  const [reducedMotion, setReducedMotion] = useState(false)
  const id = useId()

  const count = items.length

  const updateMetrics = useCallback(() => {
    const el = trackRef.current
    if (!el) return
    const maxScroll = el.scrollWidth - el.clientWidth
    const left = el.scrollLeft
    setCanPrev(left > 8)
    setCanNext(left < maxScroll - 8)

    // Determine active slide by the one closest to the track's left edge.
    const trackRect = el.getBoundingClientRect()
    const leftEdge = trackRect.left + 1
    const slideEls = Array.from(el.querySelectorAll<HTMLElement>('[data-carousel-slide]'))
    let best = 0
    let bestDist = Infinity
    slideEls.forEach((slide, i) => {
      const r = slide.getBoundingClientRect()
      const d = Math.abs(r.left - leftEdge)
      if (d < bestDist) { bestDist = d; best = i }
    })
    setActive(best)
  }, [])

  useEffect(() => {
    const calc = () => setSlidesPerView(slidesForWidth(window.innerWidth, breakpoints))
    calc()
    window.addEventListener('resize', calc)
    return () => window.removeEventListener('resize', calc)
  }, [breakpoints])

  useEffect(() => {
    const m = window.matchMedia('(prefers-reduced-motion: reduce)')
    const apply = () => setReducedMotion(m.matches)
    apply()
    m.addEventListener('change', apply)
    return () => m.removeEventListener('change', apply)
  }, [])

  useEffect(() => {
    const el = trackRef.current
    if (!el) return
    updateMetrics()
    const onScroll = () => updateMetrics()
    el.addEventListener('scroll', onScroll, { passive: true })
    const ro = new ResizeObserver(() => updateMetrics())
    ro.observe(el)
    Array.from(el.children).forEach((c) => ro.observe(c))
    return () => {
      el.removeEventListener('scroll', onScroll)
      ro.disconnect()
    }
  }, [updateMetrics, count, slidesPerView])

  const scrollToIndex = useCallback((index: number) => {
    const el = trackRef.current
    if (!el) return
    const clamped = Math.max(0, Math.min(count - 1, index))
    const slide = el.querySelectorAll<HTMLElement>('[data-carousel-slide]')[clamped]
    if (!slide) return
    const style = window.getComputedStyle(el)
    const padLeft = parseFloat(style.paddingLeft) || 0
    const left = slide.offsetLeft - padLeft
    el.scrollTo({ left: Math.max(0, left), behavior: reducedMotion ? 'auto' : 'smooth' })
  }, [count, reducedMotion])

  const goPrev = () => scrollToIndex(active - 1)
  const goNext = () => scrollToIndex(active + 1)

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); goPrev() }
    if (e.key === 'ArrowRight') { e.preventDefault(); goNext() }
    if (e.key === 'Home') { e.preventDefault(); scrollToIndex(0) }
    if (e.key === 'End') { e.preventDefault(); scrollToIndex(count - 1) }
  }

  const progress = count <= 1 ? 100 : ((active + 1) / count) * 100
  const showControls = count > Math.floor(slidesPerView + 0.01)

  return (
    <div
      className={`carousel ${className}`.trim()}
      aria-roledescription="carousel"
      aria-label={ariaLabel}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setPaused(false) }}
      onTouchStart={() => setPaused(true)}
    >
      <div className="carousel-top">
        <p className="carousel-status" aria-live="polite">
          <span className="font-mono text-[10px] tracking-[0.16em] text-[var(--muted)]">
            {String(active + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
          </span>
        </p>
        {showControls && (
          <div className="carousel-controls">
            <button
              type="button"
              className="carousel-btn"
              aria-label="Previous slide"
              aria-controls={`${id}-track`}
              onClick={goPrev}
              disabled={!canPrev}
            >
              <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M15 18 9 12l6-6" /></svg>
            </button>
            <button
              type="button"
              className="carousel-btn"
              aria-label="Next slide"
              aria-controls={`${id}-track`}
              onClick={goNext}
              disabled={!canNext}
            >
              <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="m9 6 6 6-6 6" /></svg>
            </button>
          </div>
        )}
      </div>

      <div
        id={`${id}-track`}
        ref={trackRef}
        className="carousel-track"
        tabIndex={0}
        role="region"
        aria-roledescription="slide container"
        aria-label={`${ariaLabel} slides`}
        onKeyDown={onKeyDown}
        style={{ ['--carousel-spv' as string]: String(slidesPerView) }}
        data-paused={paused ? 'true' : 'false'}
      >
        {items.map((child, index) => (
          <div
            key={index}
            className={`carousel-slide ${index === active ? 'is-active' : ''}`.trim()}
            data-carousel-slide
            role="group"
            aria-roledescription="slide"
            aria-label={`${index + 1} of ${count}`}
          >
            {child}
          </div>
        ))}
      </div>

      {showControls && (
        <div className="carousel-progress" aria-hidden="true">
          <span className="carousel-progress-bar" style={{ width: `${progress}%` }} />
        </div>
      )}
    </div>
  )
}
