import { RoundedBox } from '@react-three/drei'
import type { ThreeElements } from '@react-three/fiber'
import { BAND, BRASS, NYLON, POUCH } from './layout.ts'

// One belt pouch (6.1): a padded nylon box hanging off the strap, a lid hinged at its top back edge with a flap
// down the front, and a brass press-stud. The lid lives in its own group pivoting on the hinge, so 6.2 can open it by
// turning that group. Local space: the strap's outer face at z = 0, outward +z.

const { width: W, height: H, depth: D } = POUCH
const BACK = BAND.thickness / 2
const DROP = 0.06 // the pouch hangs a little below the strap's centre line
const LID = { overhang: 0.015, thickness: 0.05, flap: 0.2 }

export default function Pouch(props: ThreeElements['group']) {
  const top = H / 2 - DROP
  return (
    <group {...props}>
      <RoundedBox args={[W, H, D]} radius={0.05} smoothness={3} position={[0, -DROP, BACK + D / 2]}>
        <meshStandardMaterial {...NYLON} />
      </RoundedBox>
      {/* lid, pivoting on the hinge along the top back edge */}
      <group name="lid" position={[0, top, BACK]}>
        <RoundedBox
          args={[W + LID.overhang * 2, LID.thickness, D + LID.overhang * 2]}
          radius={0.02}
          smoothness={2}
          position={[0, LID.thickness / 2, D / 2 + LID.overhang]}
        >
          <meshStandardMaterial {...NYLON} color="#30353d" />
        </RoundedBox>
        <RoundedBox
          args={[W + LID.overhang * 2, LID.flap, LID.thickness]}
          radius={0.02}
          smoothness={2}
          position={[0, LID.thickness - LID.flap / 2, D + LID.overhang + LID.thickness / 2]}
        >
          <meshStandardMaterial {...NYLON} color="#30353d" />
        </RoundedBox>
        <mesh position={[0, LID.thickness - LID.flap + 0.06, D + LID.overhang + LID.thickness + 0.008]} rotation-x={Math.PI / 2}>
          <cylinderGeometry args={[0.032, 0.032, 0.018, 20]} />
          <meshStandardMaterial {...BRASS} />
        </mesh>
      </group>
    </group>
  )
}
