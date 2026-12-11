import type { WebGLProgramParametersWithUniforms } from 'three'

// Cape wind (3.9): a vertex-shader wobble patched into a standard material with onBeforeCompile. Two crossing sine
// waves push the cloth back and forth; the shoulders (top) stay put and the hem moves most. Shared uTime: advance it
// once per frame (Rooftop does). Works on any cape mesh, so it carries over to the realistic figure (1.24).

export const capeWind = { uTime: { value: 0 } }

const TOP = 0.9 // height of the cape's collar in the figure's local space
const AMP = 0.07 // hem sway, metres

export function applyCapeWind(shader: WebGLProgramParametersWithUniforms) {
  shader.uniforms.uTime = capeWind.uTime
  shader.vertexShader = shader.vertexShader
    .replace('#include <common>', '#include <common>\nuniform float uTime;')
    .replace(
      '#include <begin_vertex>',
      /* glsl */ `#include <begin_vertex>
      float hem = 1.0 - clamp(position.y / ${TOP.toFixed(2)}, 0.0, 1.0);
      float wave = sin(uTime * 1.7 + position.y * 3.1 + position.x * 2.3) + 0.5 * sin(uTime * 2.9 - position.x * 4.0);
      transformed.z += wave * ${AMP.toFixed(3)} * hem * hem;
      transformed.x += sin(uTime * 1.1 + position.y * 2.0) * ${(AMP * 0.4).toFixed(3)} * hem;`,
    )
}
