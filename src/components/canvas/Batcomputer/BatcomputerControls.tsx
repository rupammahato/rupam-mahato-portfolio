import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { Vector3 } from 'three'
import { projects } from '../../../data/portfolio.ts'
import { useUI } from '../../../store/useUI.ts'
import { closeUp, OVERVIEW } from './layout.ts'

const DAMP = 3 // per second: the fly-in covers ~95 % of the way in one second and settles without overshoot
// Cave entry (4.6, D9): from high in the passage behind the overview, down and forward to the overview.
const ENTRY = { position: new Vector3(-3, 5.5, 17), look: new Vector3(0, 3.2, -6), seconds: 2.4 }
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)
let entered = false // once per page load: scrolling away unmounts the canvas, and coming back must not replay it

// The Batcomputer camera (4.4, 4.6). No user control: it plays the cave entry once, the first time at least half the
// stage is on screen (holding the entry's first pose until then), and afterwards only flies between the overview and
// the selected screen, with frame-rate-independent damping on both its position and the point it looks at. Selecting
// a screen mid-entry cuts the entry short and the damping takes over from wherever the camera is. Selection lives in
// useUI, so the screens (click), the DOM mirror buttons (Enter) and Esc/Back (Projects.tsx) all drive it the same way.
// Nothing here touches scrolling: the page scrolls past the stage as normal.
export default function BatcomputerControls() {
  const selected = useUI((s) => s.selectedProject)
  const skip = useUI((s) => s.reducedMotion) // the scene is off under reduced motion anyway; belt and braces
  const aspect = useThree((s) => s.size.width / s.size.height)
  const canvas = useThree((s) => s.gl.domElement)
  const goal = useMemo(() => {
    const i = projects.findIndex((p) => p.id === selected)
    const pose = i < 0 ? OVERVIEW : closeUp(i, projects.length, aspect)
    return { position: new Vector3(...pose.position), look: new Vector3(...pose.look) }
  }, [selected, aspect])
  const look = useRef(new Vector3(...OVERVIEW.look))
  const entry = useRef(entered || skip ? 1 : -1) // -1 waiting to be seen, 0…1 playing, 1 done

  useEffect(() => {
    if (entry.current === 1) return
    const io = new IntersectionObserver(([e]) => void (e.isIntersecting && entry.current < 0 && (entry.current = 0)), { threshold: 0.5 })
    io.observe(canvas)
    return () => io.disconnect()
  }, [canvas])

  useFrame(({ camera }, dt) => {
    const step = Math.min(dt, 0.1)
    if (entry.current < 1 && !selected) {
      if (entry.current >= 0) entry.current = Math.min(1, entry.current + step / ENTRY.seconds)
      const k = easeInOut(Math.max(0, entry.current))
      camera.position.lerpVectors(ENTRY.position, goal.position, k)
      look.current.lerpVectors(ENTRY.look, goal.look, k)
      camera.lookAt(look.current)
      if (entry.current === 1) entered = true
      return
    }
    if (entry.current < 1) {
      entry.current = 1 // a selection cut the entry short
      entered = true
    }
    const k = 1 - Math.exp(-DAMP * step)
    camera.position.lerp(goal.position, k)
    look.current.lerp(goal.look, k)
    camera.lookAt(look.current)
  })
  return null
}
