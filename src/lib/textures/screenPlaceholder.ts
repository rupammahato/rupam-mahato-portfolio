// "NO SIGNAL / CLASSIFIED" screen for a project without a screenshot yet (step 1.19), as a canvas texture for the
// Batcomputer monitors. ScreenPlaceholder.tsx is its DOM twin: both use the layout numbers in screenLayout.
import { CanvasTexture, SRGBColorSpace } from 'three'
import type { Project } from '../../data/portfolio.ts'
import { ui } from '../../data/portfolio.ts'
import { token } from '../token.ts'

// Sizes are fractions of the screen width; positions are fractions of width (x) and height (y). 16:10.
export const screenLayout = {
  aspect: 16 / 10,
  pad: 0.045,
  status: { size: 0.026, y: 0.09 },
  title: { size: 0.06, y: 0.44, maxWidth: 0.8, lineHeight: 1.15 },
  stamp: { size: 0.03, y: 0.72, rotate: -6, spacing: 0.25 },
  id: { size: 0.02, y: 0.93 },
  scanline: 0.004, // line period
}

const WIDTH = 1024
const L = screenLayout

function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number) {
  const lines: string[] = []
  let line = ''
  for (const word of text.split(' ')) {
    const next = line ? `${line} ${word}` : word
    if (line && ctx.measureText(next).width > maxWidth) {
      lines.push(line)
      line = word
    } else line = next
  }
  return [...lines, line]
}

function draw(canvas: HTMLCanvasElement, { id, title }: Pick<Project, 'id' | 'title'>) {
  const W = canvas.width
  const H = canvas.height
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = token('surface')
  ctx.fillRect(0, 0, W, H)
  ctx.fillStyle = 'rgba(0,0,0,0.3)'
  for (let y = 0; y < H; y += W * L.scanline) ctx.fillRect(0, y, W, (W * L.scanline) / 2)

  ctx.textBaseline = 'middle'
  const x = W * L.pad
  const status = W * L.status.size
  ctx.fillStyle = token('evidence')
  ctx.beginPath()
  ctx.arc(x + status * 0.3, H * L.status.y, status * 0.3, 0, Math.PI * 2)
  ctx.fill()
  ctx.font = `600 ${status}px "JetBrains Mono", monospace`
  ctx.fillText(ui.placeholder.noSignal.toUpperCase(), x + status, H * L.status.y)

  const size = W * L.title.size
  ctx.font = `800 ${size}px Montserrat, sans-serif`
  ctx.fillStyle = token('text')
  ctx.textAlign = 'center'
  const lines = wrap(ctx, title.toUpperCase(), W * L.title.maxWidth)
  const step = size * L.title.lineHeight
  lines.forEach((line, i) => ctx.fillText(line, W / 2, H * L.title.y + (i - (lines.length - 1) / 2) * step))

  const stamp = W * L.stamp.size
  ctx.save()
  ctx.translate(W / 2, H * L.stamp.y)
  ctx.rotate((L.stamp.rotate * Math.PI) / 180)
  ctx.font = `700 ${stamp}px "JetBrains Mono", monospace`
  ctx.letterSpacing = `${stamp * L.stamp.spacing}px`
  const label = ui.placeholder.redacted.toUpperCase()
  const w = ctx.measureText(label).width + stamp * 1.2
  ctx.strokeStyle = ctx.fillStyle = token('signal')
  ctx.lineWidth = stamp * 0.12
  ctx.strokeRect(-w / 2, -stamp, w, stamp * 2)
  ctx.fillText(label, stamp * L.stamp.spacing * 0.5, 0) // letter spacing trails the last glyph; recentre
  ctx.restore()

  ctx.textAlign = 'left'
  ctx.letterSpacing = '0px'
  ctx.font = `400 ${W * L.id.size}px "JetBrains Mono", monospace`
  ctx.fillStyle = token('muted')
  ctx.fillText(id, x, H * L.id.y)
}

const cache = new Map<string, CanvasTexture>()

// One cached texture per project. Redrawn once the webfonts are ready, so the first frame may use a fallback font.
export function screenPlaceholderTexture(project: Pick<Project, 'id' | 'title'>) {
  let texture = cache.get(project.id)
  if (!texture) {
    const canvas = document.createElement('canvas')
    canvas.width = WIDTH
    canvas.height = Math.round(WIDTH / L.aspect)
    draw(canvas, project)
    const t = (texture = new CanvasTexture(canvas))
    t.colorSpace = SRGBColorSpace
    document.fonts.ready.then(() => {
      draw(canvas, project)
      t.needsUpdate = true
    })
    cache.set(project.id, t)
  }
  return texture
}
