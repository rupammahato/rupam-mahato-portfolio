import { profiles, ui } from '../../data/portfolio.ts'
import WantedPoster from '../ui/WantedPoster.tsx'
import SectionShell from './SectionShell.tsx'

// Profiles (2.9): one wanted poster per coding profile. Live stats arrive in Phase 8.
export default function RoguesGallery() {
  const s = ui.sections.rogues
  return (
    <SectionShell id="rogues" kicker={s.kicker} title={s.title}>
      <ul className="mt-10 grid grid-cols-1 gap-8 min-[480px]:grid-cols-2 lg:grid-cols-4">
        {profiles.map((p) => (
          <li key={p.platform} className="mx-auto w-full max-w-72">
            <WantedPoster profile={p} />
          </li>
        ))}
      </ul>
    </SectionShell>
  )
}
