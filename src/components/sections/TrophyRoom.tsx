import { trophies, ui } from '../../data/portfolio.ts'
import SectionShell from './SectionShell.tsx'
import TrophyCard from './TrophyCard.tsx'

// Leadership & achievements (2.8). Phase 7 puts these in 3D glass cases.
export default function TrophyRoom() {
  const s = ui.sections.trophies
  return (
    <SectionShell id="trophies" kicker={s.kicker} title={s.title}>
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
