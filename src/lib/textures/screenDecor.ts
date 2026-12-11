// Decorative Batcomputer side screens (4.2): telemetry with no real content. A faint grid, one or two line traces,
// a bar meter strip and rows of "text" dashes, in the cold fog colour with a rare signal-yellow accent. Seeded, so
// screen n always shows the same thing. No words, so nothing to translate or read aloud.
import { CanvasTexture, SRGBColorSpace } from 'three'
import { seeded } from '../random.ts'
import { token } from '../token.ts'

const cache = new Map<number, CanvasTexture>()

export function screenDecorTexture(seed: number, aspect: number) {
  const key = seed * 100 + Math.round(aspect * 10)
  const hit = cache.get(key)
  if (hit) return hit
  const rand = seeded(seed + 77)
  const W = 512
  const H = Math.round(W / aspect)
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')!
  const cold = token('fog')
  const accent = token('signal')

  ctx.fillStyle = token('surface')
  ctx.fillRect(0, 0, W, H)
  ctx.globalAlpha = 0.12
  ctx.strokeStyle = cold
  for (let x = 0; x <= W; x += W / 16) ctx.strokeRect(x, 0, 0, H)
  for (let y = 0; y <= H; y += W / 16) ctx.strokeRect(0, y, W, 0)
  ctx.globalAlpha = 1

  // line traces across the upper part
  const traces = 1 + Math.floor(rand() * 2)
  for (let t = 0; t < traces; t++) {
    ctx.strokeStyle = t === 1 && rand() < 0.5 ? accent : cold
    ctx.lineWidth = 2
    ctx.beginPath()
    let y = H * (0.2 + rand() * 0.3)
    for (let x = 0; x <= W; x += 8) {
      y = Math.min(H * 0.6, Math.max(H * 0.08, y + (rand() - 0.5) * H * 0.06))
      if (x === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.stroke()
  }

  // bar meters along the bottom left, text dashes along the bottom right
  ctx.fillStyle = cold
  const bars = 10
  for (let i = 0; i < bars; i++) {
    const h = H * (0.05 + rand() * 0.22)
    ctx.globalAlpha = 0.5 + rand() * 0.5
    ctx.fillRect(W * 0.05 + i * W * 0.035, H * 0.93 - h, W * 0.022, h)
  }
  ctx.globalAlpha = 0.55
  for (let row = 0; row < 5; row++) {
    let x = W * 0.5
    const y = H * (0.7 + row * 0.05)
    while (x < W * 0.94) {
      const w = W * (0.02 + rand() * 0.07)
      ctx.fillRect(x, y, Math.min(w, W * 0.94 - x), H * 0.018)
      x += w + W * 0.015
    }
  }
  ctx.globalAlpha = 1

  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  cache.set(key, texture)
  return texture
}
