import { projects, ui } from '../../data/portfolio.ts'
import ProjectCard from './ProjectCard.tsx'
import SectionShell from './SectionShell.tsx'

// Projects (2.6): the DOM Batcomputer. Phase 4 puts the same cards on the 3D monitor wall.
export default function Projects() {
  const s = ui.sections.projects
  return (
    <SectionShell id="projects" kicker={s.kicker} title={s.title}>
      <ul className="mt-10 space-y-10">
        {projects.map((p) => (
          <li key={p.id}>
            <ProjectCard project={p} />
          </li>
        ))}
      </ul>
    </SectionShell>
  )
}
