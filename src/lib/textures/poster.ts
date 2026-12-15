// Aged "wanted" posters for the Rogues Gallery (1.26–1.29), drawn on a canvas in the styleguide and exported as
// public/posters/<villain>.webp. Each one is a print on worn paper: a black ink and one faded spot ink (slightly out of
// register), a halftoned illustration built around a symbol, then folds, stains, tape and a torn corner. The words come
// from the content file; a symbol is original line art plus a tone map, never a character likeness. Seeded, so an
// export is repeatable. Browser only (canvas + loaded web fonts).
import { seeded } from '../random.ts'

export const POSTER_W = 800
export const POSTER_H = 1100
const BOX = { x: 100, y: 278, w: 600, h: 556 } // the illustration's frame
const INK = '#1f1a16'

type Ctx = CanvasRenderingContext2D
type Rand = () => number
// tone / spotTone: darkness maps (black = full ink) that get halftoned; ink / spot: solid line art. All BOX-sized.
type Layers = { tone: Ctx; spotTone: Ctx; ink: Ctx; spot: Ctx; spotInk: string; rand: Rand }
export type PosterText = { headline: string; name: string; alias: string }
export type PosterSymbol = keyof typeof posterSymbols

const layer = (w: number, h: number, fill?: string) => {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const ctx = c.getContext('2d', { willReadFrequently: true })!
  if (fill) {
    ctx.fillStyle = fill
    ctx.fillRect(0, 0, w, h)
  }
  return ctx
}
const gray = (dark: number, a = 1) => {
  const v = Math.round(255 * (1 - dark))
  return `rgba(${v},${v},${v},${a})`
}

// Amplitude-modulated dots on a grid rotated by `angle`, radius ∝ √darkness, so dot area tracks tone.
function halftone(src: Ctx, dst: Ctx, cell: number, angle: number, ox: number, oy: number) {
  const { width: w, height: h } = src.canvas
  const d = src.getImageData(0, 0, w, h).data
  const [c, s, R] = [Math.cos(angle), Math.sin(angle), Math.hypot(w, h) / 2]
  const dots = new Path2D()
  for (let i = -R; i < R; i += cell)
    for (let j = -R; j < R; j += cell) {
      const x = w / 2 + i * c - j * s
      const y = h / 2 + i * s + j * c
      if (x < 0 || y < 0 || x >= w || y >= h) continue
      const dark = 1 - d[(Math.floor(y) * w + Math.floor(x)) * 4] / 255
      if (dark < 0.04) continue
      const r = cell * 0.72 * Math.sqrt(dark)
      dots.moveTo(ox + x + r, oy + y)
      dots.arc(ox + x, oy + y, r, 0, Math.PI * 2)
    }
  dst.fill(dots)
}

// Worn letterpress: specks, soft bald patches and scratches knocked out of an ink layer.
function distress(ctx: Ctx, rand: Rand, amount: number) {
  const { width: w, height: h } = ctx.canvas
  ctx.save()
  ctx.globalCompositeOperation = 'destination-out'
  for (let i = 0; i < 4000 * amount; i++) {
    ctx.globalAlpha = 0.4 + rand() * 0.6
    ctx.beginPath()
    ctx.arc(rand() * w, rand() * h, 0.4 + rand() * rand() * 2.2, 0, Math.PI * 2)
    ctx.fill()
  }
  for (let i = 0; i < 26 * amount; i++) {
    const [x, y, r] = [rand() * w, rand() * h, 20 + rand() * 70]
    const g = ctx.createRadialGradient(x, y, 0, x, y, r)
    g.addColorStop(0, `rgba(0,0,0,${0.12 + rand() * 0.25})`)
    g.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.globalAlpha = 1
    ctx.fillStyle = g
    ctx.fillRect(x - r, y - r, 2 * r, 2 * r)
  }
  ctx.lineCap = 'round'
  for (let i = 0; i < 14 * amount; i++) {
    const [x, y, a, l] = [rand() * w, rand() * h, rand() * Math.PI, 20 + rand() * 110]
    ctx.globalAlpha = 0.5 + rand() * 0.5
    ctx.lineWidth = 0.6 + rand() * 0.8
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l)
    ctx.stroke()
  }
  ctx.restore()
}

// Text squeezed horizontally (a condensed wood-type look) and shrunk further if it would overflow maxW.
function squeezed(ctx: Ctx, text: string, font: string, x: number, y: number, maxW: number, squeeze: number, spacing = 0) {
  ctx.save()
  ctx.font = font
  ctx.letterSpacing = `${spacing}px`
  ctx.textAlign = 'center'
  const w = ctx.measureText(text).width * squeeze
  ctx.translate(x, y)
  ctx.scale(Math.min(squeeze, (squeeze * maxW) / w), 1)
  ctx.fillText(text, 0, 0)
  ctx.restore()
}

// A jagged crack from a to b with a few side branches, as point lists.
function crack(rand: Rand, a: [number, number], b: [number, number], branches: number) {
  const walk = (p: [number, number], q: [number, number], jit: number) => {
    const n = Math.max(3, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / 18))
    const pts: [number, number][] = [p]
    for (let i = 1; i < n; i++) {
      const t = i / n
      pts.push([p[0] + (q[0] - p[0]) * t + (rand() - 0.5) * jit, p[1] + (q[1] - p[1]) * t + (rand() - 0.5) * jit])
    }
    pts.push(q)
    return pts
  }
  const main = walk(a, b, 22)
  const out = [main]
  for (let i = 0; i < branches; i++) {
    const p = main[1 + Math.floor(rand() * (main.length - 2))]
    const ang = rand() * Math.PI * 2
    const l = 30 + rand() * 60
    out.push(walk(p, [p[0] + Math.cos(ang) * l, p[1] + Math.sin(ang) * l], 12))
  }
  return out
}
const polyline = (ctx: Ctx, pts: [number, number][]) => {
  ctx.beginPath()
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)))
}

