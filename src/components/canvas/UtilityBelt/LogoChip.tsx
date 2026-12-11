import { Html } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useEffect, useRef, useState } from 'react'
import { DoubleSide, type Group, type Mesh } from 'three'
import { GUNMETAL } from './layout.ts'
import { logoParts, type LogoPart } from './logoShapes.ts'

// One skill as a chip (6.3): a dark coin with the logo on its face in brand colours (unlit, so the colours stay
// true), and a slim charge meter under it. It springs from the pouch mouth (`from`) to its place in the fan (`to`)
// after `delay` when `out`, then its meter charges up; when not `out` it drops back into the pouch. The name shows in
// a DOM tooltip on hover (drei Html), never as 3D text. Geometry comes from the per-slug cache in logoShapes.ts.

type V3 = [number, number, number]
type Props = { slug: string; name: string; out: boolean; delay: number; from: V3; to: V3 }

const R = 0.15 // coin radius
const OUT = 2.6 // per second: about 0.4 s from pouch to place
const CHARGE = 1.6 // per second, once it has landed
const backOut = (t: number) => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2 // overshoots a touch, then settles

export default function LogoChip({ slug, name, out, delay, from, to }: Props) {
  const [parts, setParts] = useState<LogoPart[]>([])
  const [hovered, setHovered] = useState(false)
  const chip = useRef<Group>(null)
  const meter = useRef<Mesh>(null)
  const state = useRef({ t: 0, wait: delay, charge: 0 })

  useEffect(() => {
    let live = true
    logoParts(slug).then((p) => live && setParts(p))
    return () => void (live = false)
  }, [slug])
  useEffect(() => {
    state.current.wait = out ? delay : 0
  }, [out, delay])

  useFrame((_, dt) => {
    const s = state.current
    const step = Math.min(dt, 0.1)
    if (out && s.wait > 0) s.wait -= step
    else s.t = Math.min(1, Math.max(0, s.t + (out ? OUT : -OUT * 1.5) * step))
    s.charge = out && s.t === 1 ? Math.min(1, s.charge + CHARGE * step) : Math.max(0, s.charge - 4 * step)
    const g = chip.current!
    const k = s.t === 0 ? 0 : backOut(s.t)
    g.visible = s.t > 0
    g.position.set(from[0] + (to[0] - from[0]) * k, from[1] + (to[1] - from[1]) * k, from[2] + (to[2] - from[2]) * k)
    g.scale.setScalar((hovered ? 1.15 : 1) * Math.min(1, s.t * 1.4))
    meter.current!.scale.x = Math.max(0.001, s.charge)
    meter.current!.position.x = -R * 0.8 * (1 - s.charge)
  })

  return (
    <group
      ref={chip}
      visible={false}
      onPointerOver={(e) => {
        e.stopPropagation()
        setHovered(true)
      }}
      onPointerOut={() => setHovered(false)}
    >
      <mesh rotation-x={Math.PI / 2}>
        <cylinderGeometry args={[R, R, 0.03, 32]} />
        <meshStandardMaterial {...GUNMETAL} color="#161a21" />
      </mesh>
      {parts.map((p, i) => (
        <mesh key={i} geometry={p.geometry} position-z={0.017 + i * 0.001}>
          <meshBasicMaterial color={p.color} side={DoubleSide} toneMapped={false} />
        </mesh>
      ))}
      {/* charge meter: a dark track and a signal-yellow fill growing from its left end */}
      <mesh position={[0, -R - 0.05, 0]}>
        <boxGeometry args={[R * 1.6, 0.022, 0.01]} />
        <meshBasicMaterial color="#20252d" />
      </mesh>
      <mesh ref={meter} position={[0, -R - 0.05, 0.006]}>
        <boxGeometry args={[R * 1.6, 0.022, 0.01]} />
        <meshBasicMaterial color="#f5c518" toneMapped={false} />
      </mesh>
      {hovered && (
        <Html position={[0, R + 0.06, 0]} center className="pointer-events-none">
          <span className="block w-max max-w-32 -translate-y-1/2 rounded-control bg-text px-2 py-1 text-center text-xs font-semibold text-night">
            {name}
          </span>
        </Html>
      )}
    </group>
  )
}
