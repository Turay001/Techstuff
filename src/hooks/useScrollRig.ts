import { useEffect } from 'react'
import gsap from 'gsap'
import ScrollTrigger from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { scrollState, useUI, type StageIndex } from '../data/store'

gsap.registerPlugin(ScrollTrigger)

let lenisInstance: Lenis | null = null
export function getLenis() {
  return lenisInstance
}

export function scrollToTarget(target: string | number) {
  const lenis = lenisInstance
  if (lenis) {
    lenis.scrollTo(target, { duration: 1.2 })
    return
  }
  if (typeof target === 'number') window.scrollTo({ top: target, behavior: 'smooth' })
  else document.querySelector(target)?.scrollIntoView({ behavior: 'smooth' })
}

function stageFromProgress(p: number): StageIndex {
  if (p < 0.2) return 0
  if (p < 0.35) return 1
  if (p < 0.65) return 2
  if (p < 0.85) return 3
  return 4
}

function updateStageByScroll() {
  const studio = document.getElementById('studio')
  if (studio) {
    const r = studio.getBoundingClientRect()
    if (r.top < window.innerHeight * 0.55) {
      useUI.getState().setActiveStage(5)
      return
    }
  }
  const stage = stageFromProgress(scrollState.progress)
  if (useUI.getState().activeStage !== stage) useUI.getState().setActiveStage(stage)
}

export function useScrollRig(enabled: boolean) {
  const setActiveStage = useUI((s) => s.setActiveStage)
  const reducedMotion = useUI((s) => s.reducedMotion)

  useEffect(() => {
    if (!enabled) return
    const lenis = new Lenis({
      smoothWheel: !reducedMotion,
      syncTouch: false,
    })
    lenisInstance = lenis

    lenis.on('scroll', ScrollTrigger.update)
    const ticker = (time: number) => {
      lenis.raf(time * 1000)
    }
    gsap.ticker.add(ticker)
    gsap.ticker.lagSmoothing(0)

    const st = ScrollTrigger.create({
      trigger: '#scroll-spacer',
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => {
        scrollState.progress = self.progress
        scrollState.targetProgress = self.progress
        updateStageByScroll()
      },
    })

    // refresh after layout settles
    const raf = requestAnimationFrame(() => ScrollTrigger.refresh())
    const onScroll = () => updateStageByScroll()
    window.addEventListener('scroll', onScroll, { passive: true })

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      st.kill()
      gsap.ticker.remove(ticker)
      lenis.destroy()
      if (lenisInstance === lenis) lenisInstance = null
    }
  }, [enabled, reducedMotion, setActiveStage])

  useEffect(() => {
    const lenis = lenisInstance
    if (!lenis) return
    if (useUI.getState().inspectedArtifact || useUI.getState().indexOpen) lenis.stop()
    else lenis.start()
  })

  useEffect(() => {
    const unsub = useUI.subscribe((s, prev) => {
      if (s.inspectedArtifact !== prev.inspectedArtifact || s.indexOpen !== prev.indexOpen) {
        const lenis = lenisInstance
        if (!lenis) return
        if (s.inspectedArtifact || s.indexOpen) lenis.stop()
        else lenis.start()
      }
    })
    return unsub
  }, [])
}
