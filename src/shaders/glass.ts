import { DoubleSide, ShaderMaterial } from 'three'

// Cheap display-case glass (7.1), instead of costly transmission: an unlit, mostly clear panel that brightens
// towards grazing angles (fresnel), with the bright rim thick glass shows along its cut edges (from the box's
// per-face UVs) and two soft diagonal reflection streaks fixed in world space, so they slide across the panes as
// the camera moves. depthWrite off, so whatever is inside the case (and the far panes) shows through.

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormal, vView, vWorld;
  void main() {
    vUv = uv;
    vec4 world = modelMatrix * vec4(position, 1.0);
    vWorld = world.xyz;
    vec4 view = viewMatrix * world;
    vView = -view.xyz;
    vNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * view;
  }
`

const fragmentShader = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormal, vView, vWorld;
  void main() {
    float facing = abs(dot(normalize(vNormal), normalize(vView)));
    float fresnel = pow(1.0 - facing, 3.0);
    vec2 e = min(vUv, 1.0 - vUv);
    float edge = 1.0 - smoothstep(0.0, 0.025, min(e.x, e.y));
    float s = fract((vWorld.x * 0.8 + vWorld.y * 0.55) * 0.9);
    float streak = smoothstep(0.0, 0.05, s) * (1.0 - smoothstep(0.05, 0.16, s)) + 0.5 * smoothstep(0.3, 0.33, s) * (1.0 - smoothstep(0.33, 0.37, s));
    vec3 tint = vec3(0.62, 0.74, 0.82);
    float a = 0.035 + 0.45 * fresnel + 0.08 * streak + 0.45 * edge;
    gl_FragColor = vec4(tint * (0.5 + 0.9 * edge + 0.4 * streak), clamp(a, 0.0, 0.85));
    #include <colorspace_fragment>
  }
`

export const glassMaterial = () =>
  new ShaderMaterial({ vertexShader, fragmentShader, transparent: true, depthWrite: false, side: DoubleSide })
