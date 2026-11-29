import { useFrame, useThree } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { CatmullRomCurve3, MathUtils, Vector3 } from 'three'
import { cameraKeys } from '../../data/camera'
import { scrollState, useUI } from '../../data/store'

const artifactTargets: Record<string, { pos: [number, number, number]; look: [number, number, number] }> = {
  intelligence: { pos: [-2.2, 0.2, 3.2], look: [-2.1, 0.1, 0] },
  interfaces: { pos: [0, 0.1, 3.0], look: [0, 0, 0] },
  infrastructure: { pos: [2.2, 0.2, 3.2], look: [2.1, 0.1, 0] },
}

export function CameraRig() {
  const { camera } = useThree()
  const inspected = useUI((s) => s.inspectedArtifact)
  const reduced = useUI((s) => s.reducedMotion)
  const posCurve = useMemo(() => new CatmullRomCurve3(cameraKeys.map((k) => new Vector3(...k.position))), [])
  const lookCurve = useMemo(() => new CatmullRomCurve3(cameraKeys.map((k) => new Vector3(...k.target))), [])
  const look = useRef(new Vector3(0, 0.2, 0))
  const desiredPos = useRef(new Vector3())
  const desiredLook = useRef(new Vector3())

  useFrame((_, delta) => {
    const p = MathUtils.clamp(scrollState.progress, 0, 1)
    posCurve.getPointAt(p, desiredPos.current)
    lookCurve.getPointAt(p, desiredLook.current)

    if (inspected && artifactTargets[inspected]) {
      const t = artifactTargets[inspected]
      const desktop = window.innerWidth >= 768
      const xOffset = desktop ? -0.7 : 0
      desiredPos.current.set(t.pos[0] + xOffset, t.pos[1], t.pos[2])
      desiredLook.current.set(t.look[0] + xOffset, t.look[1], t.look[2])
    }

    const d = reduced ? 1 : MathUtils.clamp(delta * 2.2, 0, 1)
    camera.position.lerp(desiredPos.current, d)
    look.current.lerp(desiredLook.current, d)
    camera.lookAt(look.current)

    // subtle fov response
    const baseFov = 42 - p * 2 + (inspected ? -3 : 0)
    const cam = camera as typeof camera & { fov: number; updateProjectionMatrix: () => void }
    cam.fov = MathUtils.lerp(cam.fov, baseFov, d)
    cam.updateProjectionMatrix()
  })

  return null
}
