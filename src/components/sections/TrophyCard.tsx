import type { Trophy } from '../../data/portfolio.ts'
import { ui } from '../../data/portfolio.ts'
import StatBlock from '../ui/StatBlock.tsx'

// One achievement (2.8), styled as a lit display case. Empty period, bullets or stats leave no trace.
export default function TrophyCard({ trophy: t }: { trophy: Trophy }) {
  return (
    <article
      aria-labelledby={`trophy-${t.id}`}
      className="relative flex h-full flex-col overflow-hidden rounded-card border border-line bg-surface p-5 shadow-card sm:p-6"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-[radial-gradient(ellipse_60%_100%_at_50%_0%,color-mix(in_oklab,var(--color-sodium)_14%,transparent),transparent)]"
      />
      <p className="relative font-mono text-xs uppercase tracking-[0.2em] text-sodium">
        {t.role}
        {t.period && (
          <>
            {' · '}
            <span className="text-muted">{t.period}</span>
          </>
        )}
      </p>
      <h3 id={`trophy-${t.id}`} className="relative mt-2 text-xl font-bold">
        {t.title}
      </h3>
      <p className="mt-3 text-text/90">{t.story}</p>
      {t.bullets.length > 0 && (
        <ul className="mt-4 space-y-2 text-sm text-text/90">
          {t.bullets.map((b) => (
            <li key={b} className="flex gap-3">
              <span aria-hidden="true" className="mt-[0.55em] size-1.5 shrink-0 rotate-45 bg-sodium" />
              {b}
            </li>
          ))}
        </ul>
      )}
      {t.stats.length > 0 && (
        <div className="mt-auto pt-5">
          <dl aria-label={ui.trophies.stats} className="flex flex-wrap gap-x-8 gap-y-4 border-t border-line pt-4">
            {t.stats.map((s) => (
              <StatBlock key={s.label} {...s} />
            ))}
          </dl>
        </div>
      )}
    </article>
  )
}
