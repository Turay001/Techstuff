import { Suspense, lazy } from 'react'

/**
 * Home page sections below the hero. They are split out of the initial
 * bundle because the hero fills the first viewport; loading them lazily keeps
 * the first render light on mobile without affecting the LCP element.
 */
const Manifesto = lazy(() => import('./Manifesto').then((m) => ({ default: m.Manifesto })))
const Artifacts = lazy(() => import('./Artifacts').then((m) => ({ default: m.Artifacts })))
const Capabilities = lazy(() => import('./Capabilities').then((m) => ({ default: m.Capabilities })))
const HomeProducts = lazy(() => import('./HomeProducts').then((m) => ({ default: m.HomeProducts })))
const Contact = lazy(() => import('./Contact').then((m) => ({ default: m.Contact })))

export function HomeSections() {
  return (
    <div className="reading-surface">
      <Suspense fallback={null}>
        <Manifesto />
        <Artifacts />
        <Capabilities />
        <HomeProducts />
        <Contact />
      </Suspense>
    </div>
  )
}
