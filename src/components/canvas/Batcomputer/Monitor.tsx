import type { ThreeElements } from '@react-three/fiber'
import type { Texture } from 'three'

type Props = ThreeElements['group'] & { width: number; height: number; map: Texture }

const BEZEL = 0.09 // metres around the screen
const DEPTH = 0.14

// One Batcomputer monitor (4.2): a dark metal bezel with the screen face just in front of it. The screen is unlit
// and not tone mapped, so it shows its texture at full brightness; its light on the desk, floor and rock comes
// from the wall's area lights.
export default function Monitor({ width, height, map, ...group }: Props) {
  return (
    <group {...group}>
      <mesh position-z={-DEPTH / 2}>
        <boxGeometry args={[width + BEZEL * 2, height + BEZEL * 2, DEPTH]} />
        {/* the faint emissive is the screen's own light bouncing off its frame, which no light in the scene can reach */}
        <meshStandardMaterial color="#1b1f26" roughness={0.5} metalness={0.4} emissive="#9cc1e4" emissiveIntensity={0.06} />
      </mesh>
      <mesh position-z={0.002}>
        <planeGeometry args={[width, height]} />
        <meshBasicMaterial map={map} toneMapped={false} />
      </mesh>
    </group>
  )
}
