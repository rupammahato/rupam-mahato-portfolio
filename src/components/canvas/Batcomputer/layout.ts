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

// Camera poses: the whole bank, and square in front of project screen i. The close-up depends on the view's aspect:
// it stands back until the screen (plus a margin) fits the share of the width left of the detail panel (4.5), then
// slides sideways along the screen so it is centred in that share instead of sitting behind the panel.
export const FOV = 55 // vertical, degrees
export const OVERVIEW = { position: [0, 2.6, 6] as Vec3, look: [0, 3.6, -4] as Vec3 }
const FREE = 0.55 // share of the stage width left of the panel (ProjectPanel is at most 45 % wide)
const FIT = { w: MAIN.w + 0.6, h: MAIN.h + 0.6 } // screen, bezel and breathing room, metres
export function closeUp(i: number, n: number, aspect: number) {
  const a = mainAngle(i, n)
  const t = Math.tan((FOV / 2) * (Math.PI / 180))
  const distance = Math.max(FIT.w / (FREE * 2 * t * aspect), FIT.h / (2 * t))
  const offset = (0.5 - FREE / 2) * 2 * distance * t * aspect // view centre → centre of the free share
  const side = [Math.cos(a) * offset, 0, Math.sin(a) * offset] // along the screen's own x axis
  const shift = (v: Vec3) => v.map((c, k) => c + side[k]) as Vec3
  return { position: shift(at(a, MAIN.y, ARC.radius - distance).position), look: shift(at(a, MAIN.y).position) }
}
