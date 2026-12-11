import { useFrame, type ThreeElements, type ThreeEvent } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import type { ShaderMaterial, Texture } from 'three'
import { crtParams } from '../../../shaders/crt.ts'

type Props = ThreeElements['group'] & {
  width: number
  height: number
  map: Texture
  active?: boolean // the screen flown in to: the CRT calms for reading
  highlight?: boolean // lit as if hovered (its keyboard mirror has focus)
  onSelect?: () => void // makes the screen interactive: hover lights it, a click selects it
}

const BEZEL = 0.09 // metres around the screen
const DEPTH = 0.14

// One Batcomputer monitor (4.2–4.4): a dark metal bezel with the CRT screen just in front of it. The screen is
// unlit and not tone mapped; its light on the desk, floor and rock comes from the wall's point lights. Hover (or
// `highlight`) strengthens the CRT effect and `active` calms it for reading; both ease in and out.
export default function Monitor({ width, height, map, active = false, highlight = false, onSelect, ...group }: Props) {
  const params = useMemo(() => crtParams(), []) // stable, so the material is built once; the map swaps in through its uniform
  const material = useRef<ShaderMaterial>(null)
  const hovered = useRef(false)
  useEffect(() => () => void (hovered.current && (document.body.style.cursor = '')), []) // unmounted mid-hover

  useFrame((_, dt) => {
    const ease = 1 - Math.exp(-Math.min(dt, 0.1) * 8)
    const u = material.current!.uniforms
    u.uHover.value += ((hovered.current || highlight ? 1 : 0) - u.uHover.value) * ease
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
        {...(onSelect && {
          onPointerOver: (e: ThreeEvent<PointerEvent>) => {
            e.stopPropagation()
            hovered.current = true
            document.body.style.cursor = 'pointer'
          },
          onPointerOut: () => {
            hovered.current = false
            document.body.style.cursor = ''
          },
          onClick: (e: ThreeEvent<MouseEvent>) => {
            e.stopPropagation()
            onSelect()
          },
        })}
      >
        <planeGeometry args={[width, height]} />
        <shaderMaterial ref={material} args={[params]} uniforms-map-value={map} />
      </mesh>
    </group>
  )
}
