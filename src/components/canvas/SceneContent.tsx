import { useFrame } from '@react-three/fiber'
import { Float, MeshReflectorMaterial, Edges } from '@react-three/drei'
import { useMemo, useRef, useState } from 'react'
import { Color, Group, MathUtils, Mesh, Vector3 } from 'three'
import { cursorState, scrollState, useUI } from '../../data/store'

function CoreMonolith() {
  const ref = useRef<Group>(null)
  const inner = useRef<Mesh>(null)
  const reduced = useUI((s) => s.reducedMotion)
  useFrame((state, delta) => {
    if (!ref.current) return
    const p = scrollState.progress
    const open = MathUtils.smoothstep(p, 0.18, 0.35) * (1 - MathUtils.smoothstep(p, 0.4, 0.55))
    ref.current.rotation.y += delta * (reduced ? 0.02 : 0.08)
    ref.current.position.y = 0.25 + Math.sin(state.clock.elapsedTime * 0.4) * (reduced ? 0.01 : 0.04)
    ref.current.scale.setScalar(1 + open * 0.08)
    if (inner.current) {
      inner.current.rotation.x += delta * 0.15
      inner.current.rotation.z -= delta * 0.1
      const mat = inner.current.material as any
      if (mat.emissiveIntensity !== undefined) mat.emissiveIntensity = 0.6 + open * 1.8
    }
  })
  return (
    <group ref={ref} position={[0, 0.25, 0]}>
      <mesh castShadow receiveShadow>
        <icosahedronGeometry args={[1.15, 1]} />
        <meshPhysicalMaterial color="#1a222b" metalness={0.25} roughness={0.22} clearcoat={0.6} clearcoatRoughness={0.25} envMapIntensity={1.2} />
        <Edges scale={1.001} color="#7ce8ff" threshold={15} />
      </mesh>
      <mesh ref={inner}>
        <octahedronGeometry args={[0.62, 0]} />
        <meshPhysicalMaterial color="#7ce8ff" emissive={new Color('#7ce8ff')} emissiveIntensity={0.6} transparent opacity={0.28} roughness={0.05} metalness={0} transmission={0.2} thickness={1} />
      </mesh>
    </group>
  )
}

function Artifact({ id, position, children }: { id: 'intelligence' | 'interfaces' | 'infrastructure'; position: [number, number, number]; children: React.ReactNode }) {
  const ref = useRef<Group>(null)
  const inspected = useUI((s) => s.inspectedArtifact)
  const setInspected = useUI((s) => s.setInspectedArtifact)
  const reduced = useUI((s) => s.reducedMotion)
  const [hovered, setHovered] = useState(false)
  const dragging = useRef(false)
  const last = useRef({ x: 0, y: 0 })
  const rot = useRef({ x: 0, y: 0 })

  useFrame((_, delta) => {
    if (!ref.current) return
    const isInspected = inspected === id
    const dim = inspected && !isInspected
    ref.current.visible = scrollState.progress > 0.28
    const s = isInspected ? 1.15 : hovered ? 1.04 : 1
    ref.current.scale.lerp(new Vector3(s, s, s), 0.08)
    if (!isInspected && !reduced) ref.current.rotation.y += delta * 0.18
    if (isInspected) {
      ref.current.rotation.x = MathUtils.lerp(ref.current.rotation.x, rot.current.x, 0.12)
      ref.current.rotation.y = MathUtils.lerp(ref.current.rotation.y, rot.current.y, 0.12)
    }
    ref.current.traverse((obj) => {
      const m = (obj as Mesh).material as any
      if (m && 'opacity' in m && m.transparent) m.opacity = MathUtils.lerp(m.opacity, dim ? 0.08 : m.userData.baseOpacity ?? 1, 0.08)
      if (m && 'emissiveIntensity' in m) m.emissiveIntensity = MathUtils.lerp(m.emissiveIntensity, dim ? 0.05 : m.userData.baseEmissive ?? 0.4, 0.08)
    })
  })

  return (
    <group
      ref={ref}
      position={position}
      onPointerOver={(e) => { e.stopPropagation(); setHovered(true); cursorState.label = inspected === id ? 'DRAG' : 'INSPECT' }}
      onPointerOut={() => { setHovered(false); cursorState.label = '' }}
      onPointerDown={(e) => {
        if (inspected !== id) return
        e.stopPropagation()
        dragging.current = true
        cursorState.label = 'DRAG'
        last.current.x = e.clientX
        last.current.y = e.clientY
      }}
      onPointerMove={(e) => {
        if (!dragging.current || inspected !== id) return
        const dx = e.clientX - last.current.x
        const dy = e.clientY - last.current.y
        last.current.x = e.clientX
        last.current.y = e.clientY
        rot.current.y += dx * 0.008
        rot.current.x = MathUtils.clamp(rot.current.x + dy * 0.008, -0.8, 0.8)
      }}
      onPointerUp={() => { dragging.current = false; cursorState.label = inspected === id ? 'DRAG' : '' }}
      onClick={(e) => { e.stopPropagation(); setInspected(id) }}
    >
      {children}
    </group>
  )
}

