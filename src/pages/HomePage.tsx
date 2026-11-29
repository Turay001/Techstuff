import { Suspense, lazy, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { content } from '../data/content'
import { useUI } from '../data/store'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { useQualityTier } from '../hooks/useQualityTier'
import { useScrollRig } from '../hooks/useScrollRig'
import { Preloader } from '../components/hud/Preloader'
import { NavigationHUD } from '../components/hud/NavigationHUD'
import { IndexOverlay } from '../components/hud/IndexOverlay'
import { ArtifactDrawer } from '../components/hud/ArtifactDrawer'
import { CustomCursor } from '../components/hud/CustomCursor'
import { Hero } from '../components/sections/Hero'
import { Manifesto } from '../components/sections/Manifesto'
import { Artifacts } from '../components/sections/Artifacts'
import { Capabilities } from '../components/sections/Capabilities'
import { Contact } from '../components/sections/Contact'
import { StaticExperience } from '../components/fallback/StaticExperience'

const Experience = lazy(() => import('../components/canvas/Experience'))

function hasWebGL(): boolean {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}

export default function HomePage() {
  useEffect(() => { document.title = 'TechStuff — Smart Tools. Real Impact.' }, [])
  useReducedMotion()
  useQualityTier()
  const qualityTier = useUI((s) => s.qualityTier)
  const webglFailed = useUI((s) => s.webglFailed)
  const setWebglFailed = useUI((s) => s.setWebglFailed)
  const [webglOk, setWebglOk] = useState<boolean | null>(null)

  useEffect(() => {
    const ok = hasWebGL()
    setWebglOk(ok)
    if (!ok) setWebglFailed(true)
  }, [setWebglFailed])

  const showCanvas = useMemo(
    () => webglOk === true && !webglFailed && qualityTier !== 'static',
    [webglOk, webglFailed, qualityTier],
  )
  useScrollRig(showCanvas)

  return (
    <>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <Link
        to="/about"
        className="fixed left-4 top-[calc(4.5rem+var(--safe-top))] z-[60] border border-[var(--ice-line)] bg-[rgba(8,10,12,0.45)] px-3 py-2 font-mono text-[10px] tracking-[0.14em] text-[var(--muted)] backdrop-blur-sm transition hover:border-[rgba(124,232,255,0.3)] hover:text-[var(--frost)] md:left-6"
      >
        [ SKIP EXPERIENCE ]
      </Link>

      {showCanvas ? (
        <div className="canvas-root" aria-hidden="true">
          <Suspense fallback={null}>
            <Experience />
          </Suspense>
        </div>
      ) : null}

      <Preloader />
      <NavigationHUD />
      <IndexOverlay />
      <ArtifactDrawer />
      <CustomCursor />

      <div className="site-shell">
        <main id="main-content">
          {showCanvas ? (
            <div className="scroll-spacer" id="scroll-spacer">
              <Hero />
              <Manifesto />
              <Artifacts />
              <Capabilities />
              <Contact />
            </div>
          ) : (
            <StaticExperience reason={webglOk === false || webglFailed ? 'webgl' : 'static'} />
          )}
        </main>
      </div>

      <noscript>
        <div style={{ padding: '2rem', color: '#e8eef2', background: '#080a0c' }}>
          <h1>{content.brand.name}</h1>
          <p>{content.brand.tagline}</p>
          <p>{content.manifesto.support}</p>
          <p><a href={`mailto:${content.contact.email}`}>{content.contact.email}</a></p>
        </div>
      </noscript>
    </>
  )
}
