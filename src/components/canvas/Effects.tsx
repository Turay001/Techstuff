import { EffectComposer, Bloom, Noise, Vignette, ChromaticAberration } from '@react-three/postprocessing'
import { BlendFunction } from 'postprocessing'
import { Vector2 } from 'three'

export function Effects({ tier }: { tier: 'full' | 'balanced' | 'lite' | 'static' }) {
  if (tier === 'lite' || tier === 'static') return null
  return (
    <EffectComposer multisampling={0}>
      <Bloom luminanceThreshold={0.85} mipmapBlur intensity={tier === 'full' ? 0.45 : 0.25} />
      <Noise opacity={0.04} blendFunction={BlendFunction.SOFT_LIGHT} />
      <Vignette eskil={false} offset={0.1} darkness={0.75} />
      {tier === 'full' ? <ChromaticAberration offset={new Vector2(0.0008, 0.0008)} radialModulation={false} modulationOffset={0} /> : <></>}
    </EffectComposer>
  )
}
