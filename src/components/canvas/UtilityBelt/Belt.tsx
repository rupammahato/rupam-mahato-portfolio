import { RoundedBox } from '@react-three/drei'
import { useThree } from '@react-three/fiber'
import { useMemo } from 'react'
import { BufferGeometry, ExtrudeGeometry, Float32BufferAttribute } from 'three'
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { skills } from '../../../data/portfolio.ts'
import { emblem } from '../../../lib/emblem.ts'
import { strapTexture } from '../../../lib/textures/strap.ts'
import { useUI } from '../../../store/useUI.ts'
import { along, BAND, BRASS, GUNMETAL, LENGTH, NYLON, pouches } from './layout.ts'
import LogoChip from './LogoChip.tsx'
import Pouch from './Pouch.tsx'

// The utility belt (6.1, 6.2): the strap, the buckle with the original emblem (1.14), and one pouch per skills
// category. The open pouch is the selected Skills tab (useUI.activeCategory), so only one is ever open, and it fans
// out that category's logo chips (6.3).

const TILE = 0.9 // scene units of strap per repeat of the webbing texture
// Chip fans: an arch in front of and above the belt, its centre pulled most of the way from the pouch towards the
// middle (so the outer pouches' fans stay in frame), turned to face the camera. Chips start at the pouch mouth.
const FAN = { spacing: 0.38, height: 0.8, sag: 0.05, pull: 0.7, forward: 0.55 }

// A category's chips (6.3), out while its pouch is open.
function Fan({ category, d, out }: { category: string; d: number; out: boolean }) {
  const camera = useThree((s) => s.camera)
  const pouch = along(d)
  const cx = pouch.x * (1 - FAN.pull)
  const cz = along(0).z + FAN.forward
  const yaw = Math.atan2(camera.position.x - cx, camera.position.z - cz)
  // the pouch mouth (top front of the pouch), in the fan's own frame
  const mx = pouch.x + Math.sin(pouch.yaw) * 0.3 - cx
  const mz = pouch.z + Math.cos(pouch.yaw) * 0.3 - cz
  const mouth: [number, number, number] = [mx * Math.cos(yaw) - mz * Math.sin(yaw), 0.2, mx * Math.sin(yaw) + mz * Math.cos(yaw)]
  const items = skills[category]
  return (
    <group position={[cx, 0, cz]} rotation-y={yaw}>
      {items.map((s, i) => {
        const x = (i - (items.length - 1) / 2) * FAN.spacing
        return (
          <LogoChip
            key={s.name} // not the slug: two skills can share a logo (pgvector uses postgresql's)
            slug={s.slug}
            name={s.name}
            out={out}
            delay={i * 0.05}
            from={mouth}
            to={[x, FAN.height - FAN.sag * x * x, 0]}
          />
        )
      })}
    </group>
  )
}

// The strap: a rectangular section swept along the arc. Each face is its own strip of vertices, so the corners stay
// sharp while the faces shade smoothly round the curve. The outer face carries the webbing texture.
function strapGeometry() {
  const N = 180
  const { height: h, thickness: t } = BAND
  // corners of the section as (outward offset, height)
  const faces: [[number, number], [number, number]][] = [
    [[t / 2, h / 2], [t / 2, -h / 2]], // outer
    [[-t / 2, -h / 2], [-t / 2, h / 2]], // inner
    [[-t / 2, h / 2], [t / 2, h / 2]], // top edge
    [[t / 2, -h / 2], [-t / 2, -h / 2]], // bottom edge
  ]
  const parts = faces.map(([a, b]) => {
    const pos: number[] = []
    const uv: number[] = []
    for (let i = 0; i <= N; i++) {
      const d = (i / N - 0.5) * LENGTH
      const { x, z, yaw } = along(d)
      const nx = Math.sin(yaw)
      const nz = Math.cos(yaw)
      for (const [j, [o, y]] of [a, b].entries()) {
        pos.push(x + nx * o, y, z + nz * o)
        uv.push((d + LENGTH / 2) / TILE, 1 - j)
      }
    }
    const index: number[] = []
    for (let i = 0; i < N; i++) {
      const k = i * 2
      index.push(k, k + 1, k + 2, k + 1, k + 3, k + 2) // counter-clockwise seen from outside each face
    }
    const g = new BufferGeometry()
    g.setAttribute('position', new Float32BufferAttribute(pos, 3))
    g.setAttribute('uv', new Float32BufferAttribute(uv, 2))
    g.setIndex(index)
    return g
  })
  const g = mergeGeometries(parts)
  g.computeVertexNormals()
  return g
}

// The emblem, extruded with a soft bevel and centred, about 0.5 units wide, its face towards +z and about 0.018 deep.
function emblemGeometry() {
  const [, , vw, vh] = emblem.viewBox.split(' ').map(Number)
  const svg = new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${emblem.path}"/></svg>`)
  const shapes = svg.paths.flatMap((p) => p.toShapes())
  const g = new ExtrudeGeometry(shapes, { depth: 3, bevelEnabled: true, bevelThickness: 1.2, bevelSize: 0.8, bevelSegments: 3 })
  const s = 0.5 / vw
  // SVG y points down: flip y, and z too so the faces keep their winding; the relief then runs back towards −z.
  g.translate(-vw / 2, -vh / 2, 0).scale(s, -s, -s)
  g.computeVertexNormals()
  return g
}

export default function Belt() {
  const active = useUI((s) => s.activeCategory)
  const set = useUI((s) => s.set)
  const strap = useMemo(() => strapGeometry(), [])
  const badge = useMemo(() => emblemGeometry(), [])
  const map = strapTexture()
  const front = along(0)
  return (
    <group>
      <mesh geometry={strap}>
        <meshStandardMaterial {...NYLON} map={map} bumpMap={map} bumpScale={1.5} />
      </mesh>
      {/* buckle: a gunmetal plate with the brass emblem standing proud of it */}
      <group position={[front.x, 0, front.z]} rotation-y={front.yaw}>
        <RoundedBox args={[0.72, 0.5, 0.07]} radius={0.04} smoothness={3} position-z={BAND.thickness / 2 + 0.035}>
          <meshStandardMaterial {...GUNMETAL} />
        </RoundedBox>
        <mesh geometry={badge} position-z={BAND.thickness / 2 + 0.07 + 0.018}>
          <meshStandardMaterial {...BRASS} />
        </mesh>
      </group>
      {pouches.map(({ name, d }, i) => {
        const p = along(d)
        return (
          <Pouch
            key={name}
            name={name}
            position={[p.x, 0, p.z]}
            rotation-y={p.yaw}
            open={i === active}
            onSelect={() => set({ activeCategory: i })}
          />
        )
      })}
      {pouches.map(({ name, d }, i) => (
        <Fan key={name} category={name} d={d} out={i === active} />
      ))}
    </group>
  )
}
