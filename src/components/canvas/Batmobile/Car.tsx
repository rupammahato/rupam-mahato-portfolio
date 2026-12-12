import { type ThreeElements, useThree } from '@react-three/fiber'
import { useEffect, useMemo } from 'react'
import {
  BoxGeometry,
  CanvasTexture,
  Color,
  CylinderGeometry,
  LatheGeometry,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  PMREMGenerator,
  Scene,
  Vector2,
} from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { canopyGeometry, hullGeometry, LENGTH, WHEEL } from './carBody.ts'

// The armoured night car on the Experience road (1.25, built in code by your choice). An original design, not any
// film or comic car: a lofted gunmetal hull with wide haunches over big wheels, a smoked-glass canopy, a full-width
// red tail-light bar and two thin headlight slits. Faces +x, origin on the ground under its middle, like the
// placeholder it replaces. Wheels are separate groups named wheel-fl/fr/rl/rr with userData.wheel; Drive spins them
// about their local y (the axle). About 9k triangles, 14 draw calls, no files to download.
//
// Lighting: the road has no environment map, so the car brings its own: a tiny night scene (a dim sky and two warm
// strips like street lamps overhead) baked once to a PMREM and used only by the car's paint, glass and rims, which
// gives the clear-coat something to reflect besides the two lamps Drive moves alongside it.

const PAINT = { color: '#2e343e', metalness: 0.6, roughness: 0.35, clearcoat: 1, clearcoatRoughness: 0.08 }
const GLASS = { color: '#06080b', metalness: 0.9, roughness: 0.06, clearcoat: 1 }
const TAIL = '#ef5b5f'
const HEAD = '#dfe8ff'

function nightEnvironment(gl: ConstructorParameters<typeof PMREMGenerator>[0]) {
  const scene = new Scene()
  scene.background = new Color('#07090d')
  const add = (w: number, d: number, color: string, gain: number, x: number, y: number, z: number) => {
    const m = new Mesh(new PlaneGeometry(w, d), new MeshBasicMaterial({ color: new Color(color).multiplyScalar(gain) }))
    m.position.set(x, y, z)
    m.rotation.x = Math.PI / 2 // facing down
    scene.add(m)
  }
  add(40, 40, '#3a4a66', 0.6, 0, 9, 0) // the city glow in the cloud
  add(30, 0.8, '#ffb15e', 6, 0, 6, 3) // sodium lamps either side, running along the car
  add(30, 0.8, '#ffb15e', 6, 0, 6, -3)
  const pmrem = new PMREMGenerator(gl)
  const env = pmrem.fromScene(scene, 0.02).texture
  pmrem.dispose()
  scene.traverse((o) => {
    if (o instanceof Mesh) {
      o.geometry.dispose()
      o.material.dispose()
    }
  })
  return env
}

// Tyre: a lathe of a rounded tread profile round the axle (local y). Rim: a dished disc with five spokes and a hub
// on its outer face (local +y).
const tyre = new LatheGeometry(
  [
    [0.27, -0.15], [0.33, -0.16], [0.38, -0.15], [0.4, -0.11], [0.4, 0.11], [0.38, 0.15], [0.33, 0.16], [0.27, 0.15],
  ].map(([r, y]) => new Vector2(r, y)),
  32,
)
const rim = mergeGeometries([
  new CylinderGeometry(0.27, 0.27, 0.26, 24, 1, true),
  new CylinderGeometry(0.25, 0.25, 0.02, 24).translate(0, 0.06, 0),
  new CylinderGeometry(0.06, 0.07, 0.08, 12).translate(0, 0.12, 0),
  ...Array.from({ length: 5 }, (_, k) =>
    new BoxGeometry(0.2, 0.04, 0.05).translate(0.13, 0.1, 0).rotateY((k * 2 * Math.PI) / 5),
  ),
])

const wheels = [
  { name: 'wheel-fl', x: WHEEL.x, side: 1 },
  { name: 'wheel-fr', x: WHEEL.x, side: -1 },
  { name: 'wheel-rl', x: -WHEEL.x, side: 1 },
  { name: 'wheel-rr', x: -WHEEL.x, side: -1 },
]

// A soft dark patch on the road under the car, so it sits on the asphalt instead of floating.
function shadowTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const ctx = c.getContext('2d')!
  const g = ctx.createRadialGradient(32, 32, 8, 32, 32, 32)
  g.addColorStop(0, 'rgba(0,0,0,0.85)')
  g.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 64, 64)
  return new CanvasTexture(c)
}

export default function Car(props: ThreeElements['group']) {
  const gl = useThree((s) => s.gl)
  const parts = useMemo(
    () => ({ env: nightEnvironment(gl), hull: hullGeometry(), canopy: canopyGeometry(), shadow: shadowTexture() }),
    [gl],
  )
  useEffect(
    () => () => {
      for (const p of Object.values(parts)) p.dispose()
    },
    [parts],
  )
  const { env } = parts
  const end = LENGTH / 2 + 0.01 // just proud of the flat nose and tail faces

  return (
    <group {...props}>
      <mesh geometry={parts.hull}>
        <meshPhysicalMaterial {...PAINT} envMap={env} />
      </mesh>
      <mesh geometry={parts.canopy}>
        <meshPhysicalMaterial {...GLASS} envMap={env} />
      </mesh>
      {wheels.map((w) => (
        <group
          key={w.name}
          name={w.name}
          userData={{ wheel: true }}
          position={[w.x, WHEEL.r, w.side * WHEEL.z]}
          rotation-x={Math.PI / 2}
        >
          {/* Rotation-x of +π/2 maps local +y to +z; the far side mirrors so its rim faces outwards too, while every
              wheel keeps the same spin axis for Drive. */}
          <group scale-y={w.side}>
            <mesh geometry={tyre}>
              <meshStandardMaterial color="#15171b" roughness={0.85} />
            </mesh>
            <mesh geometry={rim}>
              <meshStandardMaterial color="#6a717d" metalness={1} roughness={0.3} envMap={env} />
            </mesh>
          </group>
        </group>
      ))}
      {/* Tail-light bar across the rear face, with short returns down each end. */}
      <mesh position={[-end, 0.82, 0]}>
        <boxGeometry args={[0.03, 0.05, 1.1]} />
        <meshBasicMaterial color={TAIL} toneMapped={false} />
      </mesh>
      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh position={[-end, 0.76, side * 0.53]}>
            <boxGeometry args={[0.03, 0.14, 0.04]} />
            <meshBasicMaterial color={TAIL} toneMapped={false} />
          </mesh>
          <mesh position={[end, 0.5, side * 0.38]}>
            <boxGeometry args={[0.03, 0.035, 0.3]} />
            <meshBasicMaterial color={HEAD} toneMapped={false} />
          </mesh>
        </group>
      ))}
      <mesh rotation-x={-Math.PI / 2} position-y={0.01} renderOrder={-1}>
        <planeGeometry args={[LENGTH + 1.2, 2.8]} />
        <meshBasicMaterial map={parts.shadow} transparent depthWrite={false} />
      </mesh>
    </group>
  )
}
