// Soft cloud puff (step 1.18) for drei <Clouds texture={cloudTextureUrl()}>, so drei never fetches its default
// cloud.png from the githack CDN. drei's `texture` prop is a URL, so this returns a cached data: URL.
const SIZE = 256
const GRID = 4 // value-noise lattice cells across the texture at the base octave

// Deterministic pseudo-random lattice (mulberry32), so the puff looks the same on every load.
function lattice(n: number, seed: number) {
  const out = new Float32Array(n * n)
  for (let i = 0; i < out.length; i++) {
    let t = (seed += 0x6d2b79f5)
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    out[i] = ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  return out
}

const smooth = (t: number) => t * t * (3 - 2 * t)

// Smoothly interpolated value noise in [0, 1] over an n×n lattice (wraps outside it).
function noise(v: Float32Array, n: number, x: number, y: number) {
  const xi = Math.floor(x), yi = Math.floor(y)
  const fx = smooth(x - xi), fy = smooth(y - yi)
  const at = (i: number, j: number) => v[((j % n + n) % n) * n + ((i % n + n) % n)]
  const top = at(xi, yi) + (at(xi + 1, yi) - at(xi, yi)) * fx
  const bottom = at(xi, yi + 1) + (at(xi + 1, yi + 1) - at(xi, yi + 1)) * fx
  return top + (bottom - top) * fy
}

function drawCloud() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = SIZE
  const ctx = canvas.getContext('2d')!
  const img = ctx.createImageData(SIZE, SIZE)
  // Each octave is rotated a little so the lattice lines of different octaves never line up (no blocky look).
  const octaves = [1, 2, 4, 8].map((k, i) => ({
    k, amp: 0.5 ** i, v: lattice(GRID * k, 7 + i), cos: Math.cos(i * 0.7), sin: Math.sin(i * 0.7),
  }))
  const norm = octaves.reduce((s, o) => s + o.amp, 0)
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      const u = x / SIZE, w = y / SIZE
      const r = Math.hypot(u - 0.5, w - 0.5) * 2 // 0 at the centre, 1 at the edge
      const falloff = smooth(Math.max(0, 1 - r)) // reaches exactly 0 before the edge: no hard rim
      let n = 0
      for (const o of octaves) {
        const f = GRID * o.k
        n += o.amp * noise(o.v, f, (u * o.cos - w * o.sin) * f + 50, (u * o.sin + w * o.cos) * f + 50)
      }
      const a = falloff * (0.35 + 0.65 * smooth(Math.min(1, Math.max(0, (n / norm - 0.2) * 1.5))))
      const p = (y * SIZE + x) * 4
      img.data[p] = img.data[p + 1] = img.data[p + 2] = 255
      img.data[p + 3] = Math.round(a * 255)
    }
  }
  ctx.putImageData(img, 0, 0)
  return canvas.toDataURL('image/png')
}

let cached: string | undefined

export const cloudTextureUrl = () => (cached ??= drawCloud())
