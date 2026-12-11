import { useFrame } from '@react-three/fiber'
import { Object3D } from 'three'
import { capeWind } from '../../../shaders/cape.ts'
import { LAMP } from './BatSignal.tsx'
import Figure from './Figure.tsx'

// Our rooftop (3.9): the roof we stand on (eye 2 m above it), a parapet 12 m ahead that frames the lower third,
// a water tower and vents, all from primitives, plus the caped figure (1.24) crouched on the parapet, right of
// centre, so the text overlay keeps the left. The roof is near-black, lit only by the sky fill; the figure gets its
// own cold rim light so it stands out against the dark city.

const ROOF_Y = 40
const PARAPET = { z: -12, height: 1.1, depth: 0.5 }
// A stone corner pier rising from the parapet: the figure crouches on top, so its head and shoulders break the
// skyline against the glowing sky instead of sinking into the dark buildings behind.
const PIER = { x: 6.4, width: 1.1, height: 1.0, depth: 1.0 }
const PIER_TOP = ROOF_Y + PARAPET.height + 0.12 + PIER.height + 0.08
const FIGURE = [PIER.x, PIER_TOP, PARAPET.z] as const
const FIGURE_TURN = Math.PI + 0.95 // side-on to us, watching the signal: a crouch reads best in profile
const FIGURE_SCALE = 1.25 // a touch larger than life (≈1.3 m crouched) so it holds the frame at 12 m
// Two lights of its own. Key: warm spill from the signal lamp beside it, on the side towards us. Rim: cold, from
// beyond the parapet roughly opposite the camera, outlining the cowl, shoulders and cape. Both are narrow cones cut
// off just past the figure, so neither pools on the roof or the parapet.
const RIM = [FIGURE[0] + 1.7, FIGURE[1] + 1.9, FIGURE[2] - 3.4] as const
const rimTarget = new Object3D()
rimTarget.position.set(FIGURE[0], FIGURE[1] + 0.75, FIGURE[2])

const DARK = '#0e1117'

function WaterTower(props: { position: [number, number, number]; scale?: number }) {
  return (
    <group {...props}>
      {[-1, 1].flatMap((x) =>
        [-1, 1].map((z) => (
          <mesh key={`${x}${z}`} position={[x * 1.5, 2, z * 1.5]}>
            <boxGeometry args={[0.22, 4, 0.22]} />
            <meshStandardMaterial color={DARK} roughness={0.9} />
          </mesh>
        )),
      )}
      <mesh position-y={5.9}>
        <cylinderGeometry args={[2.3, 2.3, 3.8, 20]} />
        <meshStandardMaterial color="#141820" roughness={0.85} />
      </mesh>
      <mesh position-y={8.5}>
        <coneGeometry args={[2.5, 1.4, 20]} />
        <meshStandardMaterial color={DARK} roughness={0.85} />
      </mesh>
    </group>
  )
}

export default function Rooftop() {
  useFrame(({ clock }) => {
    capeWind.uTime.value = clock.elapsedTime
  })
  return (
    <group>
      {/* roof slab */}
      <mesh position={[0, ROOF_Y - 0.25, -3]} receiveShadow>
        <boxGeometry args={[70, 0.5, 18]} />
        <meshStandardMaterial color="#0c0f14" roughness={0.35} metalness={0.3} /> {/* wet */}
      </mesh>
      {/* parapet with a coping stone */}
      <mesh position={[0, ROOF_Y + PARAPET.height / 2, PARAPET.z]}>
        <boxGeometry args={[70, PARAPET.height, PARAPET.depth]} />
        <meshStandardMaterial color={DARK} roughness={0.95} />
      </mesh>
      <mesh position={[0, ROOF_Y + PARAPET.height + 0.06, PARAPET.z]}>
        <boxGeometry args={[70, 0.12, PARAPET.depth + 0.14]} />
        <meshStandardMaterial color="#161a22" roughness={0.8} />
      </mesh>
      <WaterTower position={[-12.5, ROOF_Y, -10.8]} scale={0.7} />
      {/* vents and an access hatch */}
      <mesh position={[-6, ROOF_Y + 0.45, -6]}>
        <boxGeometry args={[1.6, 0.9, 1.2]} />
        <meshStandardMaterial color={DARK} roughness={0.9} />
      </mesh>
      {[-9.5, 12].map((x) => (
        <mesh key={x} position={[x, ROOF_Y + 0.6, -8]}>
          <cylinderGeometry args={[0.35, 0.35, 1.2, 12]} />
          <meshStandardMaterial color={DARK} roughness={0.7} metalness={0.4} />
        </mesh>
      ))}
      <mesh position={[PIER.x, ROOF_Y + PARAPET.height + PIER.height / 2, PARAPET.z]}>
        <boxGeometry args={[PIER.width, PIER.height + 0.12, PIER.depth]} />
        <meshStandardMaterial color={DARK} roughness={0.95} />
      </mesh>
      <mesh position={[PIER.x, PIER_TOP - 0.04, PARAPET.z]}>
        <boxGeometry args={[PIER.width + 0.14, 0.08, PIER.depth + 0.14]} />
        <meshStandardMaterial color="#161a22" roughness={0.8} />
      </mesh>
      <Figure position={FIGURE as unknown as [number, number, number]} rotation-y={FIGURE_TURN} scale={FIGURE_SCALE} />
      <primitive object={rimTarget} />
      <spotLight
        position={RIM as unknown as [number, number, number]}
        target={rimTarget}
        color="#a9c4ec"
        intensity={300}
        distance={6.2} // ends just past the figure, so it doesn't pool on the roof behind
        decay={2}
        angle={0.32}
        penumbra={0.7}
      />
      <spotLight
        position={[LAMP.x, LAMP.y + 0.9, LAMP.z]}
        target={rimTarget}
        color="#ffd6a3"
        intensity={80}
        distance={7}
        decay={2}
        angle={0.22}
        penumbra={0.8}
      />
    </group>
  )
}