// 1.26 Joker (GitHub): a worn joker playing card, tilted on a dark backdrop: jester's cap, a wide grin with teeth,
// red lips and caps, a crack running through the grin and chipped edges. "JOKER" in the corners is the card's own index.
function jokerCard({ tone, spotTone, ink, spot, spotInk, rand }: Layers) {
  const [cw, ch, r] = [320, 450, 20]
  const card = (ctx: Ctx) => {
    ctx.translate(300, 282)
    ctx.rotate(-0.13)
  }

  // Backdrop: lit from the upper left, with faint mugshot height lines.
  const bg = tone.createRadialGradient(200, 150, 40, 260, 260, 520)
  bg.addColorStop(0, gray(0.38))
  bg.addColorStop(1, gray(0.86))
  tone.fillStyle = bg
  tone.fillRect(0, 0, BOX.w, BOX.h)
  for (let y = 46; y < BOX.h; y += 56) {
    tone.fillStyle = gray(0.22, 0.55)
    tone.fillRect(0, y, BOX.w, 3)
  }

  tone.save()
  card(tone)
  tone.filter = 'blur(14px)'
  tone.fillStyle = gray(1, 0.85)
  tone.beginPath()
  tone.roundRect(-cw / 2 + 12, -ch / 2 + 18, cw, ch, r)
  tone.fill()
  tone.filter = 'none'
  const face = tone.createLinearGradient(-cw / 2, -ch / 2, cw / 2, ch / 2)
  face.addColorStop(0, gray(0))
  face.addColorStop(1, gray(0.17))
  tone.fillStyle = face
  tone.beginPath()
  tone.roundRect(-cw / 2, -ch / 2, cw, ch, r)
  tone.fill()
  tone.clip()
  for (let i = 0; i < 9; i++) {
    const [x, y, rr] = [(rand() - 0.5) * cw, (rand() > 0.5 ? 1 : -1) * (ch / 2 - rand() * 60), 30 + rand() * 50]
    const g = tone.createRadialGradient(x, y, 0, x, y, rr)
    g.addColorStop(0, gray(0.4, 0.35))
    g.addColorStop(1, gray(0.4, 0))
    tone.fillStyle = g
    tone.fillRect(x - rr, y - rr, 2 * rr, 2 * rr)
  }
  tone.restore()

  // Jester's cap: three points with bells; the outer two red, the middle one black (as halftone fills).
  const cap = (ctx: Ctx) => {
    ctx.beginPath()
    ctx.moveTo(-72, -34)
    ctx.quadraticCurveTo(-100, -70, -122, -118)
    ctx.quadraticCurveTo(-70, -95, -28, -42)
    ctx.closePath()
    ctx.moveTo(72, -34)
    ctx.quadraticCurveTo(100, -70, 122, -118)
    ctx.quadraticCurveTo(70, -95, 28, -42)
    ctx.closePath()
  }
  const capMid = (ctx: Ctx) => {
    ctx.beginPath()
    ctx.moveTo(-34, -40)
    ctx.quadraticCurveTo(-18, -100, 0, -156)
    ctx.quadraticCurveTo(18, -100, 34, -40)
    ctx.closePath()
  }
  const capBand = (ctx: Ctx) => {
    ctx.beginPath()
    ctx.roundRect(-78, -42, 156, 22, 8)
  }
  // Grin: the upper lip y at x (a quadratic from (-115,40) via (0,95) to (115,40)).
  const mouth = (ctx: Ctx) => {
    ctx.beginPath()
    ctx.moveTo(-115, 40)
    ctx.quadraticCurveTo(0, 182, 115, 40)
    ctx.quadraticCurveTo(0, 95, -115, 40)
    ctx.closePath()
  }
  const lipY = (x: number) => {
    const t = (x / 115 + 1) / 2
    return 40 * (1 - t) ** 2 + 2 * 95 * t * (1 - t) + 40 * t * t
  }

  spotTone.save()
  card(spotTone)
  spotTone.fillStyle = gray(0.62)
  cap(spotTone)
  spotTone.fill()
  for (const sx of [-1, 1]) {
    const g = spotTone.createRadialGradient(sx * 118, 46, 0, sx * 118, 46, 46)
    g.addColorStop(0, gray(0.3))
    g.addColorStop(1, gray(0.3, 0))
    spotTone.fillStyle = g
    spotTone.fillRect(sx * 118 - 46, 0, 92, 92)
  }
  spotTone.restore()
  tone.save()
  card(tone)
  tone.fillStyle = gray(0.7)
  capMid(tone)
  tone.fill()
  tone.restore()

  // Line art.
  ink.save()
  card(ink)
  ink.strokeStyle = ink.fillStyle = INK
  ink.lineJoin = ink.lineCap = 'round'
  ink.lineWidth = 3
  ink.beginPath()
  ink.roundRect(-cw / 2, -ch / 2, cw, ch, r)
  ink.stroke()
  ink.lineWidth = 1.5
  ink.beginPath()
  ink.roundRect(-130, -190, 260, 380, 8)
  ink.stroke()
  ink.font = '800 19px Montserrat'
  ink.textAlign = 'center'
  for (const flip of [0, Math.PI]) {
    ink.save()
    ink.rotate(flip)
    ;[...'JOKER'].forEach((ch, i) => ink.fillText(ch, -145, -196 + i * 20))
    ink.restore()
  }
  ink.lineWidth = 2.5
  cap(ink)
  ink.stroke()
  capMid(ink)
  ink.stroke()
  ink.fillStyle = '#fff'
  capBand(ink)
  ink.fill()
  ink.fillStyle = INK
  ink.stroke()
  for (const [x, y] of [[-122, -118], [0, -156], [122, -118]]) {
    ink.beginPath()
    ink.arc(x, y - 8, 9, 0, Math.PI * 2)
    ink.stroke()
    ink.beginPath()
    ink.arc(x, y - 6, 2.2, 0, Math.PI * 2)
    ink.fill()
  }
  // Mouth: solid black, the upper teeth knocked back to paper, then the gaps between teeth.
  mouth(ink)
  ink.fill()
  ink.save()
  mouth(ink)
  ink.clip()
  ink.globalCompositeOperation = 'destination-out'
  ink.beginPath()
  ink.moveTo(-115, 40)
  ink.quadraticCurveTo(0, 95, 115, 40)
  ink.lineTo(115, 68)
  ink.quadraticCurveTo(0, 123, -115, 68)
  ink.closePath()
  ink.fill()
  ink.globalCompositeOperation = 'source-over'
  ink.lineWidth = 2.2
  for (let x = -96; x <= 96; x += 19.2) {
    ink.beginPath()
    ink.moveTo(x, lipY(x) - 2)
    ink.lineTo(x, lipY(x) + 30)
    ink.stroke()
  }
  ink.restore()
  ink.lineWidth = 2.5
  for (const sx of [-1, 1]) {
    ink.beginPath()
    ink.moveTo(sx * 115, 40)
    ink.quadraticCurveTo(sx * 136, 40, sx * 138, 16)
    ink.stroke()
  }
  ink.restore()

  spot.save()
  card(spot)
  spot.strokeStyle = spotInk
  spot.lineJoin = spot.lineCap = 'round'
  spot.lineWidth = 11
  mouth(spot)
  spot.stroke()
  spot.restore()

  // Crack through the card and the grin: a dark groove in the tone, a black line with a paper-white lip beside it.
  const cracks = crack(rand, [cw / 2 - 40, -ch / 2], [-cw / 2 + 70, ch / 2], 4)
  for (const ctx of [tone, ink, spot]) {
    ctx.save()
    card(ctx)
    ctx.beginPath()
    ctx.roundRect(-cw / 2, -ch / 2, cw, ch, r)
    ctx.clip()
    ctx.lineJoin = ctx.lineCap = 'round'
    for (const pts of cracks) {
      if (ctx === tone) {
        ctx.filter = 'blur(3px)'
        ctx.strokeStyle = gray(0.55)
        ctx.lineWidth = 7
        polyline(ctx, pts)
        ctx.stroke()
        ctx.filter = 'none'
        continue
      }
      ctx.globalCompositeOperation = 'destination-out'
      ctx.lineWidth = 3
      ctx.translate(1.6, 1.2)
      polyline(ctx, pts)
      ctx.stroke()
      ctx.translate(-1.6, -1.2)
      if (ctx === ink) {
        ctx.globalCompositeOperation = 'source-over'
        ctx.strokeStyle = INK
        ctx.lineWidth = 2
        polyline(ctx, pts)
        ctx.stroke()
      }
    }
    ctx.restore()
  }

  // Chipped edges: bites out of the card's ink all round its outline.
  ink.save()
  card(ink)
  ink.globalCompositeOperation = 'destination-out'
  for (let i = 0; i < 90; i++) {
    const t = rand() * 2 * (cw + ch)
    const [x, y] =
      t < cw ? [t - cw / 2, -ch / 2] : t < cw + ch ? [cw / 2, t - cw - ch / 2] : t < 2 * cw + ch ? [cw / 2 - (t - cw - ch), ch / 2] : [-cw / 2, ch / 2 - (t - 2 * cw - ch)]
    ink.beginPath()
    ink.arc(x, y, 1 + rand() * 3, 0, Math.PI * 2)
    ink.fill()
  }
  ink.restore()
}

