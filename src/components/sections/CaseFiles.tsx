import { experience, ui } from '../../data/portfolio.ts'
import CaseFileCard from './CaseFileCard.tsx'
import SectionShell from './SectionShell.tsx'

// Experience (2.4): the case files, newest first.
export default function CaseFiles() {
  const s = ui.sections.experience
  return (
    <SectionShell id="experience" kicker={s.kicker} title={s.title}>
      <ol className="mt-10 grid gap-8 md:grid-cols-2">
        {experience.map((c) => (
          <li key={c.id}>
            <CaseFileCard caseFile={c} />
          </li>
        ))}
      </ol>
    </SectionShell>
  )
}
