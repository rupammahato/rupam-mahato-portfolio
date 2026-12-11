import { useFrame, useThree } from '@react-three/fiber'
import { useRef } from 'react'
import { type Group, type Mesh, type PointLight, Vector3 } from 'three'
import { roadCar } from '../../../shaders/road.ts'
import BatmobilePlaceholder from './BatmobilePlaceholder.tsx'
import { frame, LAMP, LENGTH, ROAD } from './track.ts'

// The drive (5.2, D5). Page scroll is the throttle: the section's road track is a tall block with the stage pinned
// inside it (CSS sticky), and how far the stage has travelled down its track is the progress, 0 at the top and 1 at
// the bottom. The car eases towards that point each frame, so it glides on wheel notches and reverses when you scroll
// back, and scrolling itself is untouched: native speed, no hijacking, and the pin lets go where the track ends.

const S = { from: 12, to: LENGTH - 70 } // metres of road driven; stops short of the end so the view never runs out
const LANE = 2.2 // right-hand lane centre, metres right of the centre line
const EASE = 4 // per second
const WHEEL_R = 0.42
const CHASE = { back: 10, up: 3.4, ahead: 14, lookUp: 1, toCentre: 1.2, ease: 5 }

const lanePoint = (s: number, right: number, y = 0) => {
  const { point, side } = frame(s)
  return new Vector3(point.x - side.x * right, y, point.z - side.z * right)
}

// Progress from the DOM: the stage's offset inside its track over the distance it can travel.
function progress(canvas: HTMLElement) {
  const track = canvas.closest('[data-road-track]')
  const stage = track?.firstElementChild
  if (!track || !stage) return 0
  const t = track.getBoundingClientRect()
  const s = stage.getBoundingClientRect()
  const range = t.height - s.height
  return range > 0 ? Math.min(1, Math.max(0, (s.top - t.top) / range)) : 0
}

export default function Drive() {
  const canvas = useThree((s) => s.gl.domElement)
  const car = useRef<Group>(null)
  const lights = useRef<(PointLight | null)[]>([])
  const at = useRef<number | null>(null) // metres along the road the car is at now
  const look = useRef(new Vector3())

  useFrame(({ camera }, dt) => {
    const goal = S.from + (S.to - S.from) * progress(canvas)
    const first = at.current === null
    const prev = at.current ?? goal
    const s = first ? goal : prev + (goal - prev) * (1 - Math.exp(-EASE * Math.min(dt, 0.1)))
    at.current = s

    // Car: on the right lane, nose (+x) along the road; wheels roll by the distance covered.
    const g = car.current!
    const { tangent } = frame(s)
    g.position.copy(lanePoint(s, LANE))
    g.rotation.y = Math.atan2(-tangent.z, tangent.x)
    g.traverse((o) => {
      if (o.userData.wheel) (o as Mesh).rotation.y -= (s - prev) / WHEEL_R
    })
    roadCar.value.set(s + 2.3, LANE, 1) // headlights painted on the road from the nose

    // The two lamps either side of the car light it for real (the road's pools are painted).
    const k = Math.floor((s - LAMP.spacing / 2) / LAMP.spacing)
    for (const [i, kk] of [k, k + 1].entries()) {
      const light = lights.current[i]
      if (!light) continue
      const sign = kk % 2 ? -1 : 1
      light.position.copy(lanePoint((kk + 0.5) * LAMP.spacing, sign * (ROAD.half - 1.8), LAMP.height - 0.4))
    }

    // Chase camera: behind and above on the road itself, so it follows the bends; looking a little ahead of the car.
    const eye = lanePoint(s - CHASE.back, LANE - CHASE.toCentre, CHASE.up)
    const target = lanePoint(s + CHASE.ahead, LANE - CHASE.toCentre, CHASE.lookUp)
    const k2 = first ? 1 : 1 - Math.exp(-CHASE.ease * Math.min(dt, 0.1))
    camera.position.lerp(eye, k2)
    look.current.lerp(target, k2)
    camera.lookAt(look.current)
  })

  return (
    <>
      <group ref={car}>
        <BatmobilePlaceholder />
      </group>
      {[0, 1].map((i) => (
        <pointLight
          key={i}
          ref={(l) => void (lights.current[i] = l)}
          color="#ffb15e"
          intensity={60}
          distance={18}
          decay={1.5}
        />
      ))}
    </>
  )
}
