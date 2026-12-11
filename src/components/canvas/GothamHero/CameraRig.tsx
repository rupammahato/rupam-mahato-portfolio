import { useFrame } from '@react-three/fiber'
import { useEffect, useRef } from 'react'
import type { PerspectiveCamera } from 'three'
import { useUI } from '../../../store/useUI.ts'

// Hero camera (3.11): rooftop eye, slow idle drift, and damped mouse parallax on desktop (tablets get drift only,
// reduced motion gets neither). The pointer is read from window: the text overlay sits above the canvas.
// The vertical FOV widens on narrow screens so the figure (about 31° right of centre) stays in frame from 4:3 to 21:9.

const EYE = [0, 42, 0] as const
const PITCH = 0.12
const BASE_FOV = 50
const FIGURE_HALF_ANGLE = Math.tan((31 * Math.PI) / 180) // horizontal half-angle the frame must keep
const PARALLAX = { x: 1.2, y: 0.5, yaw: 0.03, pitch: 0.015 }
const DAMP = 2.5 // per second; higher follows the pointer faster

export default function CameraRig() {
  const reducedMotion = useUI((s) => s.reducedMotion)
  const parallax = useUI((s) => s.device === 'desktop' && !s.reducedMotion)
  const target = useRef({ x: 0, y: 0 })
  const now = useRef({ x: 0, y: 0 })

  useEffect(() => {
    if (!parallax) {
      target.current = { x: 0, y: 0 }
      return
    }
    const move = (e: PointerEvent) => {
      target.current = { x: (e.clientX / innerWidth) * 2 - 1, y: (e.clientY / innerHeight) * 2 - 1 }
    }
    addEventListener('pointermove', move, { passive: true })
    return () => removeEventListener('pointermove', move)
  }, [parallax])

  useFrame(({ clock, size, camera: cam }, dt) => {
    const camera = cam as PerspectiveCamera
    const fov = Math.max(BASE_FOV, (2 * Math.atan(FIGURE_HALF_ANGLE / (size.width / size.height)) * 180) / Math.PI)
    if (Math.abs(camera.fov - fov) > 0.01) {
      camera.fov = fov
      camera.updateProjectionMatrix()
    }
    camera.rotation.order = 'YXZ'
    const t = reducedMotion ? 0 : clock.elapsedTime
    const k = 1 - Math.exp(-DAMP * Math.min(dt, 0.1))
    now.current.x += (target.current.x - now.current.x) * k
    now.current.y += (target.current.y - now.current.y) * k
    const p = now.current
    camera.position.set(
      EYE[0] + Math.sin(t * 0.07) * 0.6 + p.x * PARALLAX.x,
      EYE[1] + Math.sin(t * 0.11) * 0.25 - p.y * PARALLAX.y,
      EYE[2],
    )
    camera.rotation.set(PITCH + Math.sin(t * 0.09) * 0.006 + p.y * PARALLAX.pitch, Math.sin(t * 0.05) * 0.012 - p.x * PARALLAX.yaw, 0)
  })
  return null
}
