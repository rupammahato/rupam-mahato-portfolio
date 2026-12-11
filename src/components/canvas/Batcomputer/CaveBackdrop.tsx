import { useLayoutEffect, useMemo, useRef } from 'react'
import { BackSide, ConeGeometry, IcosahedronGeometry, type InstancedMesh, Object3D } from 'three'
import { ImprovedNoise } from 'three/examples/jsm/math/ImprovedNoise.js'
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { seeded } from '../../../lib/random.ts'
import { useUI } from '../../../store/useUI.ts'

// The Batcave (4.1): one rock shell and instanced stalactites, all procedural and seeded. The chamber is an
// ellipsoid (radii below) seen from inside, pushed inward by noise so the walls are lumpy, with the
// bottom flattened into a
// low rubble floor. The monitor wall (4.2) stands in the clear bay at MONITOR_BAY.

const R = { x: 20, y: 13, z: 26 } // chamber radii, metres
const MONITOR_BAY = { x: 9, zFrom: -16, floorTo: 7 } // no stalactite reaches below 7 m in front of the screens
const ROCK = '#565c66' // realistic rock albedo; the darkness comes from the lighting
const noise = new ImprovedNoise()

// fBm in 0…1, stretched vertically so the rock reads as flowstone streaks rather than blobs.
function fbm(x: number, y: number, z: number) {
  let sum = 0
  let amp = 0.5
  let f = 1
  for (let o = 0; o < 4; o++) {
    sum += amp * noise.noise(x * f, y * f * 0.35, z * f)
    amp *= 0.5
    f *= 2.1
  }
  return sum + 0.5
}

// How far the rock is pushed in at a point on the ellipsoid (inward only, so the shell never bulges past it).
const inset = (x: number, y: number, z: number) => 1 - 0.28 * fbm(x * 0.16, y * 0.16, z * 0.16)

function rockShell(detail: number) {
  // Merged (indexed) so the normals are smooth: lumpy rock instead of glittering facets.
  const g = mergeVertices(new IcosahedronGeometry(1, detail).deleteAttribute('normal').deleteAttribute('uv'))
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    const [x, y, z] = [p.getX(i) * R.x, p.getY(i) * R.y, p.getZ(i) * R.z]
    const k = inset(x, y, z)
    const floor = 0.7 * fbm(x * 0.45 + 7, 0, z * 0.45) // rubble relief where the shell is flattened
    p.setXYZ(i, x * k, Math.max(floor, y * k), z * k)
  }
  g.computeVertexNormals()
  return g
}

type Spike = { x: number; z: number; top: number; len: number; r: number; tilt: number; spin: number }

function stalactites(count: number, seed = 1007): Spike[] {
  const rand = seeded(seed)
  const out: Spike[] = []
  while (out.length < count) {
    const x = (rand() * 2 - 1) * R.x * 0.85
    const z = (rand() * 2 - 1) * R.z * 0.85
    const e = 1 - (x / R.x) ** 2 - (z / R.z) ** 2
    if (e < 0.15) continue // too close to the walls
    const y = R.y * Math.sqrt(e)
    const top = y * inset(x, y, z) // the displaced ceiling; near the zenith the push is close to vertical
    let len = 1.2 + rand() ** 2 * 6
    if (Math.abs(x) < MONITOR_BAY.x && z > MONITOR_BAY.zFrom) len = Math.min(len, top - MONITOR_BAY.floorTo)
    if (len < 0.8) continue
    out.push({ x, z, top: top + 0.4, len: len + 0.4, r: 0.25 + rand() * 0.2 + len * 0.16, tilt: (rand() - 0.5) * 0.12, spin: rand() * 6.3 })
  }
  return out
}

export default function CaveBackdrop() {
  const high = useUI((s) => s.quality === 'high')
  const shell = useMemo(() => rockShell(high ? 34 : 22), [high])
  const spikes = useMemo(() => stalactites(high ? 170 : 90), [high])
  // Tip down, origin at the root, so scale-y is the length.
  const cone = useMemo(() => new ConeGeometry(1, 1, 7, 3).rotateX(Math.PI).translate(0, -0.5, 0), [])
  const ref = useRef<InstancedMesh>(null)

  useLayoutEffect(() => {
    const mesh = ref.current!
    const o = new Object3D()
    spikes.forEach((s, i) => {
      o.position.set(s.x, s.top, s.z)
      o.rotation.set(s.tilt, s.spin, s.tilt)
      o.scale.set(s.r, s.len, s.r)
      o.updateMatrix()
      mesh.setMatrixAt(i, o.matrix)
    })
    mesh.instanceMatrix.needsUpdate = true
    mesh.computeBoundingSphere()
  }, [spikes])

  return (
    <group>
      <mesh geometry={shell}>
        <meshStandardMaterial color={ROCK} roughness={0.95} side={BackSide} />
      </mesh>
      <instancedMesh ref={ref} args={[cone, undefined, spikes.length]} key={spikes.length}>
        <meshStandardMaterial color={ROCK} roughness={0.9} />
      </instancedMesh>
    </group>
  )
}
