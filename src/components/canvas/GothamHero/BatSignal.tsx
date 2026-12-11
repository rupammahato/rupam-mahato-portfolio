import { SpotLight } from '@react-three/drei'
import { useLayoutEffect, useMemo, useRef } from 'react'
import { AdditiveBlending, type Mesh, Object3D, type ShaderMaterial, type SpotLight as SpotLightImpl, Vector3 } from 'three'
import { goboTexture } from '../../../lib/textures/gobo.ts'

// The Bat-Signal (3.6): a rooftop lamp whose soft volumetric beam (drei SpotLight) climbs through the rain to the
// cloud deck, where the light's gobo map (1.17) projects the emblem. three only applies SpotLight.map when the light
// casts shadows; nothing in the scene casts any, so the shadow pass is empty and cheap.
// No drei depth buffer: it renders the beam into the texture the beam samples (a WebGL feedback loop that drops the
// draw), and the only thing the beam meets is the cloud deck, which writes no depth. The beam fades out by distance
// (attenuation) just past the deck instead.

export const LAMP = new Vector3(2.2, 41.5, -9.5) // on a stand on our roof, left of the figure
export const AIM = new Vector3(40, 146, -330) // centre of the projected emblem, on the underside of the deck
const LENGTH = LAMP.distanceTo(AIM) + 40
const ANGLE = 0.12 // half-angle: an emblem about 80 m across on the clouds
const BEAM = '#fff1cc'
const LENS = [5, 4.6, 3.8] as const // linear HDR, well above 1.0, so the lens blooms

function Lamp() {
  // lookAt turns local +Z toward the aim; the inner group turns the cylinder's axis (local +Y) onto +Z.
  const obj = useMemo(() => {
    const o = new Object3D()
    o.position.copy(LAMP)
    o.lookAt(AIM)
    return o
  }, [])
  return (
    <>
    {/* stand */}
    <mesh position={[LAMP.x, (LAMP.y + 40) / 2 - 0.2, LAMP.z]}>
      <boxGeometry args={[0.5, LAMP.y - 40 - 0.4, 0.5]} />
      <meshStandardMaterial color="#14181f" metalness={0.5} roughness={0.6} />
    </mesh>
    <group position={LAMP} quaternion={obj.quaternion}>
      <group rotation-x={Math.PI / 2}>
      <mesh>
        <cylinderGeometry args={[0.7, 0.6, 1.2, 24, 1]} />
        <meshStandardMaterial color="#1d222b" metalness={0.6} roughness={0.45} />
      </mesh>
      {/* lens: brighter than 1.0 so it blooms (3.8) */}
      <mesh position-y={0.61} rotation-x={-Math.PI / 2}>
        <circleGeometry args={[0.66, 32]} />
        <meshBasicMaterial color={LENS} toneMapped={false} fog={false} />
      </mesh>
      </group>
    </group>
    </>
  )
}

export default function BatSignal() {
  const target = useMemo(() => {
    const t = new Object3D()
    t.position.copy(AIM)
    return t
  }, [])
  const gobo = useMemo(() => goboTexture(), [])
  const light = useRef<SpotLightImpl>(null)
  // drei's beam uses normal blending and shades by how squarely the cone faces the camera; we look up along the beam
  // from behind the lamp, so make it additive and flatten the angle falloff.
  useLayoutEffect(() => {
    const beam = light.current!.children.find((c): c is Mesh => (c as Mesh).isMesh)
    const m = beam?.material as ShaderMaterial | undefined
    if (!m) return
    m.blending = AdditiveBlending
    m.uniforms.anglePower.value = 0.8
  }, [])

  return (
    <>
      <primitive object={target} />
      <Lamp />
      {/* warm spill from the lamp onto our wet roof and the parapet coping */}
      <pointLight position={[LAMP.x, LAMP.y + 0.6, LAMP.z + 1]} color="#ffc98a" intensity={18} distance={24} decay={1.6} />
      <SpotLight
        ref={light}
        position={LAMP}
        target={target}
        map={gobo}
        castShadow
        shadow-mapSize={[256, 256]}
        color={BEAM}
        intensity={60}
        decay={0}
        distance={LENGTH}
        angle={ANGLE}
        penumbra={0.25}
        attenuation={LENGTH * 0.8}
        radiusTop={0.66}
        radiusBottom={Math.tan(ANGLE) * LENGTH}
        opacity={0.14}
      />
    </>
  )
}