// 1.27 Riddler (LeetCode): a crime-scene flash photo of a big question mark spray-painted on a brick wall: running
// bond bricks, a painted hook and dot with overspray and drips (paint thin over the recessed mortar), the pavement, an
// evidence tent marker and a forensic scale bar.
function riddlerWall({ tone, spotTone, ink, spot, spotInk, rand }: Layers) {
  const ground = 478
  const [bw, bh, mortar] = [86, 34, 6]
  const bricks: [number, number][] = []
  for (let row = 0, y = 0; y < ground; row++, y += bh + mortar)
    for (let x = row % 2 ? -(bw + mortar) / 2 : 0; x < BOX.w; x += bw + mortar) bricks.push([x, y])

  // Wall: light mortar, bricks of varied tone with pits and chipped edges.
  tone.fillStyle = gray(0.14)
  tone.fillRect(0, 0, BOX.w, ground)
  for (const [x, y] of bricks) {
    const d = 0.3 + rand() * 0.22
    tone.fillStyle = gray(d)
    tone.fillRect(x + mortar / 2, y + mortar / 2, bw, bh)
    for (let k = 0; k < 7; k++) {
      tone.fillStyle = gray(d + (rand() - 0.5) * 0.35)
      tone.beginPath()
      tone.arc(x + mortar / 2 + rand() * bw, y + mortar / 2 + rand() * bh, 1.5 + rand() * 4, 0, Math.PI * 2)
      tone.fill()
    }
    tone.fillStyle = gray(0.14)
    for (let k = 0; k < 2; k++) {
      tone.beginPath()
      tone.arc(x + mortar / 2 + (rand() > 0.5 ? bw : 0), y + mortar / 2 + rand() * bh, 2 + rand() * 4, 0, Math.PI * 2)
      tone.fill()
    }
  }
  // Pavement, and the tent marker's shadow on it.
  const pave = tone.createLinearGradient(0, ground, 0, BOX.h)
  pave.addColorStop(0, gray(0.24))
  pave.addColorStop(1, gray(0.42))
  tone.fillStyle = pave
  tone.fillRect(0, ground, BOX.w, BOX.h - ground)
  for (let k = 0; k < 160; k++) {
    tone.fillStyle = gray(0.15 + rand() * 0.35, 0.6)
    tone.fillRect(rand() * BOX.w, ground + rand() * (BOX.h - ground), 2 + rand() * 5, 2 + rand() * 3)
  }
  tone.save()
  tone.filter = 'blur(6px)'
  tone.fillStyle = gray(0.95, 0.8)
  tone.beginPath()
  tone.moveTo(146, 528)
  tone.lineTo(196, 520)
  tone.lineTo(160, 500)
  tone.lineTo(130, 504)
  tone.fill()
  tone.restore()
  // Camera flash: a hot centre falling off to dark corners.
  const hot = tone.createRadialGradient(270, 220, 0, 270, 220, 260)
  hot.addColorStop(0, gray(0, 0.45))
  hot.addColorStop(1, gray(0, 0))
  tone.fillStyle = hot
  tone.fillRect(0, 0, BOX.w, BOX.h)
  const fall = tone.createRadialGradient(280, 230, 150, 300, 260, 470)
  fall.addColorStop(0, gray(1, 0))
  fall.addColorStop(1, gray(1, 0.5))
  tone.fillStyle = fall
  tone.fillRect(0, 0, BOX.w, BOX.h)

  // The question mark: one hook path (two cubic béziers, slightly uneven like a hand-held can) and a dot.
  const [a, b, c] = [
    [[200, 168], [196, 62], [398, 50], [402, 158]],
    [[402, 158], [406, 232], [302, 226], [300, 306]],
    [[300, 306], [300, 320], [300, 336], [299, 350]],
  ] as const
  const dot = [300, 414, 27] as const
  const bez = (s: typeof a | typeof b | typeof c, t: number) =>
    [0, 1].map((i) => (1 - t) ** 3 * s[0][i] + 3 * (1 - t) ** 2 * t * s[1][i] + 3 * (1 - t) * t * t * s[2][i] + t ** 3 * s[3][i])
  const hook = (ctx: Ctx) => {
    ctx.beginPath()
    ctx.moveTo(...a[0])
    for (const s of [a, b, c]) ctx.bezierCurveTo(s[1][0], s[1][1], s[2][0], s[2][1], s[3][0], s[3][1])
  }
  const paint = (ctx: Ctx, width: number) => {
    ctx.lineCap = ctx.lineJoin = 'round'
    ctx.lineWidth = width
    hook(ctx)
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(dot[0], dot[1], dot[2] + (width - 40) / 2, 0, Math.PI * 2)
    ctx.fill()
  }
  // Overspray: a soft halo, halftoned.
  spotTone.save()
  spotTone.filter = 'blur(16px)'
  spotTone.strokeStyle = spotTone.fillStyle = gray(0.42)
  paint(spotTone, 84)
  spotTone.restore()
  // The paint hides the wall: knock the black plate back to a light tone under the strokes (it prints as a light tint
  // under the green), with a little brick showing through.
  tone.save()
  tone.strokeStyle = tone.fillStyle = gray(0.1, 0.85)
  paint(tone, 40)
  tone.restore()
  // Paint: solid core, then drips running down from the underside of the strokes and the dot.
  spot.save()
  spot.strokeStyle = spot.fillStyle = spotInk
  paint(spot, 40)
  const drips: [number, number][] = [
    a[0] as unknown as [number, number],
    ...[0.15, 0.85].map((t) => bez(a, t) as [number, number]),
    ...[0.35, 0.7].map((t) => bez(b, t) as [number, number]),
    bez(c, 1) as [number, number],
    [dot[0] - 12, dot[1]],
    [dot[0] + 10, dot[1]],
  ]
  for (const [x, y] of drips) {
    if (rand() < 0.2) continue
    const w = 4 + rand() * 5
    const l = 30 + rand() * 110
    const end = Math.min(y + 20 + l, ground - 6)
    spot.lineWidth = w
    spot.beginPath()
    spot.moveTo(x, y)
    spot.quadraticCurveTo(x + (rand() - 0.5) * 4, (y + end) / 2, x + (rand() - 0.5) * 3, end)
    spot.stroke()
    spot.beginPath()
    spot.ellipse(x, end, w * 0.8, w, 0, 0, Math.PI * 2)
    spot.fill()
  }
  // Paint thin over the recessed mortar, and spattered at the edges.
  spot.globalCompositeOperation = 'destination-out'
  spot.fillStyle = 'rgba(0,0,0,0.4)'
  for (let y = 0; y < ground; y += bh + mortar) spot.fillRect(0, y - mortar / 2, BOX.w, mortar)
  for (const [x, y] of bricks) spot.fillRect(x - mortar / 2, y + mortar / 2, mortar, bh)
  spot.fillStyle = '#000'
  for (let k = 0; k < 900; k++) {
    spot.beginPath()
    spot.arc(rand() * BOX.w, rand() * ground, 0.5 + rand() * 1.6, 0, Math.PI * 2)
    spot.fill()
  }
  spot.globalCompositeOperation = 'source-over'
  spot.fillStyle = spotInk
  for (let k = 0; k < 220; k++) {
    // flecks of overspray just outside the strokes
    const s = [a, b][k % 2]
    const [x, y] = bez(s, rand())
    const ang = rand() * Math.PI * 2
    const r = 26 + rand() * 26
    spot.beginPath()
    spot.arc(x + Math.cos(ang) * r, y + Math.sin(ang) * r, 0.6 + rand() * 1.4, 0, Math.PI * 2)
    spot.fill()
  }
  spot.restore()

  // Line art: the wall's foot, the evidence tent marker ("1") and a black-and-white scale bar.
  ink.save()
  ink.strokeStyle = ink.fillStyle = INK
  ink.lineJoin = ink.lineCap = 'round'
  ink.lineWidth = 2.2
  ink.beginPath()
  for (let x = 0; x <= BOX.w; x += 12) ink.lineTo(x, ground + (rand() - 0.5) * 1.5)
  ink.stroke()
  ink.fillStyle = '#fff'
  ink.beginPath()
  ink.moveTo(92, 532)
  ink.lineTo(152, 532)
  ink.lineTo(136, 476)
  ink.lineTo(108, 476)
  ink.closePath()
  ink.fill()
  ink.stroke()
  ink.beginPath()
  ink.moveTo(152, 532)
  ink.lineTo(166, 522)
  ink.lineTo(146, 470)
  ink.lineTo(136, 476)
  ink.closePath()
  ink.stroke()
  for (let k = 0; k < 6; k++) {
    // hatched side face
    ink.lineWidth = 1
    ink.beginPath()
    ink.moveTo(139 + k * 2.2, 478 + k * 7)
    ink.lineTo(152 + k * 2, 526 - k * 1.5)
    ink.stroke()
  }
  ink.fillStyle = INK
  ink.font = '800 30px Montserrat'
  ink.textAlign = 'center'
  ink.fillText('1', 122, 522)
  ink.lineWidth = 1.5
  ink.translate(410, 520)
  ink.rotate(-0.03)
  ink.fillStyle = '#fff'
  ink.fillRect(0, 0, 150, 14)
  ink.fillStyle = INK
  ink.strokeRect(0, 0, 150, 14)
  for (let k = 0; k < 10; k += 2) ink.fillRect(k * 15, 0, 15, 7)
  for (let k = 1; k < 10; k += 2) ink.fillRect(k * 15, 7, 15, 7)
  ink.restore()
}

