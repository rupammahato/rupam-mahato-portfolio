// Procedural rain ambience (step 1.22, D6): no audio files. Two looped noise beds whose lengths (7.3 s, 11.1 s)
// never line up, so there is no audible loop point, plus randomly scheduled droplet ticks panned across the field.
// start() must be called from a user gesture: the AudioContext is created there, never on load. noise() is shared with thunder.ts.
const VOLUME = 0.5
const FADE = 0.6 // seconds, in and out
const RATE = 44100

export function noise(ctx: BaseAudioContext, seconds: number, brown = false) {
  const n = Math.round(ctx.sampleRate * seconds)
  const fade = Math.round(ctx.sampleRate * 0.05)
  const raw = new Float32Array(n + fade) // 50 ms past the end, blended into the start below
  let last = 0
  let peak = 0
  for (let i = 0; i < raw.length; i++) {
    const white = Math.random() * 2 - 1
    raw[i] = brown ? (last = (last + 0.02 * white) / 1.02) : white
    peak = Math.max(peak, Math.abs(raw[i]))
  }
  // Seamless loop: the first 50 ms fade from the signal's own continuation past the end into the original start,
  // so the sample after the last one (index 0) continues the waveform instead of jumping.
  for (let i = 0; i < fade; i++) {
    const k = i / fade
    raw[i] = raw[i] * k + raw[n + i] * (1 - k)
  }
  const buffer = ctx.createBuffer(1, n, ctx.sampleRate)
  buffer.getChannelData(0).set(raw.subarray(0, n).map((v) => v / peak)) // normalised to ±1
  return buffer
}

function bed(ctx: BaseAudioContext, out: AudioNode, buffer: AudioBuffer, filters: [BiquadFilterType, number][], gain: number) {
  const src = ctx.createBufferSource()
  src.buffer = buffer
  src.loop = true
  let node: AudioNode = src
  for (const [type, frequency] of filters) {
    const f = new BiquadFilterNode(ctx, { type, frequency })
    node.connect(f)
    node = f
  }
  node.connect(new GainNode(ctx, { gain })).connect(out)
  src.start()
  return src
}

// Builds the rain into `out`. dropsUntil(t) keeps the droplet schedule filled up to time t.
function build(ctx: BaseAudioContext, out: AudioNode) {
  bed(ctx, out, noise(ctx, 7.3), [['highpass', 900], ['lowpass', 7000]], 0.12) // hiss
  bed(ctx, out, noise(ctx, 11.1, true), [['lowpass', 500]], 0.35) // rumble
  const tick = ctx.createBuffer(1, Math.round(ctx.sampleRate * 0.03), ctx.sampleRate)
  tick.getChannelData(0).forEach((_, i, d) => (d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.004))))
  let next = ctx.currentTime
  return {
    dropsUntil(t: number) {
      while (next < t) {
        next += 0.012 + Math.random() * 0.06
        const src = new AudioBufferSourceNode(ctx, { buffer: tick })
        src
          .connect(new BiquadFilterNode(ctx, { type: 'bandpass', frequency: 2000 + Math.random() * 4000, Q: 4 }))
          .connect(new StereoPannerNode(ctx, { pan: Math.random() * 1.6 - 0.8 }))
          .connect(new GainNode(ctx, { gain: 0.02 + Math.random() * 0.1 }))
          .connect(out)
        src.start(next)
      }
    },
  }
}

let live: { ctx: AudioContext; master: GainNode; timer: number } | null = null

export function start() {
  if (live) return
  const ctx = new AudioContext()
  const master = new GainNode(ctx, { gain: 0 })
  master.connect(ctx.destination)
  const rain = build(ctx, master)
  master.gain.linearRampToValueAtTime(VOLUME, ctx.currentTime + FADE)
  rain.dropsUntil(ctx.currentTime + 0.3)
  const timer = window.setInterval(() => rain.dropsUntil(ctx.currentTime + 0.3), 100)
  live = { ctx, master, timer }
}

export function stop() {
  if (!live) return
  const { ctx, master, timer } = live
  live = null
  const now = ctx.currentTime
  master.gain.cancelScheduledValues(now)
  master.gain.setValueAtTime(master.gain.value, now)
  master.gain.linearRampToValueAtTime(0, now + FADE)
  window.setTimeout(() => {
    window.clearInterval(timer)
    ctx.close()
  }, FADE * 1000 + 50)
}

export const playing = () => live !== null

// Hidden tab (10.4): suspend the running context and resume it on return, no new gesture needed.
export const pause = (on: boolean) => void (on ? live?.ctx.suspend() : live?.ctx.resume())

// Self-check for the styleguide: renders `seconds` of rain offline (no AudioContext, no gesture needed) at full
// volume and returns the peak sample, so clipping (≥ 1) shows up without listening.
export async function measurePeak(seconds = 4) {
  const ctx = new OfflineAudioContext(2, RATE * seconds, RATE)
  build(ctx, new GainNode(ctx, { gain: VOLUME }).connect(ctx.destination)).dropsUntil(seconds)
  const out = await ctx.startRendering()
  let peak = 0
  for (let c = 0; c < out.numberOfChannels; c++) for (const v of out.getChannelData(c)) peak = Math.max(peak, Math.abs(v))
  return peak
}
