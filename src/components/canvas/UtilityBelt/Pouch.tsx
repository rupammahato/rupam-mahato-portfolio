import { RoundedBox } from '@react-three/drei'
import { type ThreeElements, useFrame } from '@react-three/fiber'
import { useEffect, useRef, useState } from 'react'
import type { Group } from 'three'
import { BAND, BRASS, NYLON, POUCH } from './layout.ts'

// One belt pouch (6.1, 6.2): a padded nylon box hanging off the strap, a lid hinged at its top back edge with a flap
// down the front, and a brass press-stud. The lid lives in its own group pivoting on the hinge: open, it swings up and
// back; hovered, it lifts a little (a peek); the angle is damped towards its goal each frame. Click selects. Local
// space: the strap's outer face at z = 0, outward +z.

const { width: W, height: H, depth: D } = POUCH
const BACK = BAND.thickness / 2
const DROP = 0.06 // the pouch hangs a little below the strap's centre line
const LID = { overhang: 0.015, thickness: 0.05, flap: 0.2 }
const ANGLE = { open: -1.95, peek: -0.4 } // radians about the hinge: negative swings the front up and back
const EASE = 9 // per second

type Props = ThreeElements['group'] & { open: boolean; onSelect: () => void }

export default function Pouch({ open, onSelect, ...props }: Props) {
  const top = H / 2 - DROP
  const lid = useRef<Group>(null)
  const [hovered, setHovered] = useState(false)

  useFrame((_, dt) => {
    const goal = open ? ANGLE.open : hovered ? ANGLE.peek : 0
    const l = lid.current!
    l.rotation.x += (goal - l.rotation.x) * (1 - Math.exp(-EASE * Math.min(dt, 0.1)))
  })
  useEffect(() => () => void (document.body.style.cursor = ''), []) // don't leave a pointer cursor behind on unmount

  return (
    <group
      {...props}
      onPointerOver={(e) => {
        e.stopPropagation()
        setHovered(true)
        document.body.style.cursor = 'pointer'
      }}
      onPointerOut={() => {
        setHovered(false)
        document.body.style.cursor = ''
      }}
      onClick={(e) => {
        e.stopPropagation()
        onSelect()
      }}
    >
      <RoundedBox args={[W, H, D]} radius={0.05} smoothness={3} position={[0, -DROP, BACK + D / 2]}>
        <meshStandardMaterial {...NYLON} />
      </RoundedBox>
      {/* lid, pivoting on the hinge along the top back edge */}
      <group ref={lid} name="lid" position={[0, top, BACK]}>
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
