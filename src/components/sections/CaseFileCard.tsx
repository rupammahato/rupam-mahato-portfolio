import type { CaseFile } from '../../data/portfolio.ts'
import { ui } from '../../data/portfolio.ts'
import TechList from '../ui/TechList.tsx'

type Props = { caseFile: CaseFile; variant?: CaseFile['type'] }

const t = ui.caseFile

// One experience entry (2.4). The founding role gets the "Wayne Enterprises R&D" treatment: raised card, signal edge.
export default function CaseFileCard({ caseFile: c, variant = c.type }: Props) {
  const founding = variant === 'founding'
  return (
    <article
      aria-labelledby={`case-${c.id}`}
      className={`relative rounded-card border p-5 shadow-card sm:p-6 ${founding ? 'border-signal/60 bg-raised' : 'border-line bg-surface'}`}
    >
      <p className={`font-mono text-xs uppercase tracking-[0.2em] ${founding ? 'text-signal' : 'text-evidence'}`}>
        {founding ? t.founding : t.internship}
      </p>
      <h3 id={`case-${c.id}`} className="mt-2 text-xl font-bold">
        {c.company}
      </h3>
      <p className="mt-1 text-sm text-muted">
        {c.role} · <time>{c.period}</time>
      </p>
      <p className="mt-4">
        <span className="font-mono text-xs uppercase tracking-[0.2em] text-muted">{t.objective}: </span>
        {c.objective}
      </p>
      <ul className="mt-4 space-y-2 text-sm text-text/90">
        {c.bullets.map((b) => (
          <li key={b} className="flex gap-3">
            <span aria-hidden="true" className="mt-[0.55em] size-1.5 shrink-0 rounded-full bg-evidence" />
            {b}
          </li>
        ))}
      </ul>
      {c.productAngle && (
        <details className="group mt-4 rounded-control border border-line bg-night/40">
          <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 px-4 text-sm font-semibold text-sodium [&::-webkit-details-marker]:hidden">
            {t.productAngle}
            <span aria-hidden="true" className="transition-transform duration-(--duration-fast) group-open:rotate-45">
              +
            </span>
          </summary>
          <ul className="space-y-2 px-4 pb-4 text-sm">
            {c.productAngle.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        </details>
      )}
      <div className="mt-5 flex flex-wrap items-end justify-between gap-4 border-t border-line pt-4">
        <TechList slugs={c.stack} label={t.stack} size={22} />
        {c.headlineStat && (
          <p className="sm:text-right">
            <span className="block font-mono text-xl font-semibold text-signal">{c.headlineStat.value}</span>
            <span className="text-xs text-muted">{c.headlineStat.label}</span>
          </p>
        )}
      </div>
    </article>
  )
}
