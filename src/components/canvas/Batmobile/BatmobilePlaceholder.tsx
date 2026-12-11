// Stand-in vehicle for the Experience road (step 1.21) until the licensed GLB arrives (1.25). Faces +X.
// Primitives only: an extruded wedge side profile (low nose, canopy, raised tail), four wheels as separate meshes
// named wheel-fl/fr/rl/rr (userData.wheel) so 5.x can spin them, red emissive tail-lights and dim headlights.
// About 300 triangles. Flagged with userData.placeholder; dev builds show a tag above it.
import { Html } from '@react-three/drei'
import type { ThreeElements } from '@react-three/fiber'
import { Shape } from 'three'

const LENGTH = 4.6 // metres, nose (+X) to tail (−X)
const WIDTH = 1.6 // body width; the wheels sit just outside it
const WHEEL = { r: 0.42, w: 0.36, x: 1.45 }

// Side profile (x along the car, y up), clockwise from the rear bottom.
const PROFILE: [number, number][] = [
  [-2.3, 0.3], [-2.3, 1.2], [-2.0, 1.0], [-0.9, 1.1], [0.1, 1.05], [0.9, 0.78], [2.35, 0.45], [2.3, 0.3],
]

function profileShape() {
  const shape = new Shape()
  shape.moveTo(...PROFILE[0])
  for (const p of PROFILE.slice(1)) shape.lineTo(...p)
  return shape
}
const BODY = profileShape()

const wheels = [
  { name: 'wheel-fl', x: WHEEL.x, z: 1 },
  { name: 'wheel-fr', x: WHEEL.x, z: -1 },
  { name: 'wheel-rl', x: -WHEEL.x, z: 1 },
  { name: 'wheel-rr', x: -WHEEL.x, z: -1 },
]

export default function BatmobilePlaceholder(props: ThreeElements['group']) {
  return (
    <group userData={{ placeholder: true }} {...props}>
      <mesh position-z={-WIDTH / 2}>
        <extrudeGeometry args={[BODY, { depth: WIDTH, bevelEnabled: false }]} />
        <meshStandardMaterial color="#1d222b" metalness={0.4} roughness={0.6} flatShading />
      </mesh>
      {wheels.map((w) => (
        <mesh
          key={w.name}
          name={w.name}
          userData={{ wheel: true }}
          position={[w.x, WHEEL.r, w.z * (WIDTH / 2 + WHEEL.w / 2)]}
          rotation-x={Math.PI / 2}
        >
          <cylinderGeometry args={[WHEEL.r, WHEEL.r, WHEEL.w, 12]} />
          <meshStandardMaterial color="#0b0d12" roughness={0.9} flatShading />
        </mesh>
      ))}
      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh position={[-LENGTH / 2 - 0.01, 0.95, side * 0.55]}>
            <boxGeometry args={[0.04, 0.1, 0.45]} />
            <meshStandardMaterial color="#ef5b5f" emissive="#ef5b5f" emissiveIntensity={3} toneMapped={false} />
          </mesh>
          <mesh position={[LENGTH / 2 + 0.03, 0.4, side * 0.55]}>
            <boxGeometry args={[0.04, 0.06, 0.3]} />
            <meshStandardMaterial color="#e8eaed" emissive="#e8eaed" emissiveIntensity={0.6} />
          </mesh>
        </group>
      ))}
      {import.meta.env.DEV && (
        <Html position={[0, 1.6, 0]} center className="pointer-events-none">
          <span className="rounded-control bg-evidence px-1.5 py-0.5 font-mono text-[10px] font-bold text-night">
            PLACEHOLDER
          </span>
        </Html>
      )}
    </group>
  )
}
