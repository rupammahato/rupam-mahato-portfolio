import { Bloom, EffectComposer, Noise, ToneMapping, Vignette } from '@react-three/postprocessing'
import { BlendFunction, ToneMappingMode } from 'postprocessing'
import { useUI } from '../../../store/useUI.ts'

// Post-processing (3.8). Bloom is selective by brightness: the composer renders in HDR (half float) with tone mapping
// moved to the end of the chain, and only materials brighter than 1.0 pass the threshold: lit windows, the signal
// lens and the brightest part of the emblem on the clouds. Everything else (buildings, sky, rain, searchlights)
// stays below 1.0 and never blooms. That gives what Selection/Select would, without its extra render passes.
// Then ACES tone mapping, a vignette and faint film grain. The low tier skips the composer entirely.
// No MSAA on the composer: multisampling the half-float buffer renders solid black on Intel UHD under ANGLE/D3D11
// (found on the owner's laptop; SwiftShader was fine). High quality's 1.5× DPR does the edge smoothing instead.
export default function PostFX() {
  const quality = useUI((s) => s.quality)
  if (quality === 'low') return null
  return (
    <EffectComposer multisampling={0}>
      <Bloom mipmapBlur luminanceThreshold={1} luminanceSmoothing={0.2} intensity={0.9} radius={0.7} />
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
      <Vignette offset={0.3} darkness={0.65} />
      <Noise premultiply blendFunction={BlendFunction.SCREEN} opacity={0.35} />
    </EffectComposer>
  )
}
