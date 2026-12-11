import { Color, ShaderMaterial, UniformsLib, UniformsUtils } from 'three'
import { flash } from '../components/canvas/GothamHero/flash.ts'

// Facade shader for the City InstancedMesh (3.3). Every building face gets a grid of windows (one per 3 m bay and
// 3.6 m floor) from its world position, so sizes are true to scale whatever the box size. Whether a window is lit,
// its colour (sodium or cool white), brightness and flicker all come from a hash of (building seed, face, cell): no
// texture, no tiling. Lit share falls with distance, and far windows fade to their average glow to avoid shimmer.
// Lit windows are brighter than 1.0 (HDR), which is what makes only them (and other emissive things) bloom (3.8).

const vertex = /* glsl */ `
  attribute float aSeed;
  varying vec3 vWorld;
  varying vec3 vNormal;
  varying float vSeed;
  varying float vTop;
  #include <fog_pars_vertex>
  void main() {
    vec4 world = modelMatrix * instanceMatrix * vec4(position, 1.0);
    vWorld = world.xyz;
    vNormal = normalize(mat3(instanceMatrix) * normal);
    vSeed = aSeed;
    vTop = instanceMatrix[1][1]; // building height (scale y, base at 0)
    vec4 mvPosition = viewMatrix * world;
    gl_Position = projectionMatrix * mvPosition;
    #include <fog_vertex>
  }
`

const fragment = /* glsl */ `
  uniform float uTime;
  uniform vec3 uFacade;
  uniform vec3 uWarm;
  uniform vec3 uCool;
  uniform float uLit;
  uniform float uFlash;
  varying vec3 vWorld;
  varying vec3 vNormal;
  varying float vSeed;
  varying float vTop;
  #include <fog_pars_fragment>

  float hash(vec3 p) {
    p = fract(p * vec3(0.1031, 0.1030, 0.0973));
    p += dot(p, p.yxz + 33.33);
    return fract((p.x + p.y) * p.z);
  }

  void main() {
    vec3 n = normalize(vNormal);
    float dist = length(vWorld - cameraPosition);
    // Facade base: near-night, a little lighter toward the top (sky glow), varied per building.
    vec3 color = uFacade * (0.7 + 0.6 * vSeed) * (0.75 + 0.35 * clamp(vWorld.y / 200.0, 0.0, 1.0));
    // Lightning: roofs (facing the sky) catch it; walls facing us barely do, so the city silhouettes against the sky.
    color += vec3(0.55, 0.62, 0.8) * uFlash * (0.012 + 0.15 * max(n.y, 0.0));

    if (abs(n.y) < 0.5) {
      float face = n.x > 0.5 ? 1.0 : n.x < -0.5 ? 2.0 : n.z > 0.5 ? 3.0 : 4.0;
      float u = abs(n.x) > 0.5 ? vWorld.z : vWorld.x;
      vec2 cell = floor(vec2(u / 3.0, vWorld.y / 3.6));
      vec2 local = fract(vec2(u / 3.0, vWorld.y / 3.6));
      vec3 id = vec3(cell, vSeed * 997.0 + face * 13.0);
      float h1 = hash(id);
      float h2 = hash(id + 17.1);
      float h3 = hash(id + 41.7);

      // Some buildings are mostly dark, some busy; fewer windows lit far away.
      float share = uLit * (0.4 + 1.2 * fract(vSeed * 7.13)) * mix(1.0, 0.55, smoothstep(250.0, 900.0, dist));
      float lit = step(h1, share);
      // No windows in the top 2 m (parapet) or the ground floor's first metre.
      float inFacade = step(1.0, vWorld.y) * step(vWorld.y, vTop - 2.0);
      vec2 frame = step(vec2(0.18, 0.22), local) * step(local, vec2(0.82, 0.78));
      float window = frame.x * frame.y * inFacade;

      vec3 tint = mix(uWarm, uCool, step(0.72, h2));
      float bright = 0.7 + 2.2 * h3 * h3 * h3; // a few windows go well past 1.0 and bloom
      // About 3% of lit windows flicker: a fluorescent tube that drops out now and then.
      float flick = h3 > 0.97 ? step(0.25, hash(vec3(floor(uTime * (4.0 + 6.0 * h2)), id.xy))) : 1.0;
      vec3 glow = tint * bright * flick;

      vec3 near = mix(color, glow, window * lit);
      // Far away a window is a pixel or less: blend to the face's average glow instead of aliasing.
      vec3 far = color + tint * 0.6 * share * 0.36 * inFacade;
      color = mix(near, far, smoothstep(450.0, 900.0, dist));
      // Unlit glass is a touch lighter than wall, so dark windows still read up close.
      color += uFacade * 0.25 * window * (1.0 - lit) * (1.0 - smoothstep(150.0, 400.0, dist));
    }

    gl_FragColor = vec4(color, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    #include <fog_fragment>
  }
`

export const windowsTime = { value: 0 } // shared by every City's material: advance it once per frame

export function windowsMaterial() {
  const m = new ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    fog: true,
    uniforms: UniformsUtils.merge([
      UniformsLib.fog,
      {
        uFacade: { value: new Color('#11161f') },
        uWarm: { value: new Color('#ffb347') },
        uCool: { value: new Color('#cfdcef') },
        uLit: { value: 0.3 },
      },
    ]),
  })
  m.uniforms.uFlash = flash // shared objects (UniformsUtils.merge would clone them)
  m.uniforms.uTime = windowsTime
  return m
}
