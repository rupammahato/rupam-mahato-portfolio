import { Color, ShaderMaterial, UniformsLib, UniformsUtils, Vector3, Vector4 } from 'three'
import { LAMP, ROAD } from '../components/canvas/Batmobile/track.ts'

// Road surface (5.1). Unlit: all the light is painted here, so the street needs no real lights. The ribbon's uv is
// (metres across from the centre line, metres along the road), and from that the shader draws wet asphalt, worn
// double-yellow centre lines and white edge lines, concrete sidewalk slabs, and the sodium pool under every lamp,
// placed by the same rule as the lamp posts (track.ts): bay k's lamp at (k + ½)·spacing, right for even k. Puddle
// patches add a bright smear of each lamp stretched along the road, the way wet tarmac reflects it. The car's
// headlights (5.2) are painted the same way, from its nose position in roadCar, and so is the cold floodlight under
// each founding-role checkpoint gate (5.4, roadFounding).

const vertex = /* glsl */ `
  varying vec2 vRoad;
  varying vec2 vGround;
  #include <fog_pars_vertex>
  void main() {
    vRoad = uv;
    vGround = position.xz;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    #include <fog_vertex>
  }
`

const fragment = /* glsl */ `
  uniform float uHalf;
  uniform float uSpacing;
  uniform float uReach;
  uniform vec3 uSodium;
  uniform vec3 uCar; // nose: metres along, metres right of centre, 1 if there is a car
  uniform vec4 uFounding; // metres along of up to four founding gates; far off the road when unused
  varying vec2 vRoad;
  varying vec2 vGround;
  #include <fog_pars_fragment>

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
  }

  void main() {
    float x = vRoad.x, s = vRoad.y, ax = abs(x);
    float walk = step(uHalf, ax);
    float grain = 0.5 * noise(vGround * 1.9) + 0.5 * noise(vGround * 0.27);
    float wet = smoothstep(0.5, 0.72, noise(vGround * 0.09 + 3.1)) * (1.0 - walk);

    // Albedo: dark asphalt (darker still where wet), lighter concrete slabs with joints every 1.5 m, a dark gutter.
    vec3 asphalt = vec3(0.03, 0.032, 0.036) * (0.7 + 0.6 * grain) * (1.0 - 0.35 * wet);
    float joint = smoothstep(0.0, 0.04, fract(s / 1.5)) * smoothstep(0.0, 0.04, 1.0 - fract(s / 1.5));
    vec3 slab = vec3(0.075, 0.075, 0.078) * (0.8 + 0.4 * grain) * (0.6 + 0.4 * joint);
    vec3 albedo = mix(asphalt, slab, walk);
    albedo *= 1.0 - 0.7 * (1.0 - smoothstep(0.0, 0.25, abs(ax - uHalf))); // gutter and curb shadow

    // Markings, worn by traffic: double yellow down the middle, a white line 0.4 m in from each kerb.
    float wear = 0.55 + 0.45 * noise(vec2(s * 0.8, x * 4.0));
    float centre = 1.0 - smoothstep(0.05, 0.07, abs(ax - 0.15));
    float edge = (1.0 - smoothstep(0.06, 0.08, abs(ax - (uHalf - 0.4)))) * (1.0 - walk);
    albedo = mix(albedo, vec3(0.42, 0.3, 0.05), centre * wear);
    albedo = mix(albedo, vec3(0.38, 0.38, 0.36), edge * wear);

    // Light: a faint sky fill, plus each nearby lamp's pool (Gaussian, σ ≈ 4 m), plus its wet streak.
    float k = floor(s / uSpacing);
    float pool = 0.0, streak = 0.0;
    for (int j = -1; j <= 1; j++) {
      float kk = k + float(j);
      float side = mod(kk, 2.0) < 0.5 ? 1.0 : -1.0;
      float dv = s - (kk + 0.5) * uSpacing;
      float du = x - side * uReach;
      pool += exp(-(dv * dv + du * du) / 34.0);
      streak += exp(-du * du / 2.0 - (dv + 5.0) * (dv + 5.0) / 260.0);
    }
    vec3 color = albedo * (vec3(0.3, 0.36, 0.48) + uSodium * 8.0 * pool) + uSodium * 0.22 * streak * wet;

    // Headlights: a cone widening ahead of the car's nose, fading over ~25 m.
    float ds = s - uCar.x;
    float spread = 0.8 + 0.2 * max(ds, 0.0);
    float beam = uCar.z * step(0.0, ds) * smoothstep(0.0, 3.0, ds) * exp(-ds / 22.0)
      * exp(-(x - uCar.y) * (x - uCar.y) / (2.0 * spread * spread));
    color += beam * (albedo * vec3(7.0, 7.4, 8.0) + vec3(0.06, 0.065, 0.07) * wet);

    // Founding gates: a hard-edged band of cold white floodlight across the road and sidewalks under the gate.
    vec4 g = abs(vec4(s) - uFounding);
    float flood = dot(vec4(1.0), 1.0 - smoothstep(vec4(3.0), vec4(5.5), g));
    color += flood * (albedo * vec3(9.0, 10.0, 12.0) + vec3(0.05, 0.06, 0.08) * wet);

    gl_FragColor = vec4(color, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    #include <fog_fragment>
  }
`

export const roadCar = { value: new Vector3(0, 0, 0) } // shared: Drive sets it every frame
// ponytail: four founding gates at most; a data texture if there are ever more.
export const roadFounding = { value: new Vector4(-1e4, -1e4, -1e4, -1e4) } // shared: Checkpoints sets it

export function roadMaterial() {
  const m = new ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    fog: true,
    uniforms: UniformsUtils.merge([
      UniformsLib.fog,
      {
        uHalf: { value: ROAD.half },
        uSpacing: { value: LAMP.spacing },
        uReach: { value: LAMP.reach },
        uSodium: { value: new Color('#ffb15e') },
      },
    ]),
  })
  m.uniforms.uCar = roadCar // shared objects (UniformsUtils.merge would clone them)
  m.uniforms.uFounding = roadFounding
  return m
}
