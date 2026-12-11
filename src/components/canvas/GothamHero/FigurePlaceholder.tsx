// Stand-in for the caped figure crouched on the ledge (step 1.20) until the realistic original figure (1.24).
// Primitives only: an extruded front silhouette of a crouched body wrapped in a cape with a pointed hem, a low-poly
// head and two cowl ears. About 250 triangles. Flagged with userData.placeholder; dev builds show a tag above it.
import { Html } from '@react-three/drei'
import type { ThreeElements } from '@react-three/fiber'
import { Shape } from 'three'
import { applyCapeWind } from '../../../shaders/cape.ts'

const DEPTH = 0.55 // extrusion depth (front to back), metres; the figure is about 1.5 m tall crouched
const COLOR = '#0b0d12' // flat, near-night so it reads as a silhouette against the lit sky

// Right half of the front silhouette, from the neck down to the centre of the hem; mirrored for the left half.
// Hunched shoulders rise above the neck so the head sits low between them: that is what reads as a crouch.
const HALF: [number, number][] = [
  [0.12, 1.2], [0.36, 1.28], [0.52, 1.18], [0.62, 0.95], [0.77, 0.55], [0.95, 0.12],
  [0.78, 0.2], [0.64, 0], [0.47, 0.15], [0.3, 0.02], [0.14, 0.13], [0, 0.04],
]

function capeShape() {
  const pts = [...HALF, ...HALF.slice(0, -1).reverse().map(([x, y]) => [-x, y] as [number, number])]
  const shape = new Shape()
  shape.moveTo(...pts[0])
  for (const p of pts.slice(1)) shape.lineTo(...p)
  return shape
}
const CAPE = capeShape()

export default function FigurePlaceholder(props: ThreeElements['group']) {
  return (
    <group userData={{ placeholder: true }} {...props}>
      <mesh position-z={-DEPTH / 2}>
        <extrudeGeometry args={[CAPE, { depth: DEPTH, bevelEnabled: false, steps: 1 }]} />
        <meshStandardMaterial color={COLOR} roughness={1} flatShading onBeforeCompile={applyCapeWind} />
      </mesh>
      <mesh position={[0, 1.33, 0.12]}>
        <icosahedronGeometry args={[0.17, 1]} />
        <meshStandardMaterial color={COLOR} roughness={1} flatShading />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * 0.085, 1.51, 0.12]} rotation-z={side * -0.18}>
          <coneGeometry args={[0.045, 0.17, 4]} />
          <meshStandardMaterial color={COLOR} roughness={1} flatShading />
        </mesh>
      ))}
      {import.meta.env.DEV && (
        <Html position={[0, 1.8, 0]} center className="pointer-events-none">
          <span className="rounded-control bg-evidence px-1.5 py-0.5 font-mono text-[10px] font-bold text-night">
            PLACEHOLDER
          </span>
        </Html>
      )}
    </group>
  )
}
