import { projects, ui } from '../../data/portfolio.ts'
import LazyCanvas from '../canvas/shared/LazyCanvas.tsx'
import ProjectCard from './ProjectCard.tsx'
import SectionShell from './SectionShell.tsx'

const caveScene = () => import('../canvas/Batcomputer/BatcomputerCanvas.tsx')

// The cave stays pinned behind the cards while Projects scrolls by; the mask softens its top and bottom edges.
const cave = (
  <LazyCanvas
    scene={caveScene}
    className="sticky top-0 h-svh mask-[linear-gradient(transparent,black_15%,black_85%,transparent)]"
  />
)

// Projects (2.6, 4.1): the DOM Batcomputer, over the 3D Batcave on capable devices. Phase 4 puts the same cards on
// the 3D monitor wall.
export default function Projects() {
  const s = ui.sections.projects
  return (
    <SectionShell id="projects" kicker={s.kicker} title={s.title} backdrop={cave}>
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
