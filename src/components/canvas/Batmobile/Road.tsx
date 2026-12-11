import { useMemo } from 'react'
import { BufferGeometry, Float32BufferAttribute } from 'three'
import { roadMaterial } from '../../../shaders/road.ts'
import { frame, LENGTH, ROAD } from './track.ts'

const STEP = 1.5 // metres between cross-sections; smooth on the bends
const KERB = 0.15 // sidewalk height

// The road ribbon (5.1): one mesh following the track, asphalt between two raised sidewalks with a vertical kerb
// face. uv = (metres across, metres along), which the road shader paints from.
function ribbon() {
  const W = ROAD.half + ROAD.walk
  // Columns across the road: [offset from centre, height]. The kerb is two columns at the same offset.
  const cols: [number, number][] = [[-W, KERB], [-ROAD.half, KERB], [-ROAD.half, 0], [ROAD.half, 0], [ROAD.half, KERB], [W, KERB]]
  const rows = Math.ceil(LENGTH / STEP)
  const pos: number[] = []
  const uv: number[] = []
  for (let i = 0; i <= rows; i++) {
    const s = (i / rows) * LENGTH
    const { point, side } = frame(s)
    for (const [off, y] of cols) {
      pos.push(point.x - side.x * off, y, point.z - side.z * off) // +across = right of travel
      uv.push(off, s)
    }
  }
  const n = cols.length
  const index: number[] = []
  for (let i = 0; i < rows; i++)
    for (let c = 0; c < n - 1; c++) {
      const a = i * n + c
      const b = a + n
      index.push(a, a + 1, b, b, a + 1, b + 1)
    }
  const g = new BufferGeometry()
  g.setAttribute('position', new Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new Float32BufferAttribute(uv, 2))
  g.setIndex(index)
  g.computeBoundingSphere()
  return g
}

export default function Road() {
  const geometry = useMemo(() => ribbon(), [])
  const material = useMemo(() => roadMaterial(), [])
  return <mesh geometry={geometry} material={material} />
}
