import { Canvas } from '@react-three/fiber'
import { AdaptiveDpr, PerformanceMonitor, Preload } from '@react-three/drei'
import { Suspense, useCallback, useEffect } from 'react'
import { useUI } from '../../data/store'
import { CameraRig } from './CameraRig'
import { SceneContent } from './SceneContent'
import { Effects } from './Effects'

export default function Experience() {
  const tier = useUI((s) => s.qualityTier)
  const setTier = useUI((s) => s.setQualityTier)
  const setWebglFailed = useUI((s) => s.setWebglFailed)
  const setLoaded = useUI((s) => s.setLoaded)
  const setLoadProgress = useUI((s) => s.setLoadProgress)
  const reduced = useUI((s) => s.reducedMotion)

  useEffect(() => {
    setLoadProgress(60)
    const t = setTimeout(() => { setLoadProgress(100); setLoaded(true) }, 400)
    return () => clearTimeout(t)
  }, [setLoadProgress, setLoaded])

  const onCreated = useCallback(() => {
    setLoadProgress(80)
  }, [setLoadProgress])

  const dpr: [number, number] = tier === 'full' ? [1, 2] : tier === 'balanced' ? [1, 1.5] : [1, 1]

  return (
    <Canvas
      camera={{ position: [0, 0.25, 7.5], fov: 42, near: 0.1, far: 50 }}
      dpr={dpr}
      gl={{ antialias: tier !== 'lite', alpha: false, powerPreference: 'high-performance' }}
      onCreated={onCreated}
      onError={() => setWebglFailed(true)}
    >
      <color attach="background" args={['#080A0C']} />
      <fogExp2 attach="fog" args={['#080A0C', 0.035]} />
      <PerformanceMonitor
        onDecline={() => setTier(tier === 'full' ? 'balanced' : 'lite')}
        onIncline={() => !reduced && setTier(tier === 'lite' ? 'balanced' : 'full')}
      />
      <AdaptiveDpr pixelated />
      <Suspense fallback={null}>
        <CameraRig />
        <SceneContent />
        {!reduced && tier !== 'lite' && <Effects tier={tier} />}
        <Preload all />
      </Suspense>
    </Canvas>
  )
}
