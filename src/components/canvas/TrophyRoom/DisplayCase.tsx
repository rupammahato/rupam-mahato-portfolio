import { type ThreeElements, useFrame } from '@react-three/fiber'
import { useEffect, useRef, useState } from 'react'
import { BoxGeometry, type MeshBasicMaterial, Object3D, type SpotLight } from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { glassMaterial } from '../../../shaders/glass.ts'

// One display case (7.1–7.3): a dark stone plinth, a glass vitrine on it with slim gunmetal corner posts, a velvet
// riser inside holding the trophy (its children, 7.2), and a lamp cap whose spotlight shines down into the case.
// The lamp rests dormant, just enough to find the case in the dark, and fades up while the case is `lit` (7.3).
// Pointing at the case or clicking it calls onSelect. Origin at the plinth's foot.

const PLINTH = { width: 0.9, height: 1.05, depth: 0.9 }
const GLASS = { width: 0.8, height: 0.95, depth: 0.8 }
const CAP = 0.07
const RISER = { width: 0.38, height: 0.12 }
const POST = 0.022
const LAMP = { dormant: 2.5, lit: 45 } // spotlight intensity at rest and lit
const LENS = { dormant: 0.35, lit: 1 }
const EASE = 6 // per second

const STONE = { color: '#2c3038', roughness: 0.55, metalness: 0 }
const GUNMETAL = { color: '#5a606a', roughness: 0.42, metalness: 1 }
const VELVET = { color: '#3a1d24', roughness: 0.95, metalness: 0 }

// shared by every case
const glass = glassMaterial()
const posts = mergeGeometries(
  [-1, 1].flatMap((sx) =>
    [-1, 1].map((sz) =>
      new BoxGeometry(POST, GLASS.height, POST).translate((sx * (GLASS.width - POST)) / 2, 0, (sz * (GLASS.depth - POST)) / 2),
    ),
  ),
)

type Props = ThreeElements['group'] & { lit: boolean; onSelect: () => void }

export default function DisplayCase({ children, lit, onSelect, ...props }: Props) {
  const lamp = useRef<SpotLight>(null)
  const lens = useRef<MeshBasicMaterial>(null)
  useFrame((_, dt) => {
    const k = 1 - Math.exp(-EASE * Math.min(dt, 0.1))
    lamp.current!.intensity += ((lit ? LAMP.lit : LAMP.dormant) - lamp.current!.intensity) * k
    lens.current!.opacity += ((lit ? LENS.lit : LENS.dormant) - lens.current!.opacity) * k
  })
  useEffect(() => () => void (document.body.style.cursor = ''), []) // don't leave a pointer cursor behind on unmount
  const [target] = useState(() => new Object3D()) // the lamp's aim, on the riser; a target only counts in the scene
  const top = PLINTH.height + GLASS.height
  return (
    <group
      {...props}
      onPointerOver={(e) => {
        e.stopPropagation()
        document.body.style.cursor = 'pointer'
        onSelect()
      }}
      onPointerOut={() => void (document.body.style.cursor = '')}
      onClick={(e) => {
        e.stopPropagation()
        onSelect()
      }}
    >
      <mesh position-y={PLINTH.height / 2}>
        <boxGeometry args={[PLINTH.width, PLINTH.height, PLINTH.depth]} />
        <meshStandardMaterial {...STONE} />
      </mesh>
      <mesh position-y={PLINTH.height + RISER.height / 2}>
        <boxGeometry args={[RISER.width, RISER.height, RISER.width]} />
        <meshStandardMaterial {...VELVET} />
      </mesh>
      <group position-y={PLINTH.height + RISER.height}>{children}</group>
      <mesh position-y={PLINTH.height + GLASS.height / 2} material={glass}>
        <boxGeometry args={[GLASS.width, GLASS.height, GLASS.depth]} />
      </mesh>
      <mesh geometry={posts} position-y={PLINTH.height + GLASS.height / 2}>
        <meshStandardMaterial {...GUNMETAL} />
      </mesh>
      <mesh position-y={top + CAP / 2}>
        <boxGeometry args={[PLINTH.width, CAP, PLINTH.depth]} />
        <meshStandardMaterial {...GUNMETAL} />
      </mesh>
      {/* the lamp's lens under the cap, glowing faintly */}
      <mesh position-y={top - 0.004} rotation-x={Math.PI / 2}>
        <circleGeometry args={[0.07, 24]} />
        <meshBasicMaterial ref={lens} color="#ffe2b8" transparent opacity={LENS.dormant} />
      </mesh>
      <primitive object={target} position={[0, PLINTH.height + RISER.height, 0]} />
      <spotLight
        ref={lamp}
        position={[0, top - 0.02, 0]}
        target={target}
        angle={0.55}
        penumbra={0.6}
        distance={2.4}
        decay={2}
        color="#ffd9a8"
        intensity={LAMP.dormant}
      />
    </group>
  )
}
