import { useEffect } from 'react'
import { trophies, ui } from '../../data/portfolio.ts'
import { wants3D, watchCapability } from '../../lib/capability.ts'
import { useHydrated } from '../../lib/useHydrated.ts'
import { useUI } from '../../store/useUI.ts'
import LazyCanvas from '../canvas/shared/LazyCanvas.tsx'
import SectionShell from './SectionShell.tsx'
import TrophyCard from './TrophyCard.tsx'

const trophyScene = () => import('../canvas/TrophyRoom/TrophyCanvas.tsx')

// Leadership & achievements (2.8). On capable devices the 3D Trophy Room (Phase 7) stands above the cards; 7.3
// makes its cases interactive.
export default function TrophyRoom() {
  const s = ui.sections.trophies
  const hydrated = useHydrated()
  const capable = useUI(wants3D)
  useEffect(watchCapability, [])
  return (
    <SectionShell id="trophies" kicker={s.kicker} title={s.title}>
      {hydrated && capable && (
        <LazyCanvas
          scene={trophyScene}
          className="relative mt-10 h-[min(60svh,32rem)] overflow-hidden rounded-card border border-line bg-night"
        />
      )}
      <ul className="mt-10 grid gap-6 md:grid-cols-2">
        {trophies.map((t) => (
          <li key={t.id}>
            <TrophyCard trophy={t} />
          </li>
        ))}
      </ul>
    </SectionShell>
  )
}
