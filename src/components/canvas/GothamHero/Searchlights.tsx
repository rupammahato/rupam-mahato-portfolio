import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { AdditiveBlending, CylinderGeometry, type Group, ShaderMaterial } from 'three'

// Distant searchlights (3.7): three cheap additive cones (no lights, no shadows) far out in the city, each sweeping
// slowly on its own rhythm. Kept faint and cool so they never upstage the Bat-Signal. One draw call each.

const LENGTH = 520
const geometry = new CylinderGeometry(4, 34, LENGTH, 24, 1, true).translate(0, LENGTH / 2, 0) // base at the origin

const material = new ShaderMaterial({
  transparent: true,
  depthWrite: false,
  blending: AdditiveBlending,
  uniforms: { uStrength: { value: 0.035 } },
  vertexShader: /* glsl */ `
    varying float vAlong;
    varying float vFacing;
    void main() {
      vAlong = position.y / ${LENGTH.toFixed(1)};
      vec4 mv = modelViewMatrix * vec4(position, 1.0);
      vec3 n = normalize(normalMatrix * normal);
      vFacing = abs(dot(n, normalize(-mv.xyz))); // bright through the middle of the cone, soft at its edges
      gl_Position = projectionMatrix * mv;
    }`,
  fragmentShader: /* glsl */ `
    uniform float uStrength;
    varying float vAlong;
    varying float vFacing;
    void main() {
      float a = uStrength * pow(1.0 - vAlong, 1.6) * vFacing * vFacing;
      gl_FragColor = vec4(vec3(0.78, 0.86, 1.0) * a, 1.0);
      #include <colorspace_fragment>
    }`,
})

const LIGHTS = [
  { position: [-420, 30, -720], speed: 0.11, phase: 0, swing: 0.55, lean: 0.25 },
  { position: [300, 40, -840], speed: 0.083, phase: 2.1, swing: 0.5, lean: -0.2 },
  { position: [-60, 35, -980], speed: 0.067, phase: 4.4, swing: 0.35, lean: 0.35 }, // leans left, clear of the signal
] as const

export default function Searchlights() {
  const refs = useRef<(Group | null)[]>([])
  const lights = useMemo(() => LIGHTS, [])
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    lights.forEach((l, i) => {
      const g = refs.current[i]
      if (!g) return
      g.rotation.z = l.lean + Math.sin(t * l.speed * Math.PI * 2 * 0.25 + l.phase) * l.swing
      g.rotation.x = -0.25 + Math.sin(t * l.speed * 1.3 + l.phase) * 0.12
    })
  })
  return (
    <>
      {lights.map((l, i) => (
        <group
          key={i}
          position={l.position as unknown as [number, number, number]}
          ref={(g) => {
            refs.current[i] = g
          }}
        >
          <mesh geometry={geometry} material={material} frustumCulled={false} />
        </group>
      ))}
    </>
  )
}
