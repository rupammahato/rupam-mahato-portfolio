import { useUI, type Device, type Quality } from '../store/useUI.ts'

// Device class per D15 (BUILD_PLAN): phone = shorter side < 600 px, Save-Data or no WebGL2; tablet = coarse pointer;
// desktop = everything else. Quality follows the class; `?quality=high|medium|low` overrides it for testing.

let webgl2: boolean | undefined
const hasWebGL2 = () => {
  if (webgl2 === undefined) {
    const gl = document.createElement('canvas').getContext('webgl2')
    webgl2 = !!gl
    gl?.getExtension('WEBGL_lose_context')?.loseContext()
  }
  return webgl2
}

const qualities: Record<Device, Quality> = { phone: 'low', tablet: 'medium', desktop: 'high' }

function evaluate() {
  const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true
  const webgl = hasWebGL2()
  const device: Device =
    Math.min(innerWidth, innerHeight) < 600 || saveData || !webgl
      ? 'phone'
      : matchMedia('(pointer: coarse)').matches
        ? 'tablet'
        : 'desktop'
  const override = new URLSearchParams(location.search).get('quality')
  const quality = override === 'high' || override === 'medium' || override === 'low' ? override : qualities[device]
  useUI.getState().set({ device, quality, webgl, reducedMotion: matchMedia('(prefers-reduced-motion: reduce)').matches })
}

let started = false
// Idempotent: evaluates now and again on resize, orientation change and motion-preference change.
export function watchCapability() {
  if (started) return
  started = true
  evaluate()
  addEventListener('resize', evaluate, { passive: true })
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', evaluate)
  matchMedia('(pointer: coarse)').addEventListener('change', evaluate)
}

// Phones, reduced motion and no-WebGL get the DOM version only.
export const wants3D = (s: { device: Device; reducedMotion: boolean; webgl: boolean }) =>
  s.device !== 'phone' && !s.reducedMotion && s.webgl
