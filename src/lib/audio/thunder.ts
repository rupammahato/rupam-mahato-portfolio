// Procedural thunder (step 1.23): a one-shot crack plus a long low rumble, different every time. No audio files.
// play(distance) is for lightning sync: 0 = overhead (sharp crack, loud, almost no delay), 1 = far (no crack,
// softer muffled rumble, up to ~3 s after the flash). Call it only after a user gesture (sound toggle on).
import { noise } from './rain.ts'

const LEVEL = { crack: 0.8, rumble: 1.8 }
// Random noise excerpts and swells can stack, so every strike ends in a soft limiter: out = CEIL·tanh(in/CEIL).
// CEIL stays below the rain's quietest offline peak (≈0.396) + 6 dB ≈ 0.79, so no strike can clip or pass that.
const CEIL = 0.75
const SOFT = Float32Array.from({ length: 1025 }, (_, i) => CEIL * Math.tanh((i / 512 - 1) * 2 / CEIL)) // input ±2

const buffers = new WeakMap<BaseAudioContext, { white: AudioBuffer; brown: AudioBuffer }>()
const pool = (ctx: BaseAudioContext) => {
  let b = buffers.get(ctx)
  if (!b) buffers.set(ctx, (b = { white: noise(ctx, 1), brown: noise(ctx, 12, true) }))
  return b
}

// An envelope as a value curve: a quick attack, a few random swells, then decay to silence.
function envelope(points: number, attack: number, swells: number, decay: number) {
  const bumps = Array.from({ length: swells }, () => ({ at: Math.random(), size: 0.3 + Math.random() * 0.7 }))
  return Float32Array.from({ length: points }, (_, i) => {
    const x = i / (points - 1)
    const rise = Math.min(1, x / attack)
    const swell = bumps.reduce((s, b) => s + b.size * Math.exp(-(((x - b.at) / 0.08) ** 2)), 0.5)
    return rise * Math.min(1, swell) * (1 - x) ** decay
  })
}

// Schedules one strike into `out` and returns when it ends (context time).
function strike(ctx: BaseAudioContext, out: AudioNode, distance: number) {
  const d = Math.min(1, Math.max(0, distance))
  const { white, brown } = pool(ctx)
  const bus = new GainNode(ctx, { gain: 0.5 }) // maps ±2 into the shaper's ±1 input range
  bus.connect(new WaveShaperNode(ctx, { curve: SOFT, oversample: '2x' })).connect(out)
  const start = ctx.currentTime + d * 3 + 0.05 + Math.random() * 0.35 // sound lags the flash with distance
  const length = 3 + Math.random() * 4 + d * 2

  if (d < 0.7) {
    const crackLength = 0.15 + Math.random() * 0.3
    const src = new AudioBufferSourceNode(ctx, { buffer: white })
    const gain = new GainNode(ctx, { gain: 0 })
    gain.gain.setValueCurveAtTime(envelope(32, 0.02, 1, 6).map((v) => v * LEVEL.crack * (1 - d / 0.7)), start, crackLength)
    src
      .connect(new BiquadFilterNode(ctx, { type: 'highpass', frequency: 300 + Math.random() * 500 }))
      .connect(new BiquadFilterNode(ctx, { type: 'lowpass', frequency: 9000 - d * 7000 }))
      .connect(gain)
      .connect(bus)
    src.start(start, Math.random() * (white.duration - crackLength), crackLength)
  }

  const src = new AudioBufferSourceNode(ctx, { buffer: brown })
  const gain = new GainNode(ctx, { gain: 0 })
  const env = envelope(128, 0.03 + Math.random() * 0.12 + d * 0.2, 2 + Math.floor(Math.random() * 4), 1.5 + Math.random())
  gain.gain.setValueCurveAtTime(env.map((v) => v * LEVEL.rumble * (1 - d * 0.5)), start, length)
  src
    .connect(new BiquadFilterNode(ctx, { type: 'lowpass', frequency: 260 - d * 140 + Math.random() * 80 }))
    .connect(gain)
    .connect(bus)
  src.start(start, Math.random() * (brown.duration - length), length)
  return start + length
}

let live: AudioContext | undefined

export function play(distance = 0.3) {
  live ??= new AudioContext()
  if (live.state === 'suspended') live.resume()
  strike(live, live.destination, distance)
}

// Hidden tab (10.4): a strike still rolling when the tab is hidden pauses with it.
export const pause = (on: boolean) => void (on ? live?.suspend() : live?.resume())

// Self-check for the styleguide: renders `trials` strikes offline at `distance` and returns each one's peak and
// length, so variation and headroom can be read without listening.
export async function measure(trials = 5, distance = 0) {
  const rate = 44100
  const results: { peak: number; seconds: number }[] = []
  for (let i = 0; i < trials; i++) {
    const ctx = new OfflineAudioContext(1, rate * 12, rate)
    const end = strike(ctx, ctx.destination, distance)
    const data = (await ctx.startRendering()).getChannelData(0)
    results.push({ peak: data.reduce((m, v) => Math.max(m, Math.abs(v)), 0), seconds: end })
  }
  return results
}
