import { useEffect, useRef, type KeyboardEvent } from 'react'
import { skills, ui } from '../../data/portfolio.ts'
import { wants3D, watchCapability } from '../../lib/capability.ts'
import { useHydrated } from '../../lib/useHydrated.ts'
import { useUI } from '../../store/useUI.ts'
import LazyCanvas from '../canvas/shared/LazyCanvas.tsx'
import TechIcon from '../ui/TechIcon.tsx'
import SectionShell from './SectionShell.tsx'

const categories = Object.entries(skills)
const beltScene = () => import('../canvas/UtilityBelt/BeltCanvas.tsx')

// Logos only: the name appears on hover, keyboard focus or tap (each tile is focusable), and screen readers read it
// from the logo's aria-label.
function LogoGrid({ items }: { items: (typeof skills)[string] }) {
  return (
    <ul className="flex flex-wrap gap-3">
      {items.map((s) => (
        <li
          key={s.name}
          tabIndex={0}
          className="group relative grid size-16 place-items-center rounded-card border border-line bg-surface outline-offset-2 transition-colors duration-(--duration-fast) hover:border-control hover:bg-raised focus:border-control focus:bg-raised"
        >
          <TechIcon slug={s.slug} name={s.name} size={32} />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-2 -translate-x-1/2 translate-y-1 w-max max-w-24 rounded-control bg-text px-2 py-1 text-center text-xs font-semibold text-night opacity-0 transition duration-(--duration-fast) group-hover:translate-y-0 group-hover:opacity-100 group-focus:translate-y-0 group-focus:opacity-100"
          >
            {s.name}
          </span>
        </li>
      ))}
    </ul>
  )
}

// Skills (2.7): one tab per data key (D8). Without JavaScript every category is listed under its own heading.
export default function Skills() {
  const s = ui.sections.skills
  const hydrated = useHydrated()
  const capable = useUI(wants3D)
  useEffect(watchCapability, [])
  const active = useUI((s) => s.activeCategory) // shared with the belt's pouches (6.2)
  const set = useUI((s) => s.set)
  const setActive = (i: number) => set({ activeCategory: i })
  const tabs = useRef<(HTMLButtonElement | null)[]>([])

  const onKey = (e: KeyboardEvent) => {
    const last = categories.length - 1
    const next = { ArrowRight: active + 1, ArrowLeft: active - 1, Home: 0, End: last }[e.key]
    if (next === undefined) return
    e.preventDefault()
    const i = next > last ? 0 : next < 0 ? last : next
    setActive(i)
    tabs.current[i]?.focus()
  }

  if (!hydrated)
    return (
      <SectionShell id="skills" kicker={s.kicker} title={s.title}>
        <div className="mt-10 space-y-8">
          {categories.map(([name, items]) => (
            <div key={name}>
              <h3 className="mb-4 font-mono text-sm uppercase tracking-[0.2em] text-muted">{name}</h3>
              <LogoGrid items={items} />
            </div>
          ))}
        </div>
      </SectionShell>
    )

  return (
    <SectionShell id="skills" kicker={s.kicker} title={s.title}>
      {/* the utility belt (6.1) above the tabs on capable devices: clicking a pouch selects its tab and the tabs
          open pouches, through useUI.activeCategory (6.2) */}
      {capable && (
        <>
          <LazyCanvas
            scene={beltScene}
            className="relative mt-10 h-[min(55svh,30rem)] overflow-hidden rounded-card border border-line bg-night"
          />
          {/* the canvas is aria-hidden: say which pouch opened and what's in it (6.4). Silent on load, since live
              regions only announce changes; mobile, reduced motion and no-WebGL get the plain grid and no belt */}
          <p aria-live="polite" aria-atomic="true" className="sr-only">
            {`${categories[active][0]} ${ui.skills.pouchOpen} ${categories[active][1].map((x) => x.name).join(', ')}`}
          </p>
        </>
      )}
      <div
        role="tablist"
        aria-label={ui.skills.tabs}
        onKeyDown={onKey}
        className="-mx-(--spacing-gutter) mt-10 flex snap-x scroll-px-(--spacing-gutter) gap-2 overflow-x-auto px-(--spacing-gutter) pb-2 [scrollbar-width:none] md:mx-0 md:flex-wrap md:overflow-visible md:px-0"
      >
        {categories.map(([name], i) => (
          <button
            key={name}
            ref={(el) => {
              tabs.current[i] = el
            }}
            type="button"
            role="tab"
            id={`skills-tab-${i}`}
            aria-selected={i === active}
            aria-controls={`skills-panel-${i}`}
            tabIndex={i === active ? 0 : -1}
            onClick={() => setActive(i)}
            className="min-h-11 shrink-0 snap-start rounded-control border border-line px-4 text-sm font-semibold whitespace-nowrap text-muted transition-colors duration-(--duration-fast) hover:border-control hover:text-text aria-selected:border-signal aria-selected:bg-signal aria-selected:text-night"
          >
            {name}
          </button>
        ))}
      </div>
      {categories.map(([name, items], i) => (
        <div
          key={name}
          role="tabpanel"
          id={`skills-panel-${i}`}
          aria-labelledby={`skills-tab-${i}`}
          hidden={i !== active}
          className="mt-8 min-h-40"
        >
          <LogoGrid items={items} />
        </div>
      ))}
    </SectionShell>
  )
}
