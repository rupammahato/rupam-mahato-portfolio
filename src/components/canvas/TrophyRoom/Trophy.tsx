import { useMemo } from 'react'
import { DoubleSide, ExtrudeGeometry, LatheGeometry, Shape, Vector2 } from 'three'
import type { Trophy as TrophyData } from '../../../data/portfolio.ts'

// The trophy in a display case (7.2): an original abstract piece built from primitives, chosen by the trophy's `kind`
// in data (never by id). Each stands on the same small black base on the case's riser, under 0.6 units tall so it
// clears the lamp. Polished metals, so they catch the case lamp and the room's environment map.
//   cup: a lathed two-handled cup · shield: a bevelled heater shield on a stand · medal: a rimmed disc with a ribbon
//   and a gold star relief, on an easel post · star: a bevelled five-point star on a post.

const GOLD = { color: '#d9aa4e', roughness: 0.22, metalness: 1 }
const SILVER = { color: '#cdd2da', roughness: 0.2, metalness: 1 }
const BASE = { color: '#15181d', roughness: 0.35, metalness: 0.3 }
const RIBBON = { color: '#7a1c24', roughness: 0.8, metalness: 0 }
const BEVEL = { bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.01, bevelSegments: 3, curveSegments: 16 }

const cup = () =>
  new LatheGeometry(
    [
      [0, 0], [0.09, 0], [0.09, 0.02], [0.03, 0.04], [0.022, 0.16], [0.05, 0.2], [0.11, 0.26], [0.135, 0.36],
      [0.14, 0.42], [0.128, 0.42], [0.122, 0.36], [0.1, 0.28], [0, 0.24],
    ].map(([x, y]) => new Vector2(x, y)),
    40,
  )

const shield = () => {
  const s = new Shape()
  s.moveTo(-0.15, 0.2)
  s.lineTo(0.15, 0.2)
  s.lineTo(0.15, 0.02)
  s.quadraticCurveTo(0.14, -0.13, 0, -0.2)
  s.quadraticCurveTo(-0.14, -0.13, -0.15, 0.02)
  s.closePath()
  return new ExtrudeGeometry(s, { depth: 0.03, ...BEVEL }).translate(0, 0, -0.015)
}

const star = () => {
  const s = new Shape()
  for (let i = 0; i < 10; i++) {
    const a = Math.PI / 2 + (i * Math.PI) / 5
    const r = i % 2 ? 0.065 : 0.16
    if (i) s.lineTo(Math.cos(a) * r, Math.sin(a) * r)
    else s.moveTo(Math.cos(a) * r, Math.sin(a) * r)
  }
  s.closePath()
  return new ExtrudeGeometry(s, { depth: 0.04, ...BEVEL }).translate(0, 0, -0.02)
}

const build = { cup, shield, star, medal: () => star().scale(0.42, 0.42, 0.3) } // the medal's geometry is its star relief
const SCALE = 1.3

export default function Trophy({ kind }: { kind: TrophyData['kind'] }) {
  const geometry = useMemo(() => build[kind](), [kind])
  return (
    <group scale={SCALE}>
      {/* the base every trophy stands on */}
      <mesh position-y={0.025}>
        <cylinderGeometry args={[0.12, 0.13, 0.05, 32]} />
        <meshStandardMaterial {...BASE} />
      </mesh>
      {kind === 'cup' && geometry && (
        <group position-y={0.05}>
          <mesh geometry={geometry}>
            <meshStandardMaterial {...GOLD} side={DoubleSide} />
          </mesh>
          {[-1, 1].map((sx) => (
            <mesh key={sx} position={[sx * 0.135, 0.33, 0]} rotation-z={sx * -0.25}>
              <torusGeometry args={[0.05, 0.011, 10, 24, Math.PI]} />
              <meshStandardMaterial {...GOLD} />
            </mesh>
          ))}
        </group>
      )}
      {(kind === 'shield' || kind === 'star') && geometry && (
        <>
          <mesh position-y={0.11}>
            <cylinderGeometry args={[0.014, 0.018, 0.12, 12]} />
            <meshStandardMaterial {...(kind === 'star' ? GOLD : SILVER)} />
          </mesh>
          <mesh geometry={geometry} position-y={kind === 'star' ? 0.32 : 0.37}>
            <meshStandardMaterial {...(kind === 'star' ? GOLD : SILVER)} />
          </mesh>
          {kind === 'shield' && (
            // a gold boss on the shield's face
            <mesh position={[0, 0.39, 0.03]} rotation-x={Math.PI / 2}>
              <cylinderGeometry args={[0.045, 0.05, 0.02, 24]} />
              <meshStandardMaterial {...GOLD} />
            </mesh>
          )}
        </>
      )}
      {kind === 'medal' && (
        <>
          <mesh position-y={0.18}>
            <boxGeometry args={[0.02, 0.26, 0.02]} />
            <meshStandardMaterial {...BASE} />
          </mesh>
          {/* ribbon: two strips meeting in a V behind the disc */}
          {[-1, 1].map((sx) => (
            <mesh key={sx} position={[sx * 0.04, 0.39, 0.018]} rotation-z={sx * 0.38}>
              <boxGeometry args={[0.05, 0.17, 0.006]} />
              <meshStandardMaterial {...RIBBON} />
            </mesh>
          ))}
          <mesh position={[0, 0.27, 0.03]} rotation-x={Math.PI / 2}>
            <cylinderGeometry args={[0.1, 0.1, 0.02, 40]} />
            <meshStandardMaterial {...SILVER} />
          </mesh>
          <mesh position={[0, 0.27, 0.042]}>
            <torusGeometry args={[0.1, 0.009, 10, 48]} />
            <meshStandardMaterial {...SILVER} />
          </mesh>
          <mesh geometry={geometry!} position={[0, 0.27, 0.042]}>
            <meshStandardMaterial {...GOLD} />
          </mesh>
        </>
      )}
    </group>
  )
}
