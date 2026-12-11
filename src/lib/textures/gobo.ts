// Bat-Signal gobo (step 1.17): the spotlight's projection mask, drawn once from the emblem and cached.
// White = light passes; the soft-edged ellipse is the beam and the black bat is its shadow. No file is shipped.
import { CanvasTexture, SRGBColorSpace } from 'three'
import { emblem } from '../emblem.ts'

const SIZE = 512
const RX = SIZE * 0.47 // ellipse half-width
const RY = SIZE * 0.3 // ellipse half-height
const SOFT = 0.82 // gradient starts fading at 82% of the radius
const BAT_WIDTH = SIZE * 0.64
// Emblem bounds inside its 120×64 viewBox (x 3–117, y 4–57).
const BAT = { x: 3, y: 4, w: 114, h: 53 }

function drawGobo() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = SIZE
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = 'black'
  ctx.fillRect(0, 0, SIZE, SIZE)

  ctx.save()
  ctx.translate(SIZE / 2, SIZE / 2)
  ctx.scale(1, RY / RX) // a circular gradient squashed into the ellipse
  const edge = ctx.createRadialGradient(0, 0, RX * SOFT, 0, 0, RX)
  edge.addColorStop(0, 'white')
  edge.addColorStop(1, 'black')
  ctx.fillStyle = edge
  ctx.beginPath()
  ctx.arc(0, 0, RX, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()

  const s = BAT_WIDTH / BAT.w
  ctx.translate(SIZE / 2 - (BAT.x + BAT.w / 2) * s, SIZE / 2 - (BAT.y + BAT.h / 2) * s)
  ctx.scale(s, s)
  ctx.fillStyle = 'black'
  ctx.fill(new Path2D(emblem.path))
  return canvas
}

let cached: CanvasTexture | undefined

export function goboTexture() {
  if (!cached) {
    cached = new CanvasTexture(drawGobo())
    cached.colorSpace = SRGBColorSpace
  }
  return cached
}
