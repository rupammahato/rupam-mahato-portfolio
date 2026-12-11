import { CatmullRomCurve3, Vector3 } from 'three'
import { seeded } from '../../../lib/random.ts'

// The Experience road (5.1): one centripetal Catmull-Rom curve on flat ground, about 650 m of gentle S-bends heading
// away from the camera (−z). Everything that sits along it (the ribbon, the lamps, their light pools in the road
// shader, the buildings, the car in 5.2) is placed by arc length, so it all lines up.

export const TRACK = new CatmullRomCurve3(
  [
    [0, 0, 40], [0, 0, 0], [16, 0, -70], [-8, 0, -150], [-36, 0, -220], [-10, 0, -300],
    [26, 0, -370], [18, 0, -450], [-14, 0, -520], [-18, 0, -600],
  ].map(([x, y, z]) => new Vector3(x, y, z)),
  false,
  'centripetal',
)
export const LENGTH = TRACK.getLength()

export const ROAD = { half: 5, walk: 3 } // asphalt half-width (two 4 m lanes + 1 m shoulders); sidewalk width, metres
export const LAMP = { spacing: 32, reach: 5, height: 7.5 } // lamp every 32 m, alternating sides; pool 5 m off-centre
export const DRIVE = { from: 12, to: LENGTH - 70 } // metres the car drives; stops short of the end so the view never runs out

const UP = new Vector3(0, 1, 0)

// Point, direction and left-hand side vector at arc length s (metres from the start).
export function frame(s: number) {
  const u = Math.min(1, Math.max(0, s / LENGTH))
  const point = TRACK.getPointAt(u)
  const tangent = TRACK.getTangentAt(u)
  const side = new Vector3().crossVectors(UP, tangent).normalize() // left of the direction of travel
  return { point, tangent, side }
}

// Lamp k stands at the middle of its 32 m bay, on the right for even k and the left for odd k (the road shader
// mirrors this rule to draw the pools).
export const lamps = Array.from({ length: Math.floor(LENGTH / LAMP.spacing) }, (_, k) => ({
  s: (k + 0.5) * LAMP.spacing,
  sign: k % 2 ? -1 : 1,
}))

// Lots along both sides of the road for City: boxes set back past the sidewalk, skipped where a bend would put
// them on the road. Seeded, so the street is the same on every load.
export function streetLots(seed = 1974) {
  const rand = seeded(seed)
  const samples = TRACK.getSpacedPoints(260)
  const clear = (x: number, z: number, r: number) =>
    samples.every((p) => Math.hypot(p.x - x, p.z - z) > ROAD.half + ROAD.walk + r)
  const lots = []
  for (let s = 0; s < LENGTH; s += 19) {
    const { point, side } = frame(s)
    for (const sign of [1, -1]) {
      if (rand() < 0.12) continue // an alley
      const w = 11 + rand() * 8
      const d = 11 + rand() * 8
      const back = ROAD.half + ROAD.walk + 1 + d / 2 + rand() * 3
      const x = point.x + side.x * back * sign
      const z = point.z + side.z * back * sign
      if (!clear(x, z, Math.max(w, d) / 2)) continue
      const h = 14 + rand() ** 2 * 46
      lots.push({ x, z, w, d, h, seed: rand() })
    }
  }
  return lots
}
