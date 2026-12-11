import { useFrame, useThree } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { Vector3 } from 'three'
import { projects } from '../../../data/portfolio.ts'
import { useUI } from '../../../store/useUI.ts'
import { closeUp, OVERVIEW } from './layout.ts'

const DAMP = 3 // per second: the fly-in covers ~95 % of the way in one second and settles without overshoot

// The Batcomputer camera (4.4): no user control, it only flies between the overview and the selected screen, with
// frame-rate-independent damping on both its position and the point it looks at. Selection lives in useUI, so the
// screens (click), the DOM mirror buttons (Enter) and Esc/Back (Projects.tsx) all drive it the same way.
export default function BatcomputerControls() {
  const selected = useUI((s) => s.selectedProject)
  const aspect = useThree((s) => s.size.width / s.size.height)
  const goal = useMemo(() => {
    const i = projects.findIndex((p) => p.id === selected)
    const pose = i < 0 ? OVERVIEW : closeUp(i, projects.length, aspect)
    return { position: new Vector3(...pose.position), look: new Vector3(...pose.look) }
  }, [selected, aspect])
  const look = useRef(new Vector3(...OVERVIEW.look))

  useFrame(({ camera }, dt) => {
    const k = 1 - Math.exp(-DAMP * Math.min(dt, 0.1))
    camera.position.lerp(goal.position, k)
    look.current.lerp(goal.look, k)
    camera.lookAt(look.current)
  })
  return null
}
