import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { AdaptiveDpr, PerformanceMonitor, Preload } from '@react-three/drei'
import { Suspense, useCallback, useEffect, useRef } from 'react'
import { useUI } from '../../data/store'
import { CameraRig } from './CameraRig'
import { SceneContent } from './SceneContent'
import { Effects } from './Effects'

function ReadySignal() {
  const setLoaded = useUI((s) => s.setLoaded)
  const setLoadProgress = useUI((s) => s.setLoadProgress)
  const done = useRef(false)
  useFrame(() => {
    if (done.current) return
    done.current = true
    setLoadProgress(100)
    requestAnimationFrame(() => setLoaded(true))
  })
  return null
}

function ContextGuard() {
  const gl = useThree((s) => s.gl)
  const setWebglFailed = useUI((s) => s.setWebglFailed)
  useEffect(() => {
    const c = gl.domElement
    const lost = (e: Event) => { e.preventDefault(); setWebglFailed(true) }
    c.addEventListener('webglcontextlost', lost, false)
    return () => c.removeEventListener('webglcontextlost', lost, false)
  }, [gl, setWebglFailed])
  return null
}

export default function Experience() {
  const tier = useUI((s) => s.qualityTier)
  const setTier = useUI((s) => s.setQualityTier)
  const setLoadProgress = useUI((s) => s.setLoadProgress)
  const reduced = useUI((s) => s.reducedMotion)

  useEffect(() => { setLoadProgress(60) }, [setLoadProgress])

  const onCreated = useCallback(() => {
    setLoadProgress(85)
  }, [setLoadProgress])

  const dpr: [number, number] = tier === 'full' ? [1, 2] : tier === 'balanced' ? [1, 1.5] : [1, 1]

  return (
    <Canvas
      camera={{ position: [0, 0.25, 7.5], fov: 42, near: 0.1, far: 50 }}
      dpr={dpr}
      gl={{ antialias: tier !== 'lite', alpha: false, powerPreference: 'high-performance' }}
      onCreated={onCreated}
    >
      <color attach="background" args={['#080A0C']} />
      <fogExp2 attach="fog" args={['#080A0C', 0.035]} />
      <PerformanceMonitor
        onDecline={() => { const t = useUI.getState().qualityTier; setTier(t === 'full' ? 'balanced' : 'lite') }}
        onIncline={() => { const t = useUI.getState().qualityTier; if (!useUI.getState().reducedMotion) setTier(t === 'lite' ? 'balanced' : 'full') }}
      />
      <AdaptiveDpr />
      <Suspense fallback={null}>
        <ContextGuard />
        <CameraRig />
        <SceneContent />
        {!reduced && tier !== 'lite' && <Effects tier={tier} />}
        <ReadySignal />
        <Preload all />
      </Suspense>
    </Canvas>
  )
}