// 1.28 Two-Face (Codeforces): a close-up of an original coin on a dark wood table, scarred on one side. The clean half is
// domed silver with a beaded rim and an embossed pair of unbalanced scales; past a jagged line the other half is
// scorched, pitted and gouged, with a heat tint in the spot ink. A spent match lies beside it. No real currency design.
function twoFaceCoin({ tone, spotTone, ink, spot, spotInk, rand }: Layers) {
  const [cx, cy, R] = [300, 262, 186]
  const disc = (ctx: Ctx, r = R) => {
    ctx.beginPath()
    ctx.arc(cx, cy, r, 0, Math.PI * 2)
  }
  // The scarred side: inside the rim, right of a jagged line running top to bottom just right of centre (the scales' post
  // and the left pan stay clean).
  const scar: [number, number][] = []
  for (let y = cy - R - 12; y <= cy + R + 12; y += 14) scar.push([cx + 58 - ((y - cy) / R) * 18 + (rand() - 0.5) * 22, y])
  const scarred = (ctx: Ctx, fresh = true) => {
    if (fresh) ctx.beginPath()
    scar.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)))
    ctx.lineTo(cx + R + 30, cy + R + 30)
    ctx.lineTo(cx + R + 30, cy - R - 30)
    ctx.closePath()
  }
  // Scales on a tilted beam (the heavier pan on the left), centred on the coin; drawn as fat strokes so they survive
  // the halftone.
  const tilt = -0.14
  const pan = (x: number, y: number) => [x, y + Math.sin(tilt) * x] as const
  const scales = (ctx: Ctx) => {
    ctx.save()
    ctx.translate(cx, cy + 6)
    ctx.beginPath()
    ctx.moveTo(0, -104)
    ctx.lineTo(0, 92)
    ctx.moveTo(-46, 104)
    ctx.lineTo(46, 104)
    ctx.moveTo(-28, 92)
    ctx.lineTo(28, 92)
    ctx.moveTo(...pan(-100, -76))
    ctx.lineTo(...pan(100, -76))
    for (const sx of [-1, 1]) {
      const [x, y] = pan(sx * 100, -76)
      ctx.moveTo(x, y)
      ctx.lineTo(x - 34, y + 70)
      ctx.moveTo(x, y)
      ctx.lineTo(x + 34, y + 70)
      ctx.moveTo(x - 44, y + 70)
      ctx.quadraticCurveTo(x, y + 106, x + 44, y + 70)
      ctx.closePath()
    }
    ctx.moveTo(10, -116)
    ctx.arc(0, -116, 10, 0, Math.PI * 2)
    ctx.restore()
  }

  // Table: dark planks with streaky grain, lit from the upper left.
  tone.fillStyle = gray(0.38)
  tone.fillRect(0, 0, BOX.w, BOX.h)
  for (let k = 0; k < 140; k++) {
    const y = rand() * BOX.h
    tone.strokeStyle = gray(0.3 + rand() * 0.4, 0.5)
    tone.lineWidth = 1 + rand() * 4
    tone.beginPath()
    tone.moveTo(-10, y)
    tone.bezierCurveTo(200, y + (rand() - 0.5) * 14, 400, y + (rand() - 0.5) * 14, BOX.w + 10, y + (rand() - 0.5) * 10)
    tone.stroke()
  }
  for (const y of [118, 330, 512]) {
    tone.fillStyle = gray(0.95)
    tone.fillRect(0, y, BOX.w, 4)
  }
  const fall = tone.createRadialGradient(240, 200, 120, 300, 280, 480)
  fall.addColorStop(0, gray(1, 0))
  fall.addColorStop(1, gray(1, 0.45))
  tone.fillStyle = fall
  tone.fillRect(0, 0, BOX.w, BOX.h)

  // Coin: soft contact shadow, domed face, rim lit top-left, beads, embossed scales (dark offset under a light copy).
  tone.save()
  tone.filter = 'blur(16px)'
  tone.fillStyle = gray(0.95, 0.85)
  tone.beginPath()
  tone.arc(cx + 16, cy + 20, R, 0, Math.PI * 2)
  tone.fill()
  tone.restore()
  const dome = tone.createRadialGradient(cx - 70, cy - 80, 10, cx, cy, R)
  dome.addColorStop(0, gray(0.04))
  dome.addColorStop(0.7, gray(0.18))
  dome.addColorStop(1, gray(0.3))
  tone.fillStyle = dome
  disc(tone)
  tone.fill()
  const rim = tone.createLinearGradient(cx - R, cy - R, cx + R, cy + R)
  rim.addColorStop(0, gray(0.02))
  rim.addColorStop(0.5, gray(0.3))
  rim.addColorStop(1, gray(0.6))
  tone.strokeStyle = rim
  tone.lineWidth = 20
  disc(tone, R - 10)
  tone.stroke()
  for (let k = 0; k < 64; k++) {
    const a = (k / 64) * Math.PI * 2
    const [x, y] = [cx + Math.cos(a) * (R - 32), cy + Math.sin(a) * (R - 32)]
    for (const [d, o] of [[0.75, 1.5], [0.05, -1]] as const) {
      tone.fillStyle = gray(d)
      tone.beginPath()
      tone.arc(x + o, y + o, 3.6, 0, Math.PI * 2)
      tone.fill()
    }
  }
  tone.lineCap = tone.lineJoin = 'round'
  for (const [d, o] of [[0.45, 2.5], [0, -1.5]] as const) {
    tone.save()
    tone.translate(o, o)
    tone.strokeStyle = gray(d)
    tone.lineWidth = 9
    scales(tone)
    tone.stroke()
    tone.restore()
  }
  const glint = tone.createRadialGradient(cx - 90, cy - 100, 0, cx - 90, cy - 100, 90)
  glint.addColorStop(0, gray(0, 0.9))
  glint.addColorStop(1, gray(0, 0))
  tone.fillStyle = glint
  tone.fillRect(cx - 180, cy - 190, 180, 180)

  // The scarred half: scorched (the relief mostly lost), mottled and pitted.
  tone.save()
  disc(tone, R - 20)
  tone.clip()
  scarred(tone)
  tone.clip()
  tone.fillStyle = gray(0.55, 0.85)
  tone.fillRect(0, 0, BOX.w, BOX.h)
  for (let k = 0; k < 60; k++) {
    const [x, y, r] = [cx + rand() * R, cy + (rand() - 0.5) * 2 * R, 10 + rand() * 40]
    const g = tone.createRadialGradient(x, y, 0, x, y, r)
    g.addColorStop(0, gray(rand() > 0.5 ? 0.85 : 0.3, 0.6))
    g.addColorStop(1, gray(0.5, 0))
    tone.fillStyle = g
    tone.fillRect(x - r, y - r, 2 * r, 2 * r)
  }
  for (let k = 0; k < 120; k++) {
    const [x, y, r] = [cx - 20 + rand() * (R + 20), cy + (rand() - 0.5) * 2 * R, 1.5 + rand() * 4]
    tone.fillStyle = gray(0.1)
    tone.beginPath()
    tone.arc(x - 1, y - 1, r + 1.2, 0, Math.PI * 2)
    tone.fill()
    tone.fillStyle = gray(0.95)
    tone.beginPath()
    tone.arc(x, y, r, 0, Math.PI * 2)
    tone.fill()
  }
  tone.restore()

  // Heat tint (spot ink): blooms over the scorch, strongest near the edge of the damage, plus a few solid flecks.
  spotTone.save()
  disc(spotTone, R - 18)
  spotTone.clip()
  spotTone.filter = 'blur(10px)'
  spotTone.strokeStyle = gray(0.55)
  spotTone.lineWidth = 46
  polyline(spotTone, scar)
  spotTone.stroke()
  spotTone.filter = 'none'
  scarred(spotTone)
  spotTone.clip()
  for (let k = 0; k < 30; k++) {
    const [x, y, r] = [cx + rand() * R, cy + (rand() - 0.5) * 2 * R, 20 + rand() * 50]
    const g = spotTone.createRadialGradient(x, y, 0, x, y, r)
    g.addColorStop(0, gray(0.35 + rand() * 0.3))
    g.addColorStop(1, gray(0.2, 0))
    spotTone.fillStyle = g
    spotTone.fillRect(x - r, y - r, 2 * r, 2 * r)
  }
  spotTone.restore()
  spot.save()
  disc(spot, R - 20)
  spot.clip()
  scarred(spot)
  spot.clip()
  spot.fillStyle = spotInk
  for (let k = 0; k < 160; k++) {
    spot.beginPath()
    spot.arc(cx + rand() * R, cy + (rand() - 0.5) * 2 * R, 0.6 + rand() * 2.2, 0, Math.PI * 2)
    spot.fill()
  }
  spot.restore()

  // Line art: the coin's edges, the scales' outline on the clean half, gouges and the scar's torn edge on the other.
  ink.save()
  ink.strokeStyle = ink.fillStyle = INK
  ink.lineCap = ink.lineJoin = 'round'
  ink.lineWidth = 2.5
  disc(ink)
  ink.stroke()
  ink.lineWidth = 1.4
  disc(ink, R - 20)
  ink.stroke()
  ink.save()
  ink.globalCompositeOperation = 'destination-out' // bright rim catching the light, top left
  ink.lineWidth = 3
  ink.beginPath()
  ink.arc(cx, cy, R - 7, Math.PI * 1.05, Math.PI * 1.62)
  ink.stroke()
  ink.restore()
  ink.save()
  ink.beginPath()
  ink.rect(0, 0, BOX.w, BOX.h)
  scarred(ink, false) // added to the rect: evenodd leaves the clean side
  ink.clip('evenodd')
  ink.lineWidth = 4.5
  scales(ink)
  ink.stroke()
  ink.restore()
  ink.save()
  disc(ink, R - 20)
  ink.clip()
  ink.lineWidth = 2.2
  polyline(ink, scar)
  ink.stroke()
  scarred(ink)
  ink.clip()
  for (let k = 0; k < 70; k++) {
    // gouges: a black cut with a bright lip
    const [x, y, a, l] = [cx - 10 + rand() * (R + 10), cy + (rand() - 0.5) * 2 * R, rand() * Math.PI, 12 + rand() * 70]
    const [dx, dy] = [Math.cos(a) * l, Math.sin(a) * l]
    ink.lineWidth = 0.8 + rand() * 1.8
    ink.globalCompositeOperation = 'source-over'
    ink.beginPath()
    ink.moveTo(x, y)
    ink.lineTo(x + dx, y + dy)
    ink.stroke()
    ink.globalCompositeOperation = 'destination-out'
    ink.lineWidth = 1.2
    ink.beginPath()
    ink.moveTo(x + 1.6, y + 1.6)
    ink.lineTo(x + dx + 1.6, y + dy + 1.6)
    ink.stroke()
  }
  ink.restore()

  // A spent match: pale stick, charred tip curling black.
  ink.translate(108, 478)
  ink.rotate(-0.32)
  ink.fillStyle = '#fff'
  ink.fillRect(0, -5, 132, 10)
  ink.fillStyle = INK
  ink.lineWidth = 1.6
  ink.strokeRect(0, -5, 132, 10)
  for (let x = 6; x < 120; x += 9) ink.fillRect(x, -1.5 + (rand() - 0.5) * 4, 5 + rand() * 4, 1)
  ink.beginPath()
  ink.ellipse(136, 0, 14, 9, 0, 0, Math.PI * 2)
  ink.fill()
  ink.beginPath()
  ink.moveTo(118, -5)
  ink.quadraticCurveTo(126, -9, 132, -7)
  ink.lineTo(132, 7)
  ink.quadraticCurveTo(126, 9, 118, 5)
  ink.fill()
  ink.restore()
  spotTone.save()
  spotTone.translate(108, 478)
  spotTone.rotate(-0.32)
  spotTone.fillStyle = gray(0.3)
  spotTone.fillRect(0, -5, 118, 10)
  spotTone.restore()
  tone.save()
  tone.translate(114, 488)
  tone.rotate(-0.32)
  tone.filter = 'blur(4px)'
  tone.fillStyle = gray(0.95, 0.7)
  tone.fillRect(0, -4, 150, 10)
  tone.restore()
}

