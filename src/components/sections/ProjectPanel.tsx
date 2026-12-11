import type { Ref } from 'react'
import type { Project } from '../../data/portfolio.ts'
import { ui } from '../../data/portfolio.ts'
import { ProjectDetails } from './ProjectCard.tsx'

type Props = { project: Project; onClose: () => void; headingRef: Ref<HTMLHeadingElement> }

// The Batcomputer's detail panel (4.5): the selected project's text, links included, beside its screen. Same blocks
// as the DOM card, so content comes from data and TODO links render disabled exactly as there. Projects moves focus
// to the title when it opens; Back (or Esc, or a click on the cave) closes it and focus returns to the screen's
// mirror button. Not modal: the cave stays clickable and Tab can leave it.
// ponytail: right-hand column at every stage width; on a narrow (portrait tablet) stage move it to a bottom sheet.
export default function ProjectPanel({ project: p, onClose, headingRef }: Props) {
  return (
    <div
      role="region"
      aria-labelledby={`panel-${p.id}`}
      className="absolute inset-y-4 right-4 w-[min(30rem,calc(45%-1rem))] overflow-y-auto rounded-card border border-line bg-surface/95 p-5 shadow-card backdrop-blur-sm motion-safe:animate-[panel-in_var(--duration-base)_var(--ease-noir)]"
    >
      <button type="button" onClick={onClose} className="mb-4 rounded-full border border-line px-4 py-2 font-mono text-sm">
        ← {ui.projects.back}
      </button>
      <ProjectDetails project={p} id={`panel-${p.id}`} headingRef={headingRef} />
    </div>
  )
}
