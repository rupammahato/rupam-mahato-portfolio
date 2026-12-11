import { useLayoutEffect, useMemo, useRef } from 'react'
import { BoxGeometry, Color, type InstancedMesh, Object3D } from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { experience } from '../../../data/portfolio.ts'
import { checkpoint } from '../../../lib/road.ts'
import { roadFounding } from '../../../shaders/road.ts'
import { DRIVE, frame, ROAD } from './track.ts'

// Checkpoint gates (5.3, 5.4): one per experience entry, wherever lib/road.ts puts it along the drive, so a new entry
// is a new gate with no code change. A gate is two posts and a crossbar spanning the road, with a lit strip under the
// bar: evidence red, or for a founding role (type, not id) the "R&D" gate, taller with a signal-yellow strip, and the
// road shader paints a cold floodlight under it (roadFounding). Two InstancedMeshes (colour per instance), so two
// draw calls however many entries. Local space: x across the road.

const SPAN = ROAD.half + 0.4
const HEIGHT = 6
const FRAME = mergeGeometries([
  new BoxGeometry(0.22, HEIGHT, 0.22).translate(-SPAN, HEIGHT / 2, 0),
  new BoxGeometry(0.22, HEIGHT, 0.22).translate(SPAN, HEIGHT / 2, 0),
  new BoxGeometry(SPAN * 2 + 0.22, 0.3, 0.3).translate(0, HEIGHT, 0),
])
const STRIP = new BoxGeometry(SPAN * 2 - 0.4, 0.16, 0.12).translate(0, HEIGHT - 0.25, 0)
// Linear HDR, a little past 1 so the strips read as lit: evidence red, and signal yellow for founding roles.
const RED = new Color(2.2, 0.12, 0.14)
const SIGNAL = new Color(2.6, 1.45, 0.04)
const gates = experience.map((c, i) => ({
  s: DRIVE.from + (DRIVE.to - DRIVE.from) * checkpoint(i, experience.length),
  founding: c.type === 'founding',
}))

export default function Checkpoints() {
  const frames = useRef<InstancedMesh>(null)
  const strips = useRef<InstancedMesh>(null)
  const matrices = useMemo(() => {
    const o = new Object3D()
    return gates.map(({ s, founding }) => {
      const { point, side } = frame(s)
      o.position.set(point.x, 0, point.z)
      o.rotation.set(0, Math.atan2(-side.z, side.x), 0) // local +x along the side vector
      o.scale.set(1, founding ? 1.3 : 1, 1)
      o.updateMatrix()
      return o.matrix.clone()
    })
  }, [])

  useLayoutEffect(() => {
    for (const mesh of [frames.current!, strips.current!]) {
      matrices.forEach((m, i) => mesh.setMatrixAt(i, m))
      mesh.instanceMatrix.needsUpdate = true
      mesh.computeBoundingSphere()
    }
    gates.forEach((g, i) => strips.current!.setColorAt(i, g.founding ? SIGNAL : RED))
    strips.current!.instanceColor!.needsUpdate = true
    const founding = gates.filter((g) => g.founding).map((g) => g.s)
    roadFounding.value.set(...([0, 1, 2, 3].map((i) => founding[i] ?? -1e4) as [number, number, number, number]))
  }, [matrices])

  return (
    <>
      <instancedMesh ref={frames} args={[FRAME, undefined, matrices.length]}>
        <meshStandardMaterial color="#20252d" roughness={0.5} metalness={0.6} />
      </instancedMesh>
      <instancedMesh ref={strips} args={[STRIP, undefined, matrices.length]}>
        <meshBasicMaterial /> {/* colour per instance */}
      </instancedMesh>
    </>
  )
}
