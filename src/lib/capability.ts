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
const tiers: Quality[] = ['low', 'medium', 'high']

// Adaptive quality (11.3): the device class sets a ceiling; the canvases' performance monitors shed tiers below it
// when frames drop and win them back when there is headroom. After 3 reversals (down then up, or up then down) the
// tier stays put, so it can't ping-pong. A `?quality=` override pins the tier (no adapting).
let ceiling: Quality = 'low'
let shed = 0
let pinned = false
let lastStep = 0
let reversals = 0
const applyQuality = () => useUI.getState().set({ quality: tiers[Math.max(0, tiers.indexOf(ceiling) - shed)] })
export function adaptQuality(step: 1 | -1) {
  const next = Math.min(tiers.indexOf(ceiling), Math.max(0, shed - step))
  if (pinned || reversals >= 3 || next === shed) return // already at the floor/ceiling: not a change, not a reversal
  if (lastStep && step !== lastStep) reversals++
  lastStep = step
  shed = next
  applyQuality()
}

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
  pinned = override === 'high' || override === 'medium' || override === 'low'
  ceiling = pinned ? (override as Quality) : qualities[device]
  useUI.getState().set({ device, webgl, reducedMotion: matchMedia('(prefers-reduced-motion: reduce)').matches })
  applyQuality()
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
