import { useFrame } from '@react-three/fiber'
import { useEffect, useRef } from 'react'
import type { HemisphereLight } from 'three'
import { useUI } from '../../../store/useUI.ts'
import { flash } from './flash.ts'

// Lightning (3.10): every 8–20 s a double flicker (strike, dip, re-strike, decay) lights the clouds, rooftop and
// figure through a hemisphere light, and the facades and sky through the shared `flash` uniform. Two pulses in
// about 0.6 s, then nothing for at least 8 s: well inside WCAG 2.3.1 (no more than 3 flashes in any second).
// Each strike dispatches `lightning` on window ({ distance: 0 near … 1 far }) for the thunder (10.4).
// Off under reduced motion.

// Flash envelope: [seconds after the strike, brightness 0–1]; linear in between.
const PULSE: [number, number][] = [
  [0, 0], [0.04, 1], [0.1, 0.25], [0.16, 0.05], [0.24, 0.85], [0.3, 0.4], [0.6, 0],
]
const envelope = (t: number) => {
  for (let i = 1; i < PULSE.length; i++) {
    const [t1, v1] = PULSE[i]
    const [t0, v0] = PULSE[i - 1]
    if (t <= t1) return v0 + ((v1 - v0) * (t - t0)) / (t1 - t0)
  }
  return 0
}
const MIN_GAP = 8
const nextGap = () => MIN_GAP + Math.random() * 12
const PEAK = 7 // hemisphere intensity at full flash

export default function Lightning() {
  const reducedMotion = useUI((s) => s.reducedMotion)
  const light = useRef<HemisphereLight>(null)
  const state = useRef({ next: -1, start: -Infinity, strength: 1 }) // next < 0: schedule on the first frame

  const strike = (now: number) => {
    const distance = Math.random()
    state.current = { next: now + nextGap(), start: now, strength: 1 - distance * 0.55 }
    dispatchEvent(new CustomEvent('lightning', { detail: { distance } }))
  }

  useFrame(({ clock }) => {
    const now = clock.elapsedTime
    const s = state.current
    if (s.next < 0) s.next = now + 3 + Math.random() * 5
    if (!reducedMotion && now >= s.next) strike(now)
    const v = envelope(now - s.start) * s.strength
    flash.value = v
    if (light.current) light.current.intensity = v * PEAK
  })

  // Dev-only trigger for scripted checks: the next frame strikes.
  useEffect(() => {
    if (!import.meta.env.DEV) return
    const w = window as unknown as { __lightning?: () => void }
    w.__lightning = () => {
      state.current.next = 0.001
    }
    return () => {
      delete w.__lightning
    }
  }, [])

  return <hemisphereLight ref={light} args={['#c9d6ff', '#1a1f2a', 0]} />
}
