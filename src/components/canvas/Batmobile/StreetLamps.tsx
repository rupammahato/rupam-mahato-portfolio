import { useLayoutEffect, useMemo, useRef } from 'react'
import {
  AdditiveBlending,
  BoxGeometry,
  ConeGeometry,
  CylinderGeometry,
  type InstancedMesh,
  Object3D,
  ShaderMaterial,
} from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { frame, LAMP, lamps, ROAD } from './track.ts'

// Street lamps (5.1): three InstancedMeshes for every lamp on the road (posts, lit heads, light cones), so three
// draw calls however long the road. No real lights: the pools on the road are painted by the road shader, and the
// cone is a faint additive volume fading towards the ground, the way rain-filled air shows a lamp's beam.
// Local space: the post at the origin, the arm reaching out along +x over the road.

const ARM = 2.4 // how far the head hangs out over the road
const KERB = 0.6 // post set back from the kerb

const POST = mergeGeometries([
  new CylinderGeometry(0.07, 0.11, LAMP.height, 8).translate(0, LAMP.height / 2, 0),
  new BoxGeometry(ARM, 0.08, 0.08).translate(ARM / 2, LAMP.height - 0.1, 0),
  new BoxGeometry(0.75, 0.16, 0.34).translate(ARM, LAMP.height - 0.2, 0), // the lamp housing
])
const BULB = new BoxGeometry(0.6, 0.03, 0.26).translate(ARM, LAMP.height - 0.29, 0)
const CONE = new ConeGeometry(3.4, LAMP.height - 0.3, 24, 1, true).translate(ARM, (LAMP.height - 0.3) / 2, 0)

const glow = new ShaderMaterial({
  transparent: true,
  depthWrite: false,
  blending: AdditiveBlending,
  vertexShader: /* glsl */ `
    varying float vUp;
    varying float vFade;
    void main() {
      vUp = uv.y; // 0 at the ground, 1 at the lamp
      vec4 mv = modelViewMatrix * instanceMatrix * vec4(position, 1.0);
      vFade = exp(-0.012 * -mv.z); // faint with distance, like the fog
      gl_Position = projectionMatrix * mv;
    }
  `,
  fragmentShader: /* glsl */ `
    varying float vUp;
    varying float vFade;
    void main() { gl_FragColor = vec4(vec3(1.0, 0.69, 0.37) * 0.09 * pow(vUp, 1.6) * vFade, 1.0); }
  `,
})

export default function StreetLamps() {
  const posts = useRef<InstancedMesh>(null)
  const bulbs = useRef<InstancedMesh>(null)
  const cones = useRef<InstancedMesh>(null)
  const matrices = useMemo(() => {
    const o = new Object3D()
    return lamps.map(({ s, sign }) => {
      const { point, side } = frame(s)
      const out = ROAD.half + KERB
      o.position.set(point.x - side.x * sign * out, 0.15, point.z - side.z * sign * out) // right for sign +1
      // local +x must point back across the road: towards +side for a lamp on the right, −side on the left
      o.rotation.set(0, Math.atan2(-side.z * sign, side.x * sign), 0)
      o.updateMatrix()
      return o.matrix.clone()
    })
  }, [])

  useLayoutEffect(() => {
    for (const mesh of [posts.current!, bulbs.current!, cones.current!]) {
      matrices.forEach((m, i) => mesh.setMatrixAt(i, m))
      mesh.instanceMatrix.needsUpdate = true
      mesh.computeBoundingSphere()
    }
  }, [matrices])

  return (
    <>
      <instancedMesh ref={posts} args={[POST, undefined, lamps.length]}>
        <meshStandardMaterial color="#2a2e35" roughness={0.6} metalness={0.5} />
      </instancedMesh>
      <instancedMesh ref={bulbs} args={[BULB, undefined, lamps.length]}>
        <meshBasicMaterial color={[6, 3.6, 1.6]} /> {/* HDR: past white, so it reads as a light source */}
      </instancedMesh>
      <instancedMesh ref={cones} args={[CONE, glow, lamps.length]} />
    </>
  )
}
