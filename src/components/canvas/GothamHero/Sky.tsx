import { BackSide, Color } from 'three'
import { flash } from './flash.ts'

// Night sky dome (3.4): a city-glow band on the horizon fading up to near-black. The horizon colour equals the fog
// colour, so the far city dissolves into the sky with no seam.
export const FOG = '#151a22'

const uniforms = {
  uHorizon: { value: new Color(FOG) },
  uGlow: { value: new Color('#2e251d') }, // sodium light pollution just above the skyline
  uZenith: { value: new Color('#06080c') },
  uFlash: flash,
}

export default function Sky() {
  return (
    <mesh scale={2000} renderOrder={-1}>
      <sphereGeometry args={[1, 32, 16]} />
      <shaderMaterial
        side={BackSide}
        depthWrite={false}
        uniforms={uniforms}
        vertexShader={/* glsl */ `
          varying vec3 vDir;
          void main() {
            vDir = normalize(position);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }`}
        fragmentShader={/* glsl */ `
          uniform vec3 uHorizon; uniform vec3 uGlow; uniform vec3 uZenith; uniform float uFlash;
          varying vec3 vDir;
          void main() {
            float h = max(vDir.y, 0.0);
            vec3 c = mix(uHorizon, uGlow, smoothstep(0.0, 0.025, h));
            c = mix(c, uZenith, smoothstep(0.02, 0.22, h));
            c += vec3(0.5, 0.56, 0.75) * uFlash * (0.5 + 0.5 * (1.0 - h));
            gl_FragColor = vec4(c, 1.0);
            #include <colorspace_fragment>
          }`}
      />
    </mesh>
  )
}
