import { useEffect, useState } from 'react'
import { company } from '../../content/company'
import { stages } from '../../content/navigation'
import { scrollState, useUI } from '../../data/store'
import { useAudio } from '../../hooks/useAudio'
import { scrollToTarget } from '../../hooks/useScrollRig'
import { ThemeToggle } from '../ui/ThemeToggle'

export function NavigationHUD() {
  const activeStage = useUI((s) => s.activeStage)
  const indexOpen = useUI((s) => s.indexOpen)
  const inspected = useUI((s) => s.inspectedArtifact)
  const setIndexOpen = useUI((s) => s.setIndexOpen)
  const { enabled, setAudioEnabled } = useAudio()
  const [depth, setDepth] = useState(0)

  useEffect(() => {
    let raf = 0
    const tick = () => {
      setDepth(Math.round(scrollState.progress * 100))
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [])

  const go = (idx: number) => {
    const pct = [0, 0.2, 0.38, 0.65, 0.88][idx] ?? 0
    const spacer = document.getElementById('scroll-spacer')
    if (spacer) scrollToTarget(spacer.offsetTop + spacer.offsetHeight * pct)
    else scrollToTarget(`#${stages[idx].id}`)
  }

  const hideTelemetry = !!inspected

  return (
    <header className="hud" aria-label="Site controls">
      <div className="hud-pad flex h-full flex-col justify-between">
        <div className="flex items-start justify-between gap-4">
          <div className="text-[10px] md:text-[11px]">
            <div className="text-[var(--frost)]">{company.wordmark}® // OFFICIAL SITE</div>
            <div className={`mt-1 flex items-center gap-2 text-[10px] text-[var(--muted)] ${hideTelemetry ? 'hidden' : 'hidden md:flex'}`}>
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-[var(--cryo)]" /> FREETOWN, SIERRA LEONE
            </div>
          </div>
          <div className="flex items-center gap-4 text-[10px] md:text-[11px]">
            <ThemeToggle className="hover:text-[var(--frost)]" />
            <button type="button" data-interactive="enter" aria-pressed={enabled} className={`hover:text-[var(--frost)] ${hideTelemetry ? 'hidden' : 'hidden md:inline-flex'}`} onClick={() => setAudioEnabled(!enabled)}>
              [SOUND: {enabled ? 'ON' : 'OFF'}]
            </button>
            <button type="button" data-interactive="enter" aria-expanded={indexOpen} aria-controls="index-overlay" className="hover:text-[var(--frost)]" onClick={() => setIndexOpen(!indexOpen)}>
              [INDEX]
            </button>
          </div>
        </div>

        <div className="flex items-end justify-between gap-4">
          <div className={`text-[10px] text-[var(--muted)] md:text-[11px] ${hideTelemetry ? 'hidden' : 'hidden md:block'}`}>
            {stages[activeStage].index} / {stages[activeStage].label} — {String(depth).padStart(2, '0')}%
          </div>
          <div className={hideTelemetry ? 'hidden' : 'flex items-center gap-2 md:gap-3'}>
            {stages.map((stage, i) => (
              <button
                key={stage.id}
                type="button"
                data-interactive="enter"
                aria-label={`Go to ${stage.index} ${stage.label}`}
                className="group flex flex-col items-center gap-1"
                onClick={() => go(i)}
              >
                <span className={`block h-2 w-2 border ${i === activeStage ? 'border-[var(--cryo)] bg-[var(--cryo)]' : 'border-[var(--muted)]'}`} />
                <span className="hidden text-[9px] md:block">{stage.index}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </header>
  )
}
