// Live profile stats (8.2–8.5): the JSON our own functions in api/stats/ return, and a typed client fetcher.
// Every endpoint answers 200 with `{ ok: false }` when its upstream fails, so callers only branch on `ok`.

export type Failed = { ok: false }

export type GitHubStats = {
  ok: true
  repos: number // public, non-fork repos owned by the user
  stars: number // stars across those repos
  followers: number
  // daily contribution counts for the last year, oldest first; only when the server has a GITHUB_TOKEN (D4)
  contributions?: { total: number; days: { date: string; count: number }[] }
}

export type CodeforcesStats = {
  ok: true
  rating: number | null // null until the first rated contest
  maxRating: number | null
  rank: string // e.g. "specialist", or "unrated"
  maxRank: string
  // one point per rated contest, oldest first: Two-Face's swings (8.5)
  history: { contest: string; date: string; rating: number; change: number }[]
}

export type LeetCodeStats = {
  ok: true
  solved: { easy: number; medium: number; hard: number; total: number }
  questions: { easy: number; medium: number; hard: number } // how many exist, for "25 / 979"
  contest: { rating: number; attended: number; topPercent: number | null } | null // null until a rated contest
}

type Stats = { github: GitHubStats; codeforces: CodeforcesStats; leetcode: LeetCodeStats }

export async function fetchStats<K extends keyof Stats>(name: K): Promise<Stats[K] | Failed> {
  try {
    const res = await fetch(`/api/stats/${name}`)
    return res.ok ? ((await res.json()) as Stats[K] | Failed) : { ok: false }
  } catch {
    return { ok: false } // offline, blocked, or not JSON
  }
}
