import { useFrame } from '@react-three/fiber'
import { capeWind } from '../../../shaders/cape.ts'
import FigurePlaceholder from './FigurePlaceholder.tsx'

// Our rooftop (3.9): the roof we stand on (eye 2 m above it), a parapet 12 m ahead that frames the lower third,
// a water tower and vents, all from primitives, plus the placeholder figure crouched on the parapet, right of
// centre, so the text overlay keeps the left. Near-black, lit only by the sky fill, so it reads as silhouette.

const ROOF_Y = 40
const PARAPET = { z: -12, height: 1.1, depth: 0.5 }
const FIGURE = [6.4, ROOF_Y + PARAPET.height, PARAPET.z] as const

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
      {/* the figure crouches on the parapet, looking out over the city (its back to us) */}
      <FigurePlaceholder position={FIGURE as unknown as [number, number, number]} rotation-y={Math.PI} />
    </group>
  )
}
