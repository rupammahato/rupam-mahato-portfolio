import { BufferGeometry, Float32BufferAttribute } from 'three'

// The armoured car's shell (1.25), lofted in code: a cross-section ring at every few centimetres along the car, joined
// into one smooth surface. Car space: nose +x, up +y, metres, origin on the ground under the middle of the car.
// The hull is the painted body up to the beltline; the canopy is the smoked glass on top. Wheel wells are notches in
// the hull's lower outer corners whose height follows an arch round each wheel.

export const WHEEL = { r: 0.4, width: 0.32, x: 1.45, z: 0.76 } // radius, tread width, axle ±x, centre ±z
const ARCH = { r: 0.49, inner: 0.52 } // arch radius round the wheel centre; z of the well's inner wall
export const LENGTH = 4.7

// Piecewise-linear lookup through [x, value] keys sorted by x.
function lerpKeys(keys: [number, number][], x: number) {
  if (x <= keys[0][0]) return keys[0][1]
  for (let i = 1; i < keys.length; i++) {
    const [x1, v1] = keys[i]
    if (x <= x1) {
      const [x0, v0] = keys[i - 1]
      return v0 + ((v1 - v0) * (x - x0)) / (x1 - x0)
    }
  }
  return keys[keys.length - 1][1]
}

// Hull outline: top (hood, beltline, rear deck with a lip) and half-width (wide haunches over the axles, pinched
// waist between them, rounded nose and tail).
const TOP: [number, number][] = [
  [-2.35, 0.9], [-2.25, 1.1], [-2.05, 1.13], [-1.2, 1.1], [0.6, 1.08], [1.45, 1.03], [2.0, 0.9], [2.3, 0.72], [2.35, 0.6],
]
const HALF: [number, number][] = [
  [-2.35, 0.7], [-2.2, 0.88], [-1.8, 0.96], [-1.45, 0.98], [-0.6, 0.92], [0.6, 0.92], [1.45, 0.98], [2.0, 0.93],
  [2.25, 0.82], [2.35, 0.62],
]
const floorAt = (x: number) => 0.26 + 0.18 * Math.max(0, Math.abs(x) - 1.95) // ground clearance, tucked up at the ends
function archAt(x: number) {
  const dx = Math.abs(Math.abs(x) - WHEEL.x)
  return dx < ARCH.r ? WHEEL.r + Math.sqrt(ARCH.r ** 2 - dx ** 2) : floorAt(x)
}

// Canopy: rear glass rising from the deck, a short roof, the windscreen raked down to the hood.
const ROOF: [number, number][] = [[-1.2, 1.06], [-0.55, 1.47], [0.05, 1.52], [0.3, 1.49], [0.85, 1.05]]
const CANOPY = { from: -1.2, to: 0.85, inset: 0.3, top: 0.5 } // x range; base half-width inset from the hull's; roof half-width

// A rounded-square quarter (superellipse, n = 4) from the side at height yc up to the top centre, with tumblehome:
// the top pulled in by `pull`. Returns [z, y] from the side upwards; the first point is (hw, yc).
function shoulder(hw: number, yc: number, top: number, pull: number, steps = 10): [number, number][] {
  const out: [number, number][] = []
  for (let k = 0; k <= steps; k++) {
    const t = (k / steps) * (Math.PI / 2)
    const c = Math.cos(t) ** 0.5
    const s = Math.sin(t) ** 0.5
    out.push([hw * c * (1 - pull * s), yc + (top - yc) * s])
  }
  return out
}

// One station's half ring (+z side) from the bottom centre round to the top centre.
function hullRing(x: number): [number, number][] {
  const floor = floorAt(x)
  const arch = archAt(x)
  const hw = lerpKeys(HALF, x)
  const top = lerpKeys(TOP, x)
  const yc = Math.max(arch + 0.02, floor + (top - floor) * 0.5)
  return [[0, floor], [ARCH.inner, floor], [ARCH.inner, arch], [hw, arch], ...shoulder(hw, yc, top, 0.1)]
}

function canopyRing(x: number): [number, number][] {
  const base = lerpKeys(TOP, x) - 0.05 // sunk into the hull's crown so no seam shows
  const roof = Math.max(base, lerpKeys(ROOF, x))
  const hw = lerpKeys(HALF, x) - CANOPY.inset
  return [[0, base], ...shoulder(hw, base, roof, 1 - CANOPY.top / hw)]
}

// Join rings into a surface: each half ring is mirrored to −z to close it, neighbouring stations are stitched, and
// the two end rings are capped with a fan to their centre. Wound so faces point outwards.
export function loft(xs: number[], ring: (x: number) => [number, number][]) {
  const pos: number[] = []
  const idx: number[] = []
  let n = 0
  for (const x of xs) {
    const half = ring(x)
    const full = [...half, ...half.slice(1, -1).reverse().map(([z, y]) => [-z, y])]
    n = full.length
    for (const [z, y] of full) pos.push(x, y, z)
  }
  for (let i = 0; i < xs.length - 1; i++)
    for (let j = 0; j < n; j++) {
      const a = i * n + j
      const b = i * n + ((j + 1) % n)
      idx.push(a, a + n, b, b, a + n, b + n)
    }
  for (const [i, flip] of [[0, false], [xs.length - 1, true]] as const) {
    const c = pos.length / 3
    let cy = 0
    for (let j = 0; j < n; j++) cy += pos[(i * n + j) * 3 + 1] / n
    pos.push(xs[i], cy, 0)
    for (let j = 0; j < n; j++) {
      const a = i * n + j
      const b = i * n + ((j + 1) % n)
      idx.push(...(flip ? [a, c, b] : [a, b, c]))
    }
  }
  const g = new BufferGeometry()
  g.setAttribute('position', new Float32BufferAttribute(pos, 3))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}

const stations = (from: number, to: number, step: number) =>
  Array.from({ length: Math.round((to - from) / step) + 1 }, (_, i) => from + ((to - from) * i) / Math.round((to - from) / step))

export const hullGeometry = () => loft(stations(-LENGTH / 2, LENGTH / 2, 0.05), hullRing)
export const canopyGeometry = () => loft(stations(CANOPY.from, CANOPY.to, 0.05), canopyRing)
