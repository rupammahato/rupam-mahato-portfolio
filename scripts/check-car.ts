// Self-check for the lofted car shell (1.25): faces point outwards and the size stays in budget.
// Run: node scripts/check-car.ts
import { Vector3 } from 'three'
import { canopyGeometry, hullGeometry } from '../src/components/canvas/Batmobile/carBody.ts'

for (const [name, g] of [['hull', hullGeometry()], ['canopy', canopyGeometry()]] as const) {
  g.computeBoundingBox()
  const centre = g.boundingBox!.getCenter(new Vector3())
  const p = g.getAttribute('position')
  const idx = g.getIndex()!
  let outward = 0
  const [a, b, c, n, m] = [new Vector3(), new Vector3(), new Vector3(), new Vector3(), new Vector3()]
  const tris = idx.count / 3
  for (let t = 0; t < tris; t++) {
    a.fromBufferAttribute(p, idx.getX(3 * t))
    b.fromBufferAttribute(p, idx.getX(3 * t + 1))
    c.fromBufferAttribute(p, idx.getX(3 * t + 2))
    n.crossVectors(b.clone().sub(a), c.clone().sub(a))
    if (n.lengthSq() < 1e-12) continue
    m.copy(a).add(b).add(c).divideScalar(3).sub(centre)
    if (n.dot(m) > 0) outward++
  }
  console.log(name, { tris, outward: (outward / tris).toFixed(3), box: g.boundingBox })
  if (outward / tris < 0.9) throw new Error(`${name}: faces point inwards`)
  if (tris > 8000) throw new Error(`${name}: ${tris} triangles, over budget`)
}
console.log('car shell ok')
