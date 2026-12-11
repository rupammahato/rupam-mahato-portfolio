import { useState } from 'react'
import { about, counters, coursework, education, profile, profiles, ui } from '../../data/portfolio.ts'
import { useHydrated } from '../../lib/useHydrated.ts'
import { isTodo } from '../../lib/todo.ts'
import ExternalLink from '../ui/ExternalLink.tsx'
import StatCounter from '../ui/StatCounter.tsx'
import SectionShell from './SectionShell.tsx'

const t = ui.about

function Wayne() {
  return (
    <div className="space-y-6">
      <p className="text-lg">{about.wayne.intro}</p>
      <dl className="grid gap-x-8 gap-y-4 sm:grid-cols-[auto_1fr]">
        <dt className="font-mono text-xs uppercase tracking-[0.2em] text-muted">{t.location}</dt>
        <dd>{profile.location}</dd>
        <dt className="font-mono text-xs uppercase tracking-[0.2em] text-muted">{t.education}</dt>
        <dd>
          <ul className="space-y-3">
            {education.map((e) => (
              <li key={e.year}>
                <span className="font-semibold">{e.degree}</span>
                <span className="block text-sm text-muted">
                  {e.institute} · {e.year} · {e.score}
                </span>
              </li>
            ))}
          </ul>
        </dd>
        <dt className="font-mono text-xs uppercase tracking-[0.2em] text-muted">{t.coursework}</dt>
        <dd className="space-y-2 text-sm">
          {Object.entries(coursework).map(([key, list]) => (
            <p key={key}>
              <span className="text-muted">{t.courseworkGroups[key as keyof typeof coursework]}: </span>
              {list.join(' · ')}
            </p>
          ))}
        </dd>
      </dl>
    </div>
  )
}

function Batman() {
  return (
    <div className="space-y-6">
      <ul className="space-y-3 text-lg">
        {about.batman.intro.map((line) => (
          <li key={line} className="flex gap-3">
            <span aria-hidden="true" className="mt-[0.6em] size-1.5 shrink-0 rotate-45 bg-signal" />
            {line}
          </li>
        ))}
      </ul>
      <dl className="grid gap-x-8 gap-y-4 sm:grid-cols-[auto_1fr]">
        <dt className="font-mono text-xs uppercase tracking-[0.2em] text-muted">{t.alias}</dt>
        <dd className="font-mono text-signal">{profile.alias}</dd>
        <dt className="font-mono text-xs uppercase tracking-[0.2em] text-muted">{t.handles}</dt>
        <dd>
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            {profiles
              .filter((p) => !isTodo(p.handle))
              .map((p) => (
                <li key={p.platform}>
                  <span className="text-muted">{p.platform}: </span>
                  <ExternalLink href={p.url}>{p.handle}</ExternalLink>
                </li>
              ))}
          </ul>
        </dd>
      </dl>
    </div>
  )
}

// About (2.3): a dossier card with a Bruce Wayne ⇄ Batman toggle, then the counters. Without JavaScript both
// identities are shown one after the other and the toggle is hidden.
export default function WayneFile() {
  const hydrated = useHydrated()
  const [batman, setBatman] = useState(false)
  const s = ui.sections.about

  return (
    <SectionShell id="about" kicker={s.kicker} title={s.title}>
      <article
        className={`mt-10 rounded-card border bg-surface shadow-card transition-colors duration-(--duration-base) ${batman ? 'border-signal/50' : 'border-line'}`}
      >
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-line px-5 py-4 sm:px-8">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-evidence">{t.fileLabel}</p>
          {hydrated && (
            // "Bruce Wayne" sits outside the button so its visible text ("Batman") stays inside its name ("Batman mode").
            <div className="flex items-center gap-1 text-sm font-semibold">
            <span aria-hidden="true" onClick={() => setBatman(false)} className={`cursor-pointer px-2 ${batman ? 'text-muted' : 'text-text'}`}>
              {about.wayne.label}
            </span>
            <button
              type="button"
              aria-pressed={batman}
              aria-label={t.toggle}
              onClick={() => setBatman((b) => !b)}
              className="group inline-flex min-h-11 items-center gap-3 rounded-control px-2"
            >
              <span
                aria-hidden="true"
                className="relative h-6 w-11 rounded-full border border-control bg-night transition-colors group-aria-pressed:border-signal"
              >
                <span className="absolute top-0.5 left-0.5 size-4.5 rounded-full bg-muted transition-transform duration-(--duration-base) ease-noir group-aria-pressed:translate-x-5 group-aria-pressed:bg-signal" />
              </span>
              <span aria-hidden="true" className={batman ? 'text-signal' : 'text-muted'}>
                {about.batman.label}
              </span>
            </button>
            </div>
          )}
        </header>
        <div className="px-5 py-6 sm:px-8 sm:py-8">
          {hydrated ? (
            <div aria-live="polite">
              <h3 className="sr-only">{batman ? about.batman.label : about.wayne.label}</h3>
              {batman ? <Batman /> : <Wayne />}
            </div>
          ) : (
            <div className="space-y-10">
              <h3 className="font-mono text-sm uppercase tracking-[0.2em] text-muted">{about.wayne.label}</h3>
              <Wayne />
              <h3 className="font-mono text-sm uppercase tracking-[0.2em] text-signal">{about.batman.label}</h3>
              <Batman />
            </div>
          )}
        </div>
      </article>
      <dl aria-label={t.counters} className="mt-10 grid grid-cols-2 gap-6 lg:grid-cols-4">
        {counters.map((c) => (
          <StatCounter key={c.label} {...c} />
        ))}
      </dl>
    </SectionShell>
  )
}
