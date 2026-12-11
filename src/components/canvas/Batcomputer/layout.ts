import { screenLayout } from '../../../lib/textures/screenPlaceholder.ts'

// Where everything in the Batcomputer bank sits (4.2) and where the camera stands to look at it (4.4). Every screen
// is on one arc that faces the operator's spot (ARC.centre), so the bank curves around the viewer.

export const ARC = { radius: 9, centre: [0, 3] as const } // centre is (x, z); the bank sits ~9 m in front of it
export const GAP = 0.25
export const MAIN = { w: 3, h: 3 / screenLayout.aspect, y: 3.3 }
export const SIDE = { w: 2, h: 1.25 }
export const TOP = { w: 2.2, h: 0.85 }
export const DESK = { y: 1.05, depth: 1.2 }

type Vec3 = [number, number, number]

// Position and yaw for something at arc angle `a` (radians, right is positive) and radius `r`, facing the arc centre.
export const at = (a: number, y: number, r = ARC.radius) => ({
  position: [ARC.centre[0] + r * Math.sin(a), y, ARC.centre[1] - r * Math.cos(a)] as Vec3,
  'rotation-y': -a,
})
export const span = (w: number) => (w + GAP) / ARC.radius // arc angle one screen takes up
export const mainAngle = (i: number, n: number) => (i - (n - 1) / 2) * span(MAIN.w)

// Camera poses: the whole bank, and square in front of project screen i, close enough that body text reads (4.3).
export const OVERVIEW = { position: [0, 2.6, 6] as Vec3, look: [0, 3.6, -4] as Vec3 }
const READ_DISTANCE = 2.6
export function closeUp(i: number, n: number) {
  const a = mainAngle(i, n)
  return { position: at(a, MAIN.y, ARC.radius - READ_DISTANCE).position, look: at(a, MAIN.y).position }
}