function IntelligenceArtifact() {
  const group = useRef<Group>(null)
  useFrame((_, delta) => { if (group.current) group.current.rotation.y += delta * 0.2 })
  const cubes = useMemo(() => Array.from({ length: 18 }, () => ({
    pos: [(Math.random() - 0.5) * 1.8, (Math.random() - 0.5) * 1.8, (Math.random() - 0.5) * 1.8] as [number, number, number],
    s: 0.08 + Math.random() * 0.18,
  })), [])
  return (
    <Artifact id="intelligence" position={[-2.2, 0.2, 0]}>
      <group ref={group}>
        {cubes.map((c, i) => (
          <mesh key={i} position={c.pos}>
            <boxGeometry args={[c.s, c.s, c.s]} />
            <meshPhysicalMaterial color="#bfefff" emissive="#7ce8ff" emissiveIntensity={0.35} transparent opacity={0.55} roughness={0.1} metalness={0.1} userData={{ baseOpacity: 0.55, baseEmissive: 0.35 }} />
          </mesh>
        ))}
        <mesh>
          <icosahedronGeometry args={[0.45, 1]} />
          <meshBasicMaterial wireframe color="#7ce8ff" transparent opacity={0.25} />
        </mesh>
      </group>
    </Artifact>
  )
}

function InterfacesArtifact() {
  const mesh = useRef<Mesh>(null)
  useFrame((state) => {
    if (!mesh.current) return
    mesh.current.rotation.y = state.clock.elapsedTime * 0.25
    mesh.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.4) * 0.15
  })
  return (
    <Artifact id="interfaces" position={[0, 0.1, 0]}>
      <mesh ref={mesh}>
        <sphereGeometry args={[0.75, 48, 48]} />
        <meshPhysicalMaterial color="#cfd8de" metalness={1} roughness={0.12} clearcoat={1} clearcoatRoughness={0.15} envMapIntensity={1.5} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.05, 0.008, 16, 100]} />
        <meshBasicMaterial color="#7ce8ff" transparent opacity={0.4} />
      </mesh>
    </Artifact>
  )
}

function InfrastructureArtifact() {
  const g1 = useRef<Group>(null)
  const g2 = useRef<Group>(null)
  useFrame((_, delta) => {
    if (g1.current) g1.current.rotation.x += delta * 0.35
    if (g2.current) { g2.current.rotation.y -= delta * 0.25; g2.current.rotation.z += delta * 0.15 }
  })
  return (
    <Artifact id="infrastructure" position={[2.2, 0.2, 0]}>
      <group ref={g1}>
        <mesh>
          <torusGeometry args={[0.85, 0.08, 24, 80]} />
          <meshStandardMaterial color="#8f99a2" metalness={0.9} roughness={0.28} />
        </mesh>
      </group>
      <group ref={g2}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.62, 0.06, 24, 80]} />
          <meshStandardMaterial color="#b8c2ca" metalness={0.85} roughness={0.22} />
        </mesh>
        <mesh rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[0.42, 0.045, 24, 80]} />
          <meshStandardMaterial color="#7ce8ff" emissive="#7ce8ff" emissiveIntensity={0.25} metalness={0.6} roughness={0.3} />
        </mesh>
      </group>
    </Artifact>
  )
}

function Ground() {
  const tier = useUI((s) => s.qualityTier)
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.25, 0]}>
      <planeGeometry args={[30, 30]} />
      {tier === 'full' ? (
        <MeshReflectorMaterial blur={[300, 80]} resolution={512} mixBlur={0.8} mixStrength={0.6} roughness={0.85} depthScale={0.2} minDepthThreshold={0.4} maxDepthThreshold={1.4} color="#101418" metalness={0.4} mirror={0} />
      ) : (
        <meshStandardMaterial color="#0c1014" metalness={0.2} roughness={0.95} />
      )}
    </mesh>
  )
}

export function SceneContent() {
  const reduced = useUI((s) => s.reducedMotion)
  return (
    <>
      <ambientLight intensity={0.45} />
      <directionalLight position={[4, 6, 5]} intensity={1.8} color="#e8eef2" />
      <pointLight position={[-4, 2, 3]} intensity={12} color="#7ce8ff" distance={12} />
      <pointLight position={[0, -0.5, 2]} intensity={6} color="#9adfff" distance={8} />
      <spotLight position={[0, 5, 0]} angle={0.5} penumbra={0.8} intensity={8} color="#dff7ff" />

      <Float speed={reduced ? 0 : 1} rotationIntensity={reduced ? 0 : 0.08} floatIntensity={reduced ? 0 : 0.15}>
        <CoreMonolith />
      </Float>
      <IntelligenceArtifact />
      <InterfacesArtifact />
      <InfrastructureArtifact />
      <Ground />
    </>
  )
}
