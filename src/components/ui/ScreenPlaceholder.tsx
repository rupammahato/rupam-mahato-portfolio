// DOM twin of src/lib/textures/screenPlaceholder.ts: same layout numbers (screenLayout.ts), sized with container query units.
import type { CSSProperties } from 'react'
import type { Project } from '../../data/portfolio.ts'
import { ui } from '../../data/portfolio.ts'
import { screenLayout as L } from '../../lib/textures/screenLayout.ts'

const cqw = (f: number) => `${f * 100}cqw`
const at = (y: number): CSSProperties => ({ top: `${y * 100}%`, transform: 'translateY(-50%)' })

export default function ScreenPlaceholder({ id, title }: Pick<Project, 'id' | 'title'>) {
  return (
    <div
      role="img"
      aria-label={`${title}: ${ui.placeholder.screenReader}`}
      className="relative w-full overflow-hidden rounded-card bg-surface uppercase [container-type:inline-size]"
      style={{
        aspectRatio: L.aspect,
        backgroundImage: `repeating-linear-gradient(rgba(0,0,0,0.3) 0 ${cqw(L.scanline / 2)}, transparent 0 ${cqw(L.scanline)})`,
      }}
    >
      <span
        className="absolute flex items-center font-mono font-semibold text-evidence"
        style={{ ...at(L.status.y), left: `${L.pad * 100}%`, fontSize: cqw(L.status.size), gap: cqw(L.status.size * 0.4) }}
      >
        <span className="rounded-full bg-evidence" style={{ width: cqw(L.status.size * 0.6), aspectRatio: 1 }} />
        {ui.placeholder.noSignal}
      </span>
      <p
        className="absolute inset-x-0 mx-auto text-center font-display font-extrabold text-text"
        style={{ ...at(L.title.y), width: `${L.title.maxWidth * 100}%`, fontSize: cqw(L.title.size), lineHeight: L.title.lineHeight }}
      >
        {title}
      </p>
      <span
        className="absolute left-1/2 border-signal font-mono font-bold text-signal"
        style={{
          top: `${L.stamp.y * 100}%`,
          transform: `translate(-50%, -50%) rotate(${L.stamp.rotate}deg)`,
          fontSize: cqw(L.stamp.size),
          lineHeight: 2,
          letterSpacing: `${L.stamp.spacing}em`,
          // letter-spacing also trails the last letter, so shift padding to keep the visible word centred
          paddingInline: `calc(${cqw(L.stamp.size * 0.6)} + ${L.stamp.spacing / 2}em) calc(${cqw(L.stamp.size * 0.6)} - ${L.stamp.spacing / 2}em)`,
          borderWidth: cqw(L.stamp.size * 0.12),
        }}
      >
        {ui.placeholder.redacted}
      </span>
      <span
        className="absolute font-mono normal-case text-muted"
        style={{ ...at(L.id.y), left: `${L.pad * 100}%`, fontSize: cqw(L.id.size) }}
      >
        {id}
      </span>
    </div>
  )
}
