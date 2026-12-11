import { AdditiveBlending, BufferAttribute, BufferGeometry, Color, ShaderMaterial, UniformsLib, UniformsUtils } from 'three'
import { seeded } from '../lib/random.ts'

// GPU rain (3.5): one LineSegments draw call. Each drop is two vertices sharing a random seed; the vertex shader moves
// it down and across (wind) through a box in front of the camera and wraps it, so JS never touches a drop per frame.
// The streak trails up-wind behind the head; drops fade with distance and in fog.

export const RAIN_BOX = [180, 140, 320] // width, height, depth in metres (from 6 m in front of the camera)

export function rainGeometry(count: number) {
  const rand = seeded(7)
  const seeds = new Float32Array(count * 6)
  const ends = new Float32Array(count * 2)
  for (let i = 0; i < count; i++) {
    const s = [rand(), rand(), rand()]
    seeds.set(s, i * 6)
    seeds.set(s, i * 6 + 3)
    ends[i * 2 + 1] = 1
  }
  const g = new BufferGeometry()
  g.setAttribute('position', new BufferAttribute(seeds, 3)) // the seed doubles as position, for bounds only
  g.setAttribute('aEnd', new BufferAttribute(ends, 1))
  return g
}

export function rainMaterial() {
  return new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    fog: true,
    uniforms: UniformsUtils.merge([
      UniformsLib.fog,
      {
        uTime: { value: 0 },
        uBox: { value: RAIN_BOX },
        uSpeed: { value: 26 },
        uWind: { value: 0.22 }, // horizontal metres per metre fallen
        uLength: { value: 1.4 },
        uColor: { value: new Color('#8fa9c4') },
      },
    ]),
    vertexShader: /* glsl */ `
      uniform float uTime; uniform vec3 uBox; uniform float uSpeed; uniform float uWind; uniform float uLength;
      attribute float aEnd;
      varying float vFade;
      #include <fog_pars_vertex>
      void main() {
        vec3 seed = position;
        float fall = mod(seed.y * uBox.y + uTime * uSpeed * (0.85 + 0.3 * seed.z), uBox.y);
        vec3 dir = normalize(vec3(uWind, -1.0, 0.0));
        vec3 p = vec3(seed.x * uBox.x - uBox.x * 0.5, uBox.y * 0.5, -6.0 - seed.z * uBox.z);
        p.x = mod(p.x + uWind * fall + uBox.x * 0.5, uBox.x) - uBox.x * 0.5;
        p.y -= fall;
        p -= dir * uLength * aEnd; // tail vertex
        vec3 world = cameraPosition + p;
        vec4 mvPosition = viewMatrix * vec4(world, 1.0);
        gl_Position = projectionMatrix * mvPosition;
        vFade = (1.0 - smoothstep(60.0, uBox.z, -p.z)) * (1.0 - aEnd * 0.8);
        #include <fog_vertex>
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      varying float vFade;
      #include <fog_pars_fragment>
      void main() {
        gl_FragColor = vec4(uColor * 0.3 * vFade, 1.0);
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`,
  })
}
