import type { ShaderMaterialParameters } from 'three'

// CRT look for the Batcomputer screens (4.3): slight barrel distortion, scanlines, a soft vignette, a faint rolling
// band and a frame-rate flicker. One strength drives it all: 1 at rest, up to 2 on hover (uHover), down to 0.2 when
// the screen is focused for reading (uActive). Scanlines are in screen space (a 3 px period), so they never moiré on
// small or distant screens and stay crisp during the camera fly-in. Flicker and roll scale with uMotion, which is 0
// under reduced motion. The flicker is ±2.5 % luminance at most, nowhere near the WCAG 2.3.1 flash threshold.
// Shared uTime and uMotion: MonitorWall advances them once per frame.

export const crt = { uTime: { value: 0 }, uMotion: { value: 1 } }

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const fragmentShader = /* glsl */ `
  uniform sampler2D map;
  uniform float uTime, uMotion, uHover, uActive;
  varying vec2 vUv;

  float hash(float n) { return fract(sin(n) * 43758.5453); }

  void main() {
    float k = clamp(1.0 + uHover - uActive * 0.8, 0.2, 2.0);
    vec2 c = vUv - 0.5;
    c *= 1.0 + 0.035 * k * dot(c, c) * 4.0; // barrel: corners pull in by ~3.5 % at rest
    vec2 uv = c + 0.5;
    if (any(lessThan(uv, vec2(0.0))) || any(greaterThan(uv, vec2(1.0)))) {
      gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0);
      return;
    }
    float chroma = 0.0012 * uHover; // a hint of colour fringing only while hovered
    vec3 col = vec3(texture2D(map, uv + vec2(chroma, 0.0)).r, texture2D(map, uv).g, texture2D(map, uv - vec2(chroma, 0.0)).b);

    col *= 1.0 - 0.14 * k * (0.5 + 0.5 * sin(gl_FragCoord.y * 2.0944)); // scanlines, 3 px period
    col *= 1.0 - 0.45 * k * dot(c, c); // vignette
    float roll = 1.0 - smoothstep(0.0, 0.06, abs(fract(uv.y + uTime * 0.12) - 0.5));
    col *= 1.0 + uMotion * k * (0.04 * roll + 0.025 * (hash(floor(uTime * 24.0)) - 0.5));

    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }
`

// Parameters for one screen's material: map, hover and focus are per screen, time and motion are shared.
export const crtParams = (): ShaderMaterialParameters => ({
  uniforms: { map: { value: null }, uHover: { value: 0 }, uActive: { value: 0 }, ...crt },
  vertexShader,
  fragmentShader,
  toneMapped: false,
})
