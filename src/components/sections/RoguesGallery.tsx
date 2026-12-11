import { useEffect, useRef, useState, type ReactNode } from 'react'
import { profiles, ui } from '../../data/portfolio.ts'
import { fetchStats, type CodeforcesStats, type Failed, type GitHubStats, type LeetCodeStats } from '../../lib/stats.ts'
import { useHydrated } from '../../lib/useHydrated.ts'
import ContributionGraph from '../ui/ContributionGraph.tsx'
import Sparkline from '../ui/Sparkline.tsx'
import WantedPoster from '../ui/WantedPoster.tsx'
import SectionShell from './SectionShell.tsx'

const t = ui.rogues
type Source = 'github' | 'leetcode' | 'codeforces'
type Loaded = { github?: GitHubStats | Failed; leetcode?: LeetCodeStats | Failed; codeforces?: CodeforcesStats | Failed }

const small = 'font-sans text-xs font-normal text-muted'

const Skeleton = () => (
  <span role="status" aria-label={t.loading} className="block space-y-2 py-1">
    <span className="mx-auto block h-5 w-2/3 rounded-control bg-line motion-safe:animate-pulse" />
    <span className="mx-auto block h-3 w-1/2 rounded-control bg-line motion-safe:animate-pulse" />
  </span>
)

const GitHub = ({ s }: { s: GitHubStats }) => (
  <span className="block space-y-2">
    {s.contributions && (
      <>
        <ContributionGraph days={s.contributions.days} />
        <span className="block">
          {s.contributions.total} <span className={small}>{t.contributions}</span>
        </span>
      </>
    )}
    <span className="flex justify-center gap-4 text-base">
      {([[s.repos, t.repos], [s.stars, t.stars], [s.followers, t.followers]] as const).map(([n, label]) => (
        <span key={label}>
          {n} <span className={small}>{label}</span>
        </span>
      ))}
    </span>
  </span>
)

const LeetCode = ({ s }: { s: LeetCodeStats }) => (
  <span className="block space-y-2">
    <span className="block">
      {s.solved.total} <span className={small}>{t.solved}</span>
    </span>
    <span className="block space-y-1 text-left text-xs">
      {(['easy', 'medium', 'hard'] as const).map((d) => (
        <span key={d} className="grid grid-cols-[4rem_1fr_auto] items-center gap-2">
          <span className={small}>{t.difficulty[d]}</span>
          <span aria-hidden="true" className="h-1.5 overflow-hidden rounded-full bg-line">
            <span className="block h-full rounded-full bg-signal" style={{ width: `${Math.max(2, (s.solved[d] / s.questions[d]) * 100)}%` }} />
          </span>
          <span className="tabular-nums">
            {s.solved[d]}
            <span className={small}> / {s.questions[d]}</span>
          </span>
        </span>
      ))}
    </span>
    {s.contest && (
      <span className="block text-base">
        {s.contest.rating} <span className={small}>{t.rating}</span>
      </span>
    )}
  </span>
)

const Codeforces = ({ s }: { s: CodeforcesStats }) => {
  const ratings = s.history.map((h) => h.rating)
  return (
    <span className="block space-y-2">
      <span className="block">
        {s.rating ?? '—'} <span className={small}>{s.rank}</span>
      </span>
      <Sparkline values={ratings} label={`${t.ratingHistory}: ${ratings[0]} → ${ratings.at(-1)}, ${ratings.length} ${t.contests}`} />
      <span className={`block ${small}`}>
        {s.history.length} {t.contests}
      </span>
    </span>
  )
}

function statsFor(source: Source, loaded: Loaded): ReactNode {
  const s = loaded[source]
  if (!s) return <Skeleton />
  if (!s.ok) return <span className="text-evidence">{t.signalLost}</span>
  if ('repos' in s) return <GitHub s={s} />
  if ('solved' in s) return <LeetCode s={s} />
  return <Codeforces s={s} />
}

// Profiles (2.9, 8.5): one wanted poster per coding profile. After hydration, once the section comes within 600 px of
// the viewport, the live stats load from our own /api/stats/* functions in parallel; each poster's back shows a
// skeleton until its source answers, then the numbers, or "Signal lost" if that source failed (the link stays). The
// prerender shows handles and links with "—" for stats.
export default function RoguesGallery() {
  const s = ui.sections.rogues
  const hydrated = useHydrated()
  const list = useRef<HTMLUListElement>(null)
  const [loaded, setLoaded] = useState<Loaded>({})

  useEffect(() => {
    if (!hydrated || !list.current) return
    let live = true
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        io.disconnect()
        for (const source of new Set(profiles.flatMap((p) => p.stats ?? [])))
          void fetchStats(source).then((r) => live && setLoaded((l) => ({ ...l, [source]: r })))
      },
      { rootMargin: '600px 0px' },
    )
    io.observe(list.current)
    return () => {
      live = false
      io.disconnect()
    }
  }, [hydrated])

  return (
    <SectionShell id="rogues" kicker={s.kicker} title={s.title}>
      <ul ref={list} className="mt-10 grid grid-cols-1 gap-8 min-[480px]:grid-cols-2 lg:grid-cols-4">
        {profiles.map((p) => (
          <li key={p.platform} className="mx-auto w-full max-w-72">
            <WantedPoster profile={p} stats={hydrated && p.stats ? statsFor(p.stats, loaded) : undefined} />
          </li>
        ))}
      </ul>
    </SectionShell>
  )
}
