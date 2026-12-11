import { useEffect, useRef } from 'react'
import { projects, ui } from '../../data/portfolio.ts'
import { wants3D, watchCapability } from '../../lib/capability.ts'
import { useHydrated } from '../../lib/useHydrated.ts'
import { useUI } from '../../store/useUI.ts'
import LazyCanvas from '../canvas/shared/LazyCanvas.tsx'
import ProjectCard from './ProjectCard.tsx'
import ProjectPanel from './ProjectPanel.tsx'
import SectionShell from './SectionShell.tsx'

const caveScene = () => import('../canvas/Batcomputer/BatcomputerCanvas.tsx')
const t = ui.projects

// The 3D Batcomputer (4.1–4.5): the cave in a framed stage, plus its DOM mirror. The canvas is aria-hidden; keyboard
// and screen-reader users get one visually hidden button per project (shown, with the focus ring, while focused; its
// screen lights up too). A click on a screen or Enter on its button flies the camera in and opens the detail panel.
// Back, Esc or a click on the cave flies out and returns focus to the button.
function Batcomputer() {
  const selected = useUI((s) => s.selectedProject)
  const set = useUI((s) => s.set)
  const heading = useRef<HTMLHeadingElement>(null)
  const buttons = useRef(new Map<string, HTMLButtonElement>())
  const last = useRef<string | null>(null)

  // Focus follows the camera. Flying in: the panel's title, so it is read first. Flying out by any route (Back, Esc, a click
  // on the cave): the screen's mirror button, unless focus has already moved to another control. When the panel unmounts
  // focus drops to <body>; a click on the canvas focuses <main> (tabindex -1, the skip-link target).
  useEffect(() => {
    if (selected) heading.current?.focus()
    else if (last.current && document.activeElement?.matches('body, [tabindex="-1"]')) buttons.current.get(last.current)?.focus()
    last.current = selected
    if (!selected) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && set({ selectedProject: null })
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [selected, set])

  const open = projects.find((p) => p.id === selected)
  return (
    <div className="relative mt-10 h-[min(80svh,52rem)] min-h-[28rem] overflow-hidden rounded-card border border-line bg-night">
      <LazyCanvas scene={caveScene} className="absolute inset-0" />
      <ul className="absolute inset-x-0 bottom-4 flex justify-center">
        {projects.map((p) => (
          <li key={p.id}>
            <button
              ref={(el) => void (el ? buttons.current.set(p.id, el) : buttons.current.delete(p.id))}
              type="button"
              aria-pressed={selected === p.id}
              onClick={() => set({ selectedProject: p.id })}
              onFocus={() => set({ focusedProject: p.id })}
              onBlur={() => set({ focusedProject: null })}
              className="sr-only rounded-full border border-line bg-surface/90 px-4 py-2 font-mono text-sm focus-visible:not-sr-only focus-visible:px-4 focus-visible:py-2"
            >
              {t.open} {p.title}
            </button>
          </li>
        ))}
      </ul>
      {open && <ProjectPanel project={open} onClose={() => set({ selectedProject: null })} headingRef={heading} />}
    </div>
  )
}

// Projects (2.6, 4.6): the 3D Batcomputer where the device can take it (D15), otherwise the DOM cards. The prerender
// and the hydration pass are the cards, so they are what search engines, no-JS visitors, phones, reduced motion
// and no-WebGL get; capable devices swap to the Batcomputer right after hydration (below the fold, so no visible
// shift), and back to the cards if capability changes (a resize into phone size, reduced motion switched on).
export default function Projects() {
  const s = ui.sections.projects
  useEffect(watchCapability, [])
  const hydrated = useHydrated()
  const capable = useUI(wants3D)
  return (
    <SectionShell id="projects" kicker={s.kicker} title={s.title}>
      {hydrated && capable ? (
        <Batcomputer />
      ) : (
        <ul className="mt-10 space-y-10">
          {projects.map((p) => (
            <li key={p.id}>
              <ProjectCard project={p} />
            </li>
          ))}
        </ul>
      )}
    </SectionShell>
  )
}
