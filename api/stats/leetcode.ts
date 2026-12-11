import type { LeetCodeStats } from '../../src/lib/stats.ts'
import { handle, respond } from '../_respond.ts'

// GET /api/stats/leetcode (8.4, D3): solved counts by difficulty (out of how many exist) and contest rating for the
// profile in the content file, cached at the CDN for an hour. LeetCode has no public API; this is the GraphQL
// endpoint its own site uses, so the answer is read defensively: a missing user, a renamed field or a non-number
// anywhere answers 200 `{ ok: false }` rather than a half-filled card.

const user = handle('LeetCode')
const query = `query($username: String!) {
  matchedUser(username: $username) { submitStatsGlobal { acSubmissionNum { difficulty count } } }
  userContestRanking(username: $username) { rating attendedContestsCount topPercentage }
  allQuestionsCount { difficulty count }
}`

type Count = { difficulty: string; count: number }
type Answer = {
  data: {
    matchedUser: { submitStatsGlobal: { acSubmissionNum: Count[] } } | null
    userContestRanking: { rating: number; attendedContestsCount: number; topPercentage: number | null } | null
    allQuestionsCount: Count[]
  }
}

const pick = (counts: Count[], difficulty: string) => {
  const n = counts.find((c) => c.difficulty === difficulty)?.count
  if (!Number.isFinite(n)) throw new Error(`no ${difficulty} count`)
  return n!
}
const byDifficulty = (counts: Count[]) => ({ easy: pick(counts, 'Easy'), medium: pick(counts, 'Medium'), hard: pick(counts, 'Hard') })

export async function GET(): Promise<Response> {
  try {
    const res = await fetch('https://leetcode.com/graphql', {
      method: 'POST',
      headers: { 'content-type': 'application/json', referer: 'https://leetcode.com', 'user-agent': 'portfolio-stats' },
      body: JSON.stringify({ query, variables: { username: user } }),
    })
    if (!res.ok) throw new Error(`leetcode ${res.status}`)
    const { data } = (await res.json()) as Answer
    const contest = data.userContestRanking
    const stats: LeetCodeStats = {
      ok: true,
      solved: { ...byDifficulty(data.matchedUser!.submitStatsGlobal.acSubmissionNum), total: 0 },
      questions: byDifficulty(data.allQuestionsCount),
      // only once a contest is rated; LeetCode leaves the ranking null before then
      contest:
        contest && contest.attendedContestsCount > 0 && Number.isFinite(contest.rating)
          ? { rating: Math.round(contest.rating), attended: contest.attendedContestsCount, topPercent: contest.topPercentage }
          : null,
    }
    stats.solved.total = stats.solved.easy + stats.solved.medium + stats.solved.hard
    return respond(stats)
  } catch {
    return respond({ ok: false })
  }
}
