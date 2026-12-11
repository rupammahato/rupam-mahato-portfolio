import { useFrame } from '@react-three/fiber'
import { useEffect, useState } from 'react'
import { SRGBColorSpace, TextureLoader, type Texture } from 'three'
import { projects, type Project } from '../../../data/portfolio.ts'
import { screenDecorTexture } from '../../../lib/textures/screenDecor.ts'
import { screenPlaceholderTexture } from '../../../lib/textures/screenPlaceholder.ts'
import { crt } from '../../../shaders/crt.ts'
import { useUI } from '../../../store/useUI.ts'
import Monitor from './Monitor.tsx'
import { ARC, at, DESK, GAP, MAIN, mainAngle, SIDE, span, TOP } from './layout.ts'

// The Batcomputer's monitor bank (4.2). The middle row has one main screen per project, straight from `projects`;
// a column of two decorative screens flanks it on each side and a row of slim ones runs above it (layout.ts places
// them). Screens glow onto the desk, the floor and the rock through a point light in front of each screen group.
// Project screens are selectable (4.4): hover or the keyboard mirror's focus lights one up, a click flies to it.
// ponytail: one row of project screens; past ~6 projects the arc wraps too far, so split into two rows then.

const GLOW = '#9cc1e4'

// The project's screenshot once it has loaded, the "no signal" placeholder until then (and for good if the file isn't
// in public/screens yet: same build-time list the DOM cards use). Loaded by hand rather than with useTexture, so the
// cave never waits on a 250 KB image.
function useScreen(p: Project) {
  const [map, setMap] = useState<Texture>(() => screenPlaceholderTexture(p))
  useEffect(() => {
    if (!__SCREENS__.includes(p.screenshot)) return
    let live = true
    new TextureLoader().load(p.screenshot, (t) => {
      t.colorSpace = SRGBColorSpace
      t.anisotropy = 8 // the curved bank views most screens at an angle; keeps their text sharp
      if (live) setMap(t)
      else t.dispose()
    })
    return () => void (live = false)
  }, [p])
  return map
}

function ProjectScreen({ p, ...props }: { p: Project } & Omit<Parameters<typeof Monitor>[0], 'map'>) {
  return <Monitor {...props} map={useScreen(p)} />
}

export default function MonitorWall() {
  const motion = useUI((s) => !s.reducedMotion)
  const selected = useUI((s) => s.selectedProject)
  const focused = useUI((s) => s.focusedProject)
  const set = useUI((s) => s.set)
  useFrame((_, dt) => {
    crt.uTime.value += Math.min(dt, 0.1)
    crt.uMotion.value = motion ? 1 : 0
  })

  const n = projects.length
  const main = projects.map((p, i) => ({ p, a: mainAngle(i, n) }))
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
        <ProjectScreen
          key={p.id}
          p={p}
          {...at(a, MAIN.y)}
          width={MAIN.w}
          height={MAIN.h}
          active={selected === p.id}
          highlight={focused === p.id}
          onSelect={() => set({ selectedProject: p.id })}
        />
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

      {[...main.map(({ a }) => a), -sideA, sideA].map((a) => (
        <pointLight key={a} {...at(a, MAIN.y - 0.7, ARC.radius - 1.4)} color={GLOW} intensity={5} distance={14} decay={2} />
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
