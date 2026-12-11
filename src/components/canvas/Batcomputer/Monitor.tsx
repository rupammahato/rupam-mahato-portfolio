import { useFrame, type ThreeElements } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import type { ShaderMaterial, Texture } from 'three'
import { crtParams } from '../../../shaders/crt.ts'

type Props = ThreeElements['group'] & { width: number; height: number; map: Texture; active?: boolean }

const BEZEL = 0.09 // metres around the screen
const DEPTH = 0.14

// One Batcomputer monitor (4.2, 4.3): a dark metal bezel with the CRT screen just in front of it. The screen is
// unlit and not tone mapped; its light on the desk, floor and rock comes from the wall's area lights. Hover
// strengthens the CRT effect and `active` (the focused screen, 4.4) calms it for reading; both ease in and out.
export default function Monitor({ width, height, map, active = false, ...group }: Props) {
  const params = useMemo(() => crtParams(), []) // stable, so the material is built once; the map swaps in through its uniform
  const material = useRef<ShaderMaterial>(null)
  const hovered = useRef(false)

  useFrame((_, dt) => {
    const ease = 1 - Math.exp(-Math.min(dt, 0.1) * 8)
    const u = material.current!.uniforms
    u.uHover.value += ((hovered.current ? 1 : 0) - u.uHover.value) * ease
    u.uActive.value += ((active ? 1 : 0) - u.uActive.value) * ease
  })

  return (
    <group {...group}>
      <mesh position-z={-DEPTH / 2}>
        <boxGeometry args={[width + BEZEL * 2, height + BEZEL * 2, DEPTH]} />
        {/* the faint emissive is the screen's own light bouncing off its frame, which no light in the scene can reach */}
        <meshStandardMaterial color="#1b1f26" roughness={0.5} metalness={0.4} emissive="#9cc1e4" emissiveIntensity={0.06} />
      </mesh>
      <mesh
        position-z={0.002}
        onPointerOver={(e) => {
          e.stopPropagation()
          hovered.current = true
        }}
        onPointerOut={() => (hovered.current = false)}
      >
        <planeGeometry args={[width, height]} />
        <shaderMaterial ref={material} args={[params]} uniforms-map-value={map} />
      </mesh>
    </group>
  )
}