// 1.29 Penguin (LinkedIn): an open umbrella in the rain under a street lamp, a cracked monocle hanging from its crook on
// a chain. The canopy prints in both plates (violet-black), its lit panels showing more violet, beaded with drops; rain
// streaks fall through the lamp light onto a wet street.
function penguinUmbrella({ tone, spotTone, ink, spot, spotInk, rand }: Layers) {
  const [tx, ty, rot, s, ground] = [300, 222, -0.12, 0.86, 486]
  const place = (ctx: Ctx) => {
    ctx.translate(tx, ty)
    ctx.rotate(rot)
    ctx.scale(s, s)
  }
  const at = (x: number, y: number): [number, number] => [
    tx + s * (x * Math.cos(rot) - y * Math.sin(rot)),
    ty + s * (x * Math.sin(rot) + y * Math.cos(rot)),
  ]
  // Canopy in profile: ribs from the tip to five rim points, the rim scalloped upward between them.
  const rims = [-230, -115, 0, 115, 230]
  const rimY = 20
  const rib = (ctx: Ctx, x: number) => ctx.bezierCurveTo(x * 0.52, -170, x * 0.98, -90, x, rimY)
  const ribBack = (ctx: Ctx, x: number) => ctx.bezierCurveTo(x * 0.98, -90, x * 0.52, -170, 0, -172)
  const scallop = (ctx: Ctx, x0: number, x1: number) => ctx.quadraticCurveTo((x0 + x1) / 2, rimY - 30, x1, rimY)
  const panel = (ctx: Ctx, i: number) => {
    ctx.beginPath()
    ctx.moveTo(0, -172)
    rib(ctx, rims[i])
    scallop(ctx, rims[i], rims[i + 1])
    ribBack(ctx, rims[i + 1])
    ctx.closePath()
  }
  const canopy = (ctx: Ctx) => {
    ctx.beginPath()
    ctx.moveTo(0, -172)
    rib(ctx, rims[0])
    for (let i = 0; i < 4; i++) scallop(ctx, rims[i], rims[i + 1])
    ribBack(ctx, rims[4])
    ctx.closePath()
  }
  const hook = (ctx: Ctx) => {
    ctx.beginPath()
    ctx.moveTo(0, rimY - 6)
    ctx.lineTo(0, 150)
    ctx.arc(-26, 150, 26, 0, Math.PI)
    ctx.lineTo(-52, 140)
  }

  // Night fog lit by a street lamp behind the umbrella (so it reads as a silhouette), dark at the corners, with rain.
  tone.fillStyle = gray(0.12)
  tone.fillRect(0, 0, BOX.w, BOX.h)
  const fog = tone.createRadialGradient(250, 150, 60, 300, 260, 470)
  fog.addColorStop(0, gray(1, 0))
  fog.addColorStop(1, gray(1, 0.75))
  tone.fillStyle = fog
  tone.fillRect(0, 0, BOX.w, BOX.h)
  tone.lineCap = 'round'
  for (let k = 0; k < 260; k++) {
    const [x, y, l] = [rand() * (BOX.w + 80) - 60, rand() * ground, 24 + rand() * 50]
    tone.strokeStyle = gray(0.7, 0.3 + rand() * 0.4)
    tone.lineWidth = 1.5 + rand() * 2
    tone.beginPath()
    tone.moveTo(x, y)
    tone.lineTo(x + l * 0.16, y + l)
    tone.stroke()
  }
  // Wet street: the lamp's reflection as a light smear down the middle, the umbrella's dark one beside it.
  const street = tone.createLinearGradient(0, ground - 16, 0, BOX.h)
  street.addColorStop(0, gray(0.55, 0))
  street.addColorStop(0.2, gray(0.6))
  street.addColorStop(1, gray(0.85))
  tone.fillStyle = street
  tone.fillRect(0, ground - 16, BOX.w, BOX.h - ground + 16)
  tone.save()
  tone.filter = 'blur(12px)'
  tone.fillStyle = gray(0.1, 0.8)
  tone.fillRect(190, ground + 4, 90, BOX.h - ground)
  tone.fillStyle = gray(1, 0.6)
  tone.fillRect(330, ground + 8, 160, BOX.h - ground)
  tone.restore()

  // Canopy: the lit panels lighter, a sheen from the lamp, drops beaded on it.
  tone.save()
  place(tone)
  ;[0.5, 0.66, 0.8, 0.9].forEach((d, i) => {
    tone.fillStyle = gray(d)
    panel(tone, i)
    tone.fill()
  })
  canopy(tone)
  tone.clip()
  const sheen = tone.createRadialGradient(-120, -120, 0, -120, -120, 170)
  sheen.addColorStop(0, gray(0, 0.45))
  sheen.addColorStop(1, gray(0, 0))
  tone.fillStyle = sheen
  tone.fillRect(-240, -200, 480, 240)
  for (let k = 0; k < 90; k++) {
    const [x, y, r] = [(rand() - 0.5) * 460, -170 + rand() * 190, 2 + rand() * 3.5]
    tone.fillStyle = gray(1)
    tone.beginPath()
    tone.arc(x + 1.2, y + 1.2, r + 1, 0, Math.PI * 2)
    tone.fill()
    tone.fillStyle = gray(0)
    tone.beginPath()
    tone.arc(x, y, r, 0, Math.PI * 2)
    tone.fill()
  }
  tone.restore()
  spotTone.save()
  place(spotTone)
  ;[0.75, 0.62, 0.5, 0.4].forEach((d, i) => {
    spotTone.fillStyle = gray(d)
    panel(spotTone, i)
    spotTone.fill()
  })
  spotTone.restore()

  // Line art: canopy, ribs and their tips, the ferrule, shaft and crook (a light sheen knocked out along the crook).
  ink.save()
  place(ink)
  ink.strokeStyle = ink.fillStyle = INK
  ink.lineCap = ink.lineJoin = 'round'
  ink.lineWidth = 4
  canopy(ink)
  ink.stroke()
  ink.lineWidth = 2.5
  for (const x of rims.slice(1, -1)) {
    ink.beginPath()
    ink.moveTo(0, -172)
    rib(ink, x)
    ink.stroke()
  }
  for (const x of rims) {
    ink.beginPath()
    ink.arc(x, rimY + 2, 5, 0, Math.PI * 2)
    ink.fill()
  }
  ink.lineWidth = 6
  ink.beginPath()
  ink.moveTo(0, -172)
  ink.lineTo(0, -204)
  ink.stroke()
  ink.fillRect(-9, -182, 18, 12)
  ink.lineWidth = 7
  hook(ink)
  ink.stroke()
  ink.lineWidth = 15
  ink.beginPath()
  ink.moveTo(0, 104)
  ink.lineTo(0, 150)
  ink.arc(-26, 150, 26, 0, Math.PI)
  ink.lineTo(-52, 140)
  ink.stroke()
  ink.fillRect(-10, 96, 20, 12)
  ink.globalCompositeOperation = 'destination-out'
  ink.lineWidth = 2.5
  ink.beginPath()
  ink.moveTo(-3.5, 112)
  ink.lineTo(-3.5, 150)
  ink.arc(-26, 150, 22.5, 0, Math.PI * 0.55)
  ink.stroke()
  ink.restore()
  // Violet trim along the scalloped rim.
  spot.save()
  place(spot)
  spot.strokeStyle = spotInk
  spot.lineWidth = 7
  spot.beginPath()
  spot.moveTo(rims[0], rimY)
  for (let i = 0; i < 4; i++) scallop(spot, rims[i], rims[i + 1])
  spot.stroke()
  spot.restore()

  // Ripples and splashes on the street.
  ink.save()
  ink.strokeStyle = INK
  ink.lineWidth = 1.2
  for (let k = 0; k < 16; k++) {
    const [x, y] = [rand() * BOX.w, ground + 14 + rand() * (BOX.h - ground - 20)]
    const r = 8 + rand() * 20
    ink.beginPath()
    ink.ellipse(x, y, r, r * 0.22, 0, 0, Math.PI * 2)
    ink.stroke()
  }
  ink.restore()

  // The monocle on its chain, hanging straight down from the crook; turned a little, so its lens is an ellipse.
  const hb = at(-26, 178)
  const [mx, my, rx, ry] = [hb[0] + 18, hb[1] + 112, 46, 54]
  const eye: [number, number] = [mx, my - ry - 7]
  const lens = (ctx: Ctx, grow = 0) => {
    ctx.beginPath()
    ctx.ellipse(mx, my, rx + grow, ry + grow, 0.08, 0, Math.PI * 2)
  }
  tone.fillStyle = gray(0.22)
  lens(tone)
  tone.fill()
  const glint = tone.createRadialGradient(mx - 18, my - 24, 0, mx - 18, my - 24, 36)
  glint.addColorStop(0, gray(0))
  glint.addColorStop(1, gray(0, 0))
  tone.fillStyle = glint
  lens(tone)
  tone.fill()
  spotTone.fillStyle = gray(0.3)
  lens(spotTone)
  spotTone.fill()

  ink.save()
  ink.strokeStyle = ink.fillStyle = INK
  ink.lineCap = ink.lineJoin = 'round'
  // Chain: alternating links (an open oval, then one seen edge-on) along a gentle curve, with a short end draped over
  // the crook.
  const chain = (a: [number, number], c: [number, number], b: [number, number]) => {
    const n = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 9)
    for (let i = 0; i <= n; i++) {
      const t = i / n
      const x = (1 - t) ** 2 * a[0] + 2 * t * (1 - t) * c[0] + t * t * b[0]
      const y = (1 - t) ** 2 * a[1] + 2 * t * (1 - t) * c[1] + t * t * b[1]
      const ang = Math.atan2(2 * (1 - t) * (c[1] - a[1]) + 2 * t * (b[1] - c[1]), 2 * (1 - t) * (c[0] - a[0]) + 2 * t * (b[0] - c[0]))
      ink.lineWidth = 2.4
      ink.beginPath()
      if (i % 2) ink.ellipse(x, y, 6, 3.4, ang, 0, Math.PI * 2)
      else {
        ink.moveTo(x - Math.cos(ang) * 6, y - Math.sin(ang) * 6)
        ink.lineTo(x + Math.cos(ang) * 6, y + Math.sin(ang) * 6)
      }
      ink.stroke()
    }
  }
  chain(hb, [hb[0] + 14, (hb[1] + eye[1]) / 2], eye)
  chain(hb, [hb[0] - 12, hb[1] + 14], [hb[0] - 10, hb[1] + 34])
  ink.lineWidth = 2
  ink.beginPath()
  ink.arc(eye[0], eye[1] + 1, 6, 0, Math.PI * 2)
  ink.stroke()
  ink.lineWidth = 9
  lens(ink)
  ink.stroke()
  ink.lineWidth = 1.5
  lens(ink, -6)
  ink.stroke()
  // A crack across the lens: a black line with a paper-white lip.
  ink.save()
  lens(ink, -4)
  ink.clip()
  for (const pts of crack(rand, [mx + rx, my - ry * 0.7], [mx - rx * 0.6, my + ry], 3)) {
    ink.globalCompositeOperation = 'destination-out'
    ink.lineWidth = 3
    ink.translate(1.4, 1)
    polyline(ink, pts)
    ink.stroke()
    ink.translate(-1.4, -1)
    ink.globalCompositeOperation = 'source-over'
    ink.lineWidth = 1.8
    polyline(ink, pts)
    ink.stroke()
  }
  ink.restore()
  ink.restore()
}

