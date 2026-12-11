import { ShapeGeometry, type BufferGeometry } from 'three'
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js'
import { resolveIcon } from '../../../lib/icons.ts'

// Logo geometry for the belt's chips (6.3): a slug's logo as flat shapes, one part per colour, centred and scaled to
// fit a SIZE-unit square, facing +z. Built once per slug and cached (also across pouches opening and closing).
// Same source as the DOM icons (lib/icons.ts): Simple Icons and original glyphs are a path in a 24×24 box, Devicon
// logos are local SVG files fetched once. Brand colours too dark for the night background use the text colour, as
// the DOM icons do. A slug with no logo (monogram) has no parts: the chip shows blank.

export type LogoPart = { geometry: BufferGeometry; color: string }

const SIZE = 0.19
const TEXT = '#e8eaed'
const cache = new Map<string, Promise<LogoPart[]>>()

function build(svg: string): LogoPart[] {
  const { paths } = new SVGLoader().parse(svg)
  const parts = paths.map((p) => {
    const fill = (p.userData?.style as { fill?: string } | undefined)?.fill ?? TEXT
    return { geometry: new ShapeGeometry(p.toShapes()), color: !fill || fill === 'currentColor' || fill === 'none' ? TEXT : fill }
  })
  // Fit the union of all parts into the square, centred; flip y (SVG y points down).
  parts.forEach((p) => p.geometry.computeBoundingBox())
  const min = { x: Infinity, y: Infinity }
  const max = { x: -Infinity, y: -Infinity }
  for (const { geometry: g } of parts) {
    min.x = Math.min(min.x, g.boundingBox!.min.x)
    min.y = Math.min(min.y, g.boundingBox!.min.y)
    max.x = Math.max(max.x, g.boundingBox!.max.x)
    max.y = Math.max(max.y, g.boundingBox!.max.y)
  }
  const s = SIZE / Math.max(max.x - min.x, max.y - min.y)
  for (const { geometry: g } of parts) g.translate(-(min.x + max.x) / 2, -(min.y + max.y) / 2, 0).scale(s, -s, 1)
  return parts
}

export function logoParts(slug: string): Promise<LogoPart[]> {
  let p = cache.get(slug)
  if (!p) {
    const icon = resolveIcon(slug)
    p =
      icon.source === 'devicon'
        ? fetch(icon.src).then((r) => r.text()).then(build)
        : icon.source === 'monogram'
          ? Promise.resolve([])
          : Promise.resolve(
              build(
                `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="${icon.color === 'currentColor' ? TEXT : icon.color}" d="${icon.path}"/></svg>`,
              ),
            )
    p = p.catch(() => []) // a logo that fails to load leaves a blank chip, never a broken scene
    cache.set(slug, p)
  }
  return p
}
