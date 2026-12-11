import { useThree } from '@react-three/fiber'
import { useEffect, useLayoutEffect, useRef } from 'react'
import type { RectAreaLight } from 'three'
import { RectAreaLightUniformsLib } from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js'
import { projects } from '../../../data/portfolio.ts'
import { screenDecorTexture } from '../../../lib/textures/screenDecor.ts'
import { screenLayout, screenPlaceholderTexture } from '../../../lib/textures/screenPlaceholder.ts'
import Monitor from './Monitor.tsx'

RectAreaLightUniformsLib.init()

// The Batcomputer's monitor bank (4.2). Every screen sits on one arc that faces the operator's spot (ARC.centre),
// so the bank curves around the viewer. The middle row has one main screen per project, straight from `projects`;
// a column of two decorative screens flanks it on each side and a row of slim ones runs above it. Screens glow onto
// their bezels, the desk and the floor through one area light per group.
// ponytail: one row of project screens; past ~6 projects the arc wraps too far, so split into two rows then.

const ARC = { radius: 9, centre: [0, 3] as const } // centre is (x, z); the bank sits ~9 m in front of it
const GAP = 0.25
const MAIN = { w: 3, h: 3 / screenLayout.aspect, y: 3.3 }
const SIDE = { w: 2, h: 1.25 }
const TOP = { w: 2.2, h: 0.85 }
const DESK = { y: 1.05, depth: 1.2 }
const GLOW = '#9cc1e4'

// Position and yaw for something at arc angle `a` (radians, right is positive) and radius `r`, facing the arc centre.
const at = (a: number, y: number, r = ARC.radius) => ({
  position: [ARC.centre[0] + r * Math.sin(a), y, ARC.centre[1] - r * Math.cos(a)] as [number, number, number],
  'rotation-y': -a,
})
const span = (w: number) => (w + GAP) / ARC.radius // arc angle one screen takes up

export default function MonitorWall() {
  const invalidate = useThree((s) => s.invalidate)
  // The placeholder textures redraw once the webfonts load; on-demand rendering needs a nudge to show that.
  useEffect(() => void document.fonts.ready.then(() => invalidate()), [invalidate])

  const n = projects.length
  const main = projects.map((p, i) => ({ p, a: (i - (n - 1) / 2) * span(MAIN.w) }))
  const half = (n / 2) * span(MAIN.w) // from the centre to the outer edge of the main row
  const sideA = half + span(SIDE.w) / 2
  const sides = [-1, 1].flatMap((s) => [MAIN.y - SIDE.h / 2 - GAP / 2, MAIN.y + SIDE.h / 2 + GAP / 2].map((y) => ({ a: s * sideA, y })))
  const topCount = Math.max(1, Math.round((2 * half) / span(TOP.w)))
  const topY = MAIN.y + MAIN.h / 2 + GAP + TOP.h / 2
  const tops = Array.from({ length: topCount }, (_, i) => (i - (topCount - 1) / 2) * span(TOP.w))
  const deskA = sideA + span(SIDE.w) / 2 // the desk and backboard run under the whole bank
  const deskR = ARC.radius - 0.6 - DESK.depth / 2
  const backTop = topY + TOP.h / 2 + 0.35

  return (
    <group>
      {main.map(({ p, a }) => (
        <Monitor key={p.id} {...at(a, MAIN.y)} width={MAIN.w} height={MAIN.h} map={screenPlaceholderTexture(p)} />
      ))}
      {sides.map(({ a, y }, i) => (
        <Monitor key={`side${i}`} {...at(a, y)} width={SIDE.w} height={SIDE.h} map={screenDecorTexture(i, SIDE.w / SIDE.h)} />
      ))}
      {tops.map((a, i) => (
        <Monitor key={`top${i}`} {...at(a, topY)} width={TOP.w} height={TOP.h} map={screenDecorTexture(10 + i, TOP.w / TOP.h)} />
      ))}

      {/* backboard the screens hang on, from the rubble to just above the top row */}
      <ArcSlab from={-deskA} to={deskA} r={ARC.radius + 0.25} y={backTop / 2 - 0.5} height={backTop + 1} depth={0.2} color="#0d1014" />
      {/* the console desk in front, with a front panel down into the rubble */}
      <ArcSlab from={-deskA} to={deskA} r={deskR} y={DESK.y} height={0.08} depth={DESK.depth} color="#14171c" />
      <ArcSlab from={-deskA} to={deskA} r={deskR - DESK.depth / 2 + 0.1} y={(DESK.y - 1) / 2} height={DESK.y + 1} depth={0.06} color="#101317" />

      <GlowLight a={0} y={MAIN.y} width={2 * half * ARC.radius} height={MAIN.h + TOP.h} intensity={6} />
      {[-1, 1].map((s) => (
        <GlowLight key={s} a={s * sideA} y={MAIN.y} width={SIDE.w} height={SIDE.h * 2} intensity={4} />
      ))}
    </group>
  )
}

// A slab bent along the arc, built from short straight segments: the desk top, its front panel and the backboard.
type Slab = { from: number; to: number; r: number; y: number; height: number; depth: number; color: string }
function ArcSlab({ from, to, r, y, height, depth, color }: Slab) {
  const segments = Math.ceil(((to - from) * r) / 1.5)
  const step = (to - from) / segments
  const w = step * (r + depth / 2) + 0.02 // the outer edge's chord, slightly overlapping the next segment
  return Array.from({ length: segments }, (_, i) => (
    <mesh key={i} {...at(from + (i + 0.5) * step, y, r)}>
      <boxGeometry args={[w, height, depth]} />
      <meshStandardMaterial color={color} roughness={0.7} metalness={0.4} />
    </mesh>
  ))
}

// An area light on a screen group's face, shining toward the operator: lights bezels, desk, floor and nearby rock.
function GlowLight({ a, y, width, height, intensity }: { a: number; y: number; width: number; height: number; intensity: number }) {
  const ref = useRef<RectAreaLight>(null)
  const { position } = at(a, y, ARC.radius - 0.1) // just in front of the screens, so their own bezels catch it
  useLayoutEffect(() => ref.current!.lookAt(ARC.centre[0], y - 1, ARC.centre[1]), [y])
  return <rectAreaLight ref={ref} position={position} width={width} height={height} color={GLOW} intensity={intensity} />
}
