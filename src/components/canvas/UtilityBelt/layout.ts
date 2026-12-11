import { EllipseCurve } from 'three'
import { skills } from '../../../data/portfolio.ts'

// Utility belt layout (6.1). The strap follows an open elliptical arc, as if worn on an invisible waist with its back
// open, front facing +z. Things on it are placed by arc length (the ellipse is flatter at the front than the sides,
// so equal angles would bunch them up): the buckle in the middle, then one pouch per skills category in data order,
// left to right, split either side of it. Units are scene units, about 1 = 15 cm.

// Noir palette: matte black nylon, brass and gunmetal hardware (metals need the scene's environment map to show).
export const NYLON = { color: '#2b2f36', roughness: 0.82, metalness: 0 }
export const BRASS = { color: '#b8913a', roughness: 0.32, metalness: 1 }
export const GUNMETAL = { color: '#5a606a', roughness: 0.42, metalness: 1 }

export const BAND = { height: 0.55, thickness: 0.07 }
export const POUCH = { width: 0.46, height: 0.5, depth: 0.24 }
const GAP = 0.1
const BUCKLE = 0.72 // width of the buckle's slot
const SPAN = (105 * Math.PI) / 180 // the arc reaches 105° either side of the front

// Wide and shallow, so all the pouches stay facing the camera rather than wrapping round the sides.
export const ARC = new EllipseCurve(0, 0, 3.1, 1.45, Math.PI / 2 + SPAN, Math.PI / 2 - SPAN, true) // left end → right end
export const LENGTH = ARC.getLength()

// Point and outward-facing yaw at distance d (scene units) along the arc from the buckle; negative is to the left.
export function along(d: number) {
  const u = Math.min(1, Math.max(0, 0.5 + d / LENGTH))
  const p = ARC.getPointAt(u) // 2D: (x, y) is our (x, z)
  const t = ARC.getTangentAt(u)
  return { x: p.x, z: p.y, yaw: Math.atan2(-t.y, t.x) } // local +z faces outward
}

// Where each category's pouch sits: the first ceil(n/2) to the left of the buckle, the rest to the right.
const names = Object.keys(skills)
const left = Math.ceil(names.length / 2)
export const pouches = names.map((name, i) => {
  const k = i < left ? left - i : i - left + 1 // slots counted outward from the buckle
  const d = (BUCKLE / 2 + GAP / 2) + (k - 0.5) * (POUCH.width + GAP)
  return { name, d: i < left ? -d : d }
})
