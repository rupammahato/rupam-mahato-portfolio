import { useEffect } from 'react'
import { trophies, ui } from '../../data/portfolio.ts'
import { wants3D, watchCapability } from '../../lib/capability.ts'
import { useHydrated } from '../../lib/useHydrated.ts'
import { useUI } from '../../store/useUI.ts'
import LazyCanvas from '../canvas/shared/LazyCanvas.tsx'
import SectionShell from './SectionShell.tsx'
import TrophyCard from './TrophyCard.tsx'

const trophyScene = () => import('../canvas/TrophyRoom/TrophyCanvas.tsx')

// The 3D Trophy Room (7.1–7.3): the gallery in a framed stage and the lit trophy's story below it. The canvas is
// aria-hidden; keyboard and screen-reader users get one visually hidden button per case (shown, with the focus ring,
// while focused). Pointing at a case, or focusing or pressing its button, lights it and shows its story
// (useUI.activeTrophy, the first trophy until then). All cards share one grid cell and only the active one is
// visible, so the panel always has the tallest card's height and the page never jumps between trophies.
function Gallery() {
  const active = useUI((s) => s.activeTrophy)
  const set = useUI((s) => s.set)
  return (
    <>
      <div className="relative mt-10 h-[min(60svh,32rem)] overflow-hidden rounded-card border border-line bg-night">
        <LazyCanvas scene={trophyScene} className="absolute inset-0" />
        <ul aria-label={ui.trophies.cases} className="absolute inset-x-0 bottom-4 flex justify-center">
          {trophies.map((t, i) => (
            <li key={t.id}>
              <button
                type="button"
                aria-pressed={i === active}
                aria-controls="trophy-story"
                onClick={() => set({ activeTrophy: i })}
                onFocus={() => set({ activeTrophy: i })}
                className="sr-only rounded-full border border-line bg-surface/90 px-4 py-2 font-mono text-sm focus-visible:not-sr-only focus-visible:px-4 focus-visible:py-2"
              >
                {ui.trophies.show} {t.title}
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div id="trophy-story" className="mt-6 grid">
        {trophies.map((t, i) => (
          <div key={t.id} className={`col-start-1 row-start-1 ${i === active ? '' : 'invisible'}`}>
            <TrophyCard trophy={t} />
          </div>
        ))}
      </div>
    </>
  )
}

// Leadership & achievements (2.8, 7.3): the 3D Trophy Room where the device can take it (D15), otherwise the DOM
// cards, which are also the prerender and hydration pass (what search engines, no-JS visitors, phones, reduced
// motion and no-WebGL get).
export default function TrophyRoom() {
  const s = ui.sections.trophies
  const hydrated = useHydrated()
  const capable = useUI(wants3D)
  useEffect(watchCapability, [])
  return (
    <SectionShell id="trophies" kicker={s.kicker} title={s.title}>
      {hydrated && capable ? (
        <Gallery />
      ) : (
        <ul className="mt-10 grid gap-6 md:grid-cols-2">
          {trophies.map((t) => (
            <li key={t.id}>
              <TrophyCard trophy={t} />
            </li>
          ))}
        </ul>
      )}
    </SectionShell>
  )
}