export const posterSymbols = {
  joker: { draw: jokerCard, spotInk: '#a3322a' },
  riddler: { draw: riddlerWall, spotInk: '#2f7d42' },
  'two-face': { draw: twoFaceCoin, spotInk: '#a85a24' },
  penguin: { draw: penguinUmbrella, spotInk: '#5b3c7d' },
}

export function drawPoster(symbol: PosterSymbol, text: PosterText, seed: number): HTMLCanvasElement {
  const rand = seeded(seed)
  const [W, H] = [POSTER_W, POSTER_H]
  const out = layer(W, H)

  // Paper: warm stock, mottled, foxed.
  out.fillStyle = '#d5c7a4'
  out.fillRect(0, 0, W, H)
  for (let i = 0; i < 90; i++) {
    const [x, y, r] = [rand() * W, rand() * H, 60 + rand() * 260]
    const g = out.createRadialGradient(x, y, 0, x, y, r)
    g.addColorStop(0, rand() > 0.45 ? `rgba(120,85,35,${0.03 + rand() * 0.06})` : `rgba(255,248,228,${0.04 + rand() * 0.07})`)
    g.addColorStop(1, 'rgba(0,0,0,0)')
    out.fillStyle = g
    out.fillRect(x - r, y - r, 2 * r, 2 * r)
  }
  for (let i = 0; i < 45; i++) {
    const [x, y] = [rand() * W, rand() * H]
    for (let k = 0; k < 2 + rand() * 5; k++) {
      out.fillStyle = `rgba(135,85,35,${0.12 + rand() * 0.25})`
      out.beginPath()
      out.arc(x + (rand() - 0.5) * 8, y + (rand() - 0.5) * 8, 0.6 + rand() * 2.6, 0, Math.PI * 2)
      out.fill()
    }
  }

  // Black plate: frame, headline, rules, the halftoned illustration and its line art, the name and alias.
  const ink = layer(W, H)
  const spot = layer(W, H)
  ink.fillStyle = ink.strokeStyle = INK
  const { draw, spotInk } = posterSymbols[symbol]
  spot.fillStyle = spot.strokeStyle = spotInk
  ink.lineWidth = 6
  ink.strokeRect(36, 36, W - 72, H - 72)
  ink.lineWidth = 2
  ink.strokeRect(50, 50, W - 100, H - 100)
  squeezed(ink, text.headline.toUpperCase(), '900 168px Montserrat', W / 2, 212, W - 150, 0.8, 4)
  ink.fillRect(80, 234, W - 160, 6)
  ink.fillRect(80, 248, W - 160, 2)

  const sym: Layers = {
    tone: layer(BOX.w, BOX.h, '#fff'),
    spotTone: layer(BOX.w, BOX.h, '#fff'),
    ink: layer(BOX.w, BOX.h),
    spot: layer(BOX.w, BOX.h),
    spotInk,
    rand,
  }
  draw(sym)
  for (const [ctx, tone, line, angle, dx, dy] of [
    [ink, sym.tone, sym.ink, Math.PI / 4, 0, 0],
    [spot, sym.spotTone, sym.spot, Math.PI / 12, 2.5, 1.5], // spot plate slightly out of register
  ] as const) {
    ctx.save()
    ctx.beginPath()
    ctx.rect(BOX.x + dx, BOX.y + dy, BOX.w, BOX.h)
    ctx.clip()
    halftone(tone, ctx, 6.5, angle, BOX.x + dx, BOX.y + dy)
    ctx.drawImage(line.canvas, BOX.x + dx, BOX.y + dy)
    ctx.restore()
  }
  ink.lineWidth = 5
  ink.strokeRect(BOX.x, BOX.y, BOX.w, BOX.h)

  squeezed(ink, text.name.toUpperCase(), '900 104px Montserrat', W / 2, 950, W - 170, 0.86, 2)
  ink.fillRect(110, 980, W - 220, 2)

  // Wear: specks and bald patches, worse along the two folds.
  const folds = { x: W / 2 + (rand() - 0.5) * 16, y: H / 2 + 20 + (rand() - 0.5) * 16 }
  for (const ctx of [ink, spot]) {
    distress(ctx, rand, ctx === ink ? 1 : 0.6)
    ctx.save()
    ctx.globalCompositeOperation = 'destination-out'
    for (let i = 0; i < 900; i++) {
      const g = (rand() + rand() + rand() - 1.5) * 5
      const along = rand()
      ctx.beginPath()
      if (i % 2) ctx.arc(folds.x + g, along * H, 0.6 + rand() * 1.6, 0, Math.PI * 2)
      else ctx.arc(along * W, folds.y + g, 0.6 + rand() * 1.6, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.restore()
  }

  // The alias is small, so it skips the heavy wear above (which can eat a whole letter) and only gets light specks.
  const fine = layer(W, H)
  fine.fillStyle = INK
  squeezed(fine, text.alias.toUpperCase(), '600 30px "JetBrains Mono"', W / 2, 1022, W - 200, 1, 8)
  const speck = seeded(seed + 1)
  fine.globalCompositeOperation = 'destination-out'
  for (let i = 0; i < 500; i++) {
    fine.beginPath()
    fine.arc(150 + speck() * (W - 300), 994 + speck() * 36, 0.4 + speck() * 1.1, 0, Math.PI * 2)
    fine.fill()
  }
  ink.drawImage(fine.canvas, 0, 0)

  // Print: ink sits in the paper (multiply), a touch soft.
  out.save()
  out.globalCompositeOperation = 'multiply'
  out.filter = 'blur(0.4px)'
  out.globalAlpha = 0.85
  out.drawImage(spot.canvas, 0, 0)
  out.globalAlpha = 0.93
  out.drawImage(ink.canvas, 0, 0)
  out.filter = 'none'
  out.globalAlpha = 1

  // Stains: a coffee ring and a tide mark.
  for (const [x, y, r] of [
    [W - 150 + rand() * 40, 120 + rand() * 60, 70 + rand() * 20],
    [150 + rand() * 60, H - 230 + rand() * 50, 110 + rand() * 30],
  ]) {
    out.fillStyle = 'rgba(150,100,40,0.06)'
    out.beginPath()
    out.arc(x, y, r, 0, Math.PI * 2)
    out.fill()
    for (let k = 0; k < 5; k++) {
      out.strokeStyle = `rgba(125,80,30,${0.06 + rand() * 0.1})`
      out.lineWidth = 1.5 + rand() * 4
      const a0 = rand() * Math.PI * 2
      out.beginPath()
      out.arc(x + (rand() - 0.5) * 4, y + (rand() - 0.5) * 4, r - rand() * 4, a0, a0 + Math.PI * (1.2 + rand() * 0.8))
      out.stroke()
    }
  }

  // Folds: a shaded half, a dark groove and a light ridge.
  const shade = out.createLinearGradient(folds.x, 0, folds.x + 120, 0)
  shade.addColorStop(0, 'rgba(90,65,30,0.12)')
  shade.addColorStop(1, 'rgba(90,65,30,0)')
  out.fillStyle = shade
  out.fillRect(folds.x, 0, 120, H)
  const shadeY = out.createLinearGradient(0, folds.y, 0, folds.y - 100)
  shadeY.addColorStop(0, 'rgba(90,65,30,0.1)')
  shadeY.addColorStop(1, 'rgba(90,65,30,0)')
  out.fillStyle = shadeY
  out.fillRect(0, folds.y - 100, W, 100)
  out.restore()
  const fold = (vertical: boolean) => {
    for (const [off, style, lw] of [
      [0, 'rgba(70,48,20,0.32)', 1.6],
      [1.8, 'rgba(255,250,232,0.4)', 1.8],
    ] as const) {
      out.strokeStyle = style
      out.lineWidth = lw
      out.beginPath()
      for (let t = 0; t <= 1.001; t += 0.05) {
        const j = (rand() - 0.5) * 1.6 + off
        if (vertical) out.lineTo(folds.x + j, t * H)
        else out.lineTo(t * W, folds.y + j)
      }
      out.stroke()
    }
  }
  fold(true)
  fold(false)

  // Edges: browned and burnt-in.
  out.save()
  out.globalCompositeOperation = 'multiply'
  const vig = out.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.72)
  vig.addColorStop(0, 'rgba(255,255,255,1)')
  vig.addColorStop(1, 'rgba(150,105,50,1)')
  out.fillStyle = vig
  out.fillRect(0, 0, W, H)
  for (const [x0, y0, x1, y1] of [
    [0, 0, 60, 0],
    [W, 0, W - 60, 0],
    [0, 0, 0, 60],
    [0, H, 0, H - 60],
  ]) {
    const e = out.createLinearGradient(x0, y0, x1, y1)
    e.addColorStop(0, 'rgba(140,95,45,1)')
    e.addColorStop(1, 'rgba(255,255,255,1)')
    out.fillStyle = e
    out.fillRect(0, 0, W, H)
  }
  out.restore()

  // Grain.
  const img = out.getImageData(0, 0, W, H)
  for (let i = 0; i < img.data.length; i += 4) {
    const n = (rand() - 0.5) * 9
    img.data[i] += n
    img.data[i + 1] += n
    img.data[i + 2] += n
  }
  out.putImageData(img, 0, 0)

  // Torn outline with the bottom-right corner ripped away; everything outside it is transparent.
  const m = 8
  const edge: [number, number][] = []
  const run = (x0: number, y0: number, x1: number, y1: number, jit: number) => {
    const n = Math.round(Math.hypot(x1 - x0, y1 - y0) / 7)
    for (let i = 0; i < n; i++) edge.push([x0 + ((x1 - x0) * i) / n + (rand() - 0.5) * jit, y0 + ((y1 - y0) * i) / n + (rand() - 0.5) * jit])
  }
  run(m, m, W - m, m, 3)
  run(W - m, m, W - m, H - 128, 3)
  const tearFrom = edge.length
  run(W - m, H - 128, W - 158, H - m, 14)
  const tearTo = edge.length
  run(W - 158, H - m, m, H - m, 3)
  run(m, H - m, m, m, 3)
  // Some posters lose the bottom-left corner instead (own seed, so the rest of the print is unchanged).
  if (seeded(seed + 2)() < 0.5) for (const p of edge) p[0] = W - p[0]
  out.save()
  out.globalCompositeOperation = 'destination-in'
  out.fillStyle = '#000'
  polyline(out, edge)
  out.closePath()
  out.fill()
  out.restore()
  out.strokeStyle = 'rgba(240,230,205,0.9)' // fibres where it tore
  out.lineWidth = 3
  polyline(out, edge.slice(tearFrom, tearTo + 1))
  out.stroke()

  // Yellowed tape over the two top corners, running off the paper.
  for (const [x, y, a] of [
    [48, 46, -0.72 + rand() * 0.15],
    [W - 50, 44, 0.7 + rand() * 0.15],
  ]) {
    out.save()
    out.translate(x, y)
    out.rotate(a)
    out.fillStyle = 'rgba(226,212,160,0.55)'
    out.fillRect(-70, -20, 140, 40)
    out.strokeStyle = 'rgba(170,150,100,0.5)'
    out.lineWidth = 1
    out.strokeRect(-70, -20, 140, 40)
    for (let k = 0; k < 4; k++) {
      out.strokeStyle = 'rgba(255,255,240,0.25)'
      out.beginPath()
      const yy = -14 + rand() * 28
      out.moveTo(-60 + rand() * 30, yy)
      out.lineTo(20 + rand() * 40, yy + (rand() - 0.5) * 6)
      out.stroke()
    }
    out.restore()
  }
  return out.canvas
}

// Encode as WebP at the highest quality that fits the byte budget (default 150 KB).
export function posterWebp(canvas: HTMLCanvasElement, budget = 150_000) {
  let url = ''
  for (let q = 0.86; q >= 0.4; q -= 0.04) {
    url = canvas.toDataURL('image/webp', q)
    if (url.length * 0.75 <= budget) break
  }
  return url
}
