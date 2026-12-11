import { useFrame } from '@react-three/fiber'
import { useLayoutEffect, useMemo, useRef } from 'react'
import { BoxGeometry, InstancedBufferAttribute, type InstancedMesh, Object3D } from 'three'
import { seeded } from '../../../lib/random.ts'
import { windowsMaterial, windowsTime } from '../../../shaders/windows.ts'
import { useUI } from '../../../store/useUI.ts'

// Procedural skyline (3.2): one InstancedMesh of boxes on a jittered street grid in front of the rooftop camera.
// Seeded, so the layout is identical on every load. Heights rise toward a downtown cluster and fall off at the horizon.

const CELL = 24 // metres per lot, streets included
const X = [-720, 720] // lots across
const Z = [-40, -960] // lots from just past our rooftop to the horizon
const DOWNTOWN = { x: -160, z: -560, r: 260 }

export type Building = { x: number; z: number; w: number; d: number; h: number; seed: number }

function layout(seed = 1939): Building[] {
  const rand = seeded(seed)
  const out: Building[] = []
  for (let z = Z[0]; z > Z[1]; z -= CELL) {
    for (let x = X[0]; x < X[1]; x += CELL) {
      const r = rand()
      const col = Math.round((x - X[0]) / CELL)
      const row = Math.round((Z[0] - z) / CELL)
      if (col % 5 === 0 || row % 4 === 0) continue // avenues and cross streets
      if (Math.abs(x) < 60 && z > -110) continue // keep the view over our own parapet open
      const dist = Math.hypot(x, z)
      const down = Math.max(0, 1 - Math.hypot(x - DOWNTOWN.x, z - DOWNTOWN.z) / DOWNTOWN.r)
      const horizon = 1 - Math.min(1, Math.max(0, (dist - 650) / 400)) * 0.6
      const tall = r > 0.93 ? 2.2 : 1
      // Lots near our rooftop stay below eye level (camera at 42 m) so we look out over the city, not into a wall.
      const near = 26 + Math.min(1, Math.max(0, (-z - 60) / 700)) * 260
      const h = Math.min(near, (14 + rand() ** 2 * 50 + down * down * 150 * rand()) * tall * horizon)
      out.push({
        x: x + (rand() - 0.5) * 6,
        z: z + (rand() - 0.5) * 6,
        w: 11 + rand() * 9,
        d: 11 + rand() * 9,
        h,
        seed: rand(),
      })
    }
  }
  return out
}

// The hero's skyline by default; the Experience road (5.1) passes its own street of lots.
export default function City({ lots }: { lots?: Building[] }) {
  const material = useMemo(() => windowsMaterial(), []) // per instance: the hero and the road may both be mounted
  const quality = useUI((s) => s.quality)
  const ref = useRef<InstancedMesh>(null)
  // Medium quality drops every third building; the skyline shape stays the same.
  const buildings = useMemo(() => {
    const all = lots ?? layout()
    return quality === 'high' ? all : all.filter((_, i) => i % 3 !== 2)
  }, [quality, lots])
  // Stable geometry (new args would rebuild the mesh); origin at the base so scale-y is the building height.
  const geometry = useMemo(() => new BoxGeometry(1, 1, 1).translate(0, 0.5, 0), [])
  useFrame(({ clock }) => {
    windowsTime.value = clock.elapsedTime
  })

  useLayoutEffect(() => {
    const mesh = ref.current!
    const o = new Object3D()
    const seeds = new Float32Array(buildings.length)
    buildings.forEach((b, i) => {
      o.position.set(b.x, 0, b.z)
      o.scale.set(b.w, b.h, b.d)
      o.updateMatrix()
      mesh.setMatrixAt(i, o.matrix)
      seeds[i] = b.seed
    })
    geometry.setAttribute('aSeed', new InstancedBufferAttribute(seeds, 1))
    mesh.instanceMatrix.needsUpdate = true
    mesh.computeBoundingSphere()
  }, [buildings, geometry])

  return (
    <instancedMesh ref={ref} args={[geometry, material, buildings.length]} frustumCulled={false} />
  )
}
