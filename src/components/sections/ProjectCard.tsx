import type { Ref } from 'react'
import type { Project } from '../../data/portfolio.ts'
import { ui } from '../../data/portfolio.ts'
import ExternalLink from '../ui/ExternalLink.tsx'
import ScreenPlaceholder from '../ui/ScreenPlaceholder.tsx'
import StatBlock from '../ui/StatBlock.tsx'
import TechList from '../ui/TechList.tsx'

const t = ui.projects

// One project (2.6): screenshot (or its "no signal" placeholder until the file exists), tagline, bullets, stats,
// logos and links. Absent links are not shown; TODO links render disabled.
export default function ProjectCard({ project: p }: { project: Project }) {
  return (
    <article
      aria-labelledby={`project-${p.id}`}
      className="grid gap-6 rounded-card border border-line bg-surface p-4 shadow-card sm:p-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-10"
    >
      <div className="self-start overflow-hidden rounded-card border border-line">
        {__SCREENS__.includes(p.screenshot) ? (
          // Each screenshot ships with an 800×500 "-800" twin for phones (1.30–1.32).
          <img
            src={p.screenshot}
            srcSet={`${p.screenshot.replace(/\.webp$/, '-800.webp')} 800w, ${p.screenshot} 1600w`}
            sizes="(min-width: 1024px) 40vw, 100vw"
            alt={`${p.title}: ${t.screenshot}`}
            width={1600}
            height={1000}
            loading="lazy"
            decoding="async"
            className="block h-auto w-full"
          />
        ) : (
          <ScreenPlaceholder id={p.id} title={p.title} />
        )}
      </div>
      <ProjectDetails project={p} id={`project-${p.id}`} />
    </article>
  )
}

// The text half of a project (2.6, 4.5): context, title, tagline, bullets, stats, stack and links. Shared by the card
// and the Batcomputer's detail panel; `id` labels its container, and `headingRef` makes the title a focus target.
export function ProjectDetails({ project: p, id, headingRef }: { project: Project; id: string; headingRef?: Ref<HTMLHeadingElement> }) {
  return (
    <div>
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted">
        {p.context} · <time>{p.period}</time>
      </p>
      <h3 id={id} ref={headingRef} tabIndex={headingRef ? -1 : undefined} className="mt-2 text-2xl font-bold outline-none">
        {p.title}
      </h3>
      <p className="mt-2 text-lg text-text/90">{p.tagline}</p>
      <ul className="mt-4 space-y-2 text-sm text-text/90">
        {p.bullets.map((b) => (
          <li key={b} className="flex gap-3">
            <span aria-hidden="true" className="mt-[0.55em] size-1.5 shrink-0 bg-fog" />
            {b}
          </li>
        ))}
      </ul>
      <dl aria-label={t.stats} className="mt-5 grid grid-cols-3 gap-4 border-y border-line py-4">
        {p.stats.map((s) => (
          <StatBlock key={s.label} {...s} />
        ))}
      </dl>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
        <TechList slugs={p.stack} label={t.stack} size={22} />
        <p className="flex flex-wrap gap-x-6 gap-y-2 font-semibold">
          {p.live && <ExternalLink href={p.live} className="inline-flex min-h-11 items-center">{t.live}</ExternalLink>}
          {p.github && <ExternalLink href={p.github} className="inline-flex min-h-11 items-center">{t.github}</ExternalLink>}
        </p>
      </div>
    </div>
  )
}
