import { useEffect, useRef, useState } from 'react'
import { experience, ui } from '../../data/portfolio.ts'
import { wants3D, watchCapability } from '../../lib/capability.ts'
import { useHydrated } from '../../lib/useHydrated.ts'
import { useUI } from '../../store/useUI.ts'
import LazyCanvas from '../canvas/shared/LazyCanvas.tsx'
import CaseFileCard from './CaseFileCard.tsx'
import SectionShell from './SectionShell.tsx'

const roadScene = () => import('../canvas/Batmobile/RoadCanvas.tsx')

// Pins sit on each card's inner edge, so on the two-column board every string runs through the centre gap and never
// crosses a card. Below md the cards stack and the pins (and string) run down a left gutter, like a timeline.
const pinPlace = (i: number) =>
  `-left-[1.375rem] top-8 -translate-x-1/2 ${i % 2 ? 'md:left-0' : 'md:left-auto md:right-0 md:translate-x-1/2'}`

// Experience (2.5): the evidence board (Option B, and the phone/no-WebGL view). Cards stay in DOM order, newest first;
// the red string is drawn in an SVG behind them from the pins' measured centres, redrawn whenever anything resizes.
export default function CaseFiles() {
  const s = ui.sections.experience
  const board = useRef<HTMLOListElement>(null)
  const [string, setString] = useState('')
  useEffect(watchCapability, [])
  // ponytail: the road shows above the board on capable devices until 5.5 makes it a switch.
  const hydrated = useHydrated()
  const capable = useUI(wants3D)

  useEffect(() => {
    const el = board.current
    if (!el) return
    const draw = () => {
      const box = el.getBoundingClientRect()
      const pins = [...el.querySelectorAll('[data-pin]')].map((p) => {
        const r = p.getBoundingClientRect()
        return [r.left + r.width / 2 - box.left, r.top + r.height / 2 - box.top]
      })
      // Each span sags a little under its own weight: a quadratic curve dipped by 8% of its length.
      setString(
        pins
          .slice(1)
          .map(([x, y], i) => {
            const [px, py] = pins[i]
            const sag = Math.hypot(x - px, y - py) * 0.08
            return `M${px} ${py}Q${(px + x) / 2} ${(py + y) / 2 + sag} ${x} ${y}`
          })
          .join(''),
      )
    }
    const ro = new ResizeObserver(draw)
    ro.observe(el)
    for (const li of el.children) ro.observe(li)
    return () => ro.disconnect()
  }, [])

  return (
    <SectionShell id="experience" kicker={s.kicker} title={s.title}>
      {hydrated && capable && (
        // The road track (5.2): tall enough for ¾ of a screen of scrolling per case file; the stage stays pinned
        // below the header while you scroll through it, and Drive turns its position into the car's progress.
        <div data-road-track className="relative mt-10" style={{ height: `${(experience.length + 1) * 75 + 100}svh` }}>
          <div className="sticky top-[calc(5rem+env(safe-area-inset-top))] h-[calc(100svh-6rem)] overflow-hidden rounded-card border border-line bg-night">
            <LazyCanvas scene={roadScene} className="absolute inset-0" />
          </div>
        </div>
      )}
      <ol ref={board} className="relative mt-10 grid gap-10 pl-8 md:grid-cols-2 md:gap-x-20 md:gap-y-12 md:pl-0">
        <svg aria-hidden="true" className="pointer-events-none absolute inset-0 size-full overflow-visible">
          <path d={string} fill="none" className="stroke-evidence" strokeWidth={1.5} strokeLinecap="round" />
        </svg>
        {experience.map((c, i) => (
          <li key={c.id} className={`relative ${i % 2 ? 'md:mt-20' : ''}`}>
            <CaseFileCard caseFile={c} />
            <span
              data-pin
              aria-hidden="true"
              className={`absolute z-10 size-4 rounded-full bg-evidence shadow-[inset_-2px_-2px_0_rgb(0_0_0/0.35),0_2px_4px_rgb(0_0_0/0.6)] ${pinPlace(i)}`}
            />
          </li>
        ))}
      </ol>
    </SectionShell>
  )
}
