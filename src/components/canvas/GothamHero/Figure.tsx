import type { ThreeElements } from '@react-three/fiber'
import { useMemo } from 'react'
import { BufferGeometry, DoubleSide, Float32BufferAttribute, Quaternion, Vector3 } from 'three'
import { applyCapeWind } from '../../../shaders/cape.ts'

// The caped figure crouched on the parapet (1.24, built in code rather than from a GLB). An original vigilante, not
// anyone's likeness: a dark tactical suit, a cowl with two short ears, and a heavy cloth cape. Deep crouch, left knee
// raised with the forearm across it, right knee lower, head forward over the drop. Local space: origin on the parapet
// top, the figure facing +z, metres; about 1.15 m to the ear tips. Shaped for hero distance (≈130 px tall).
//
// Visibility: Rooftop gives it a cold rim light from behind (as we see it) to outline the cape and cowl against the
// dark city; the signal lamp's warm light picks out the side facing us. Albedos are dark grey, not
// black: near-black PBR renders as a hole.

const SUIT = { color: '#3b414d', roughness: 0.5, metalness: 0.2 } // wet, lightly armoured
const CAPE = { color: '#353a45', roughness: 0.5, metalness: 0 } // heavy cloth, rain-soaked

type V3 = [number, number, number]

// A capsule between two joints: one limb segment.
function Limb({ from, to, r }: { from: V3; to: V3; r: number }) {
  const { position, quaternion, length } = useMemo(() => {
    const a = new Vector3(...from)
    const b = new Vector3(...to)
    const dir = b.clone().sub(a)
    return {
      position: a.clone().add(b).multiplyScalar(0.5),
      quaternion: new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), dir.clone().normalize()),
      length: dir.length(),
    }
  }, [from, to])
  return (
    <mesh position={position} quaternion={quaternion}>
      <capsuleGeometry args={[r, length, 4, 10]} />
      <meshStandardMaterial {...SUIT} />
    </mesh>
  )
}

function Blob({ at, scale, rotation }: { at: V3; scale: V3; rotation?: V3 }) {
  return (
    <mesh position={at} scale={scale} rotation={rotation}>
      <sphereGeometry args={[1, 18, 14]} />
      <meshStandardMaterial {...SUIT} />
    </mesh>
  )
}

// Joints of the pose: a deep crouch, hips down near the heels, torso tipped 45° forward over the knees.
const J = {
  hip: { l: [0.11, 0.36, -0.12] as V3, r: [-0.11, 0.36, -0.12] as V3 },
  knee: { l: [0.2, 0.55, 0.3] as V3, r: [-0.24, 0.42, 0.22] as V3 },
  ankle: { l: [0.16, 0.1, 0.14] as V3, r: [-0.16, 0.13, -0.06] as V3 }, // right heel raised
  shoulder: { l: [0.22, 0.78, 0.22] as V3, r: [-0.22, 0.78, 0.22] as V3 },
  elbow: { l: [0.27, 0.56, 0.38] as V3, r: [-0.3, 0.55, 0.3] as V3 },
  wrist: { l: [0.1, 0.56, 0.58] as V3, r: [-0.24, 0.3, 0.4] as V3 }, // left forearm across the knee, right hand low
  head: [0, 0.95, 0.38] as V3,
}

// The cape: a sheet hung from a yoke round the shoulders, wrapping the back and both sides (φ = 0 is the middle of
// the back), bulging over the hunched spine, and settling on the ledge. Folds deepen towards the hem, and the hem is uneven.
function capeGeometry() {
  const S = 56
  const T = 36
  const WRAP = (112 * Math.PI) / 180
  const pos: number[] = []
  for (let j = 0; j <= T; j++) {
    const t = j / T
    const ease = (u: number) => Math.sin((Math.min(t, u) / u) * (Math.PI / 2)) // 0 → 1 by t = u
    // from a collar round the neck, over the shoulders, then spreading over the arms and the hunched back
    const rx = 0.08 + 0.18 * ease(0.14) + 0.18 * ease(0.6)
    const rz = 0.07 + 0.08 * ease(0.14) + 0.24 * ease(0.45)
    const cz = 0.27 - 0.29 * t
    for (let i = 0; i <= S; i++) {
      const phi = ((i / S) * 2 - 1) * WRAP
      const back = Math.max(0, Math.cos(phi)) ** 3
      const yEnd = 0.02 - 0.05 * back + 0.03 * Math.sin(phi * 11 + 0.7) * t
      const fold = 1 + 0.09 * t ** 1.4 * Math.sin(phi * 7 + 1.3 * Math.sin(phi * 3))
      const x = rx * fold * Math.sin(phi)
      const z = cz - rz * fold * Math.cos(phi)
      const y = 0.9 + (yEnd - 0.9) * t ** 1.2
      pos.push(x, y, z)
    }
  }
  const index: number[] = []
  for (let j = 0; j < T; j++)
    for (let i = 0; i < S; i++) {
      const a = j * (S + 1) + i
      const b = a + S + 1
      index.push(a, b, a + 1, b, b + 1, a + 1)
    }
  const g = new BufferGeometry()
  g.setAttribute('position', new Float32BufferAttribute(pos, 3))
  g.setIndex(index)
  g.computeVertexNormals()
  return g
}

export default function Figure(props: ThreeElements['group']) {
  const cape = useMemo(() => capeGeometry(), [])
  return (
    <group {...props}>
      {/* legs */}
      {(['l', 'r'] as const).map((s) => (
        <group key={s}>
          <Limb from={J.hip[s]} to={J.knee[s]} r={0.085} />
          <Limb from={J.knee[s]} to={J.ankle[s]} r={0.06} />
          <Limb from={J.ankle[s]} to={[J.ankle[s][0], 0.05, J.ankle[s][2] + 0.16]} r={0.05} /> {/* boot */}
          <Limb from={J.shoulder[s]} to={J.elbow[s]} r={0.058} />
          <Limb from={J.elbow[s]} to={J.wrist[s]} r={0.048} />
          <Blob at={J.wrist[s]} scale={[0.045, 0.06, 0.05]} /> {/* gloved hand */}
        </group>
      ))}
      {/* pelvis, torso leaning far forward, neck */}
      <Blob at={[0, 0.38, -0.1]} scale={[0.16, 0.1, 0.12]} />
      <Blob at={[0, 0.6, 0.07]} scale={[0.2, 0.28, 0.14]} rotation={[0.78, 0, 0]} /> {/* torso, tipped forward */}
      <Blob at={[0, 0.77, 0.2]} scale={[0.27, 0.1, 0.13]} rotation={[0.5, 0, 0]} /> {/* shoulders */}
      <Limb from={[0, 0.8, 0.26]} to={J.head} r={0.06} /> {/* neck */}
      {/* head in a cowl, two short ears */}
      <Blob at={J.head} scale={[0.082, 0.1, 0.095]} rotation={[0.25, 0, 0]} />
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * 0.045, 1.07, 0.36]} rotation={[-0.1, 0, side * -0.14]}>
          <coneGeometry args={[0.018, 0.07, 8]} />
          <meshStandardMaterial {...SUIT} />
        </mesh>
      ))}
      <mesh geometry={cape}>
        <meshStandardMaterial {...CAPE} side={DoubleSide} onBeforeCompile={applyCapeWind} />
      </mesh>
    </group>
  )
}
