import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from 'three'

// Belt strap surface (6.1): tactical nylon webbing drawn on a canvas, so nothing is downloaded. Fine weave across the
// strap, slightly irregular, and a row of stitches near each edge. u runs along the strap and tiles; v runs across it.
// Used as the colour map (multiplied by the material colour) and as the bump map, so the stitches stand proud.
let cached: CanvasTexture | null = null

export function strapTexture() {
  if (cached) return cached
  const W = 256
  const H = 128
  const c = document.createElement('canvas')
  c.width = W
  c.height = H
  const g = c.getContext('2d')!
  g.fillStyle = '#9a9a9a'
  g.fillRect(0, 0, W, H)
  // Weave: alternating light and dark threads, two directions, with a little jitter so it doesn't look printed.
  for (let x = 0; x < W; x += 2) {
    g.fillStyle = `rgba(255,255,255,${0.06 + 0.06 * Math.sin(x * 1.7)})`
    g.fillRect(x, 0, 1, H)
  }
  for (let y = 0; y < H; y += 3) {
    g.fillStyle = `rgba(0,0,0,${0.1 + 0.05 * Math.sin(y * 2.3)})`
    g.fillRect(0, y, W, 1)
  }
  // Stitching: short dashes 10 px in from each edge, lighter thread.
  g.fillStyle = 'rgba(255,255,255,0.75)'
  for (const y of [11, H - 13]) for (let x = 2; x < W; x += 12) g.fillRect(x, y, 7, 2)
  // Edge binding: a darker band along both edges.
  g.fillStyle = 'rgba(0,0,0,0.35)'
  g.fillRect(0, 0, W, 5)
  g.fillRect(0, H - 5, W, 5)
  cached = new CanvasTexture(c)
  cached.wrapS = RepeatWrapping
  cached.colorSpace = SRGBColorSpace
  cached.anisotropy = 8
  return cached
}
