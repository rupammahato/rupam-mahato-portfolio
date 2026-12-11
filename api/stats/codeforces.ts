import type { CodeforcesStats } from '../../src/lib/stats.ts'
import { handle, respond } from '../_respond.ts'

// GET /api/stats/codeforces (8.3, D3): rating, max rating, rank and rating history for the profile in the content
// file, from the official API (user.info + user.rating, no key needed), cached at the CDN for an hour. Codeforces
// wraps every answer in { status: "OK", result }; anything else, or any surprise, answers 200 `{ ok: false }`.

const user = handle('Codeforces')

async function api<T>(method: string, query: string): Promise<T> {
  const res = await fetch(`https://codeforces.com/api/${method}?${query}`, { headers: { 'user-agent': 'portfolio-stats' } })
  const body = (await res.json()) as { status: string; result: T }
  if (body.status !== 'OK') throw new Error(`${method} ${body.status}`)
  return body.result
}

type Info = { rating?: number; maxRating?: number; rank?: string; maxRank?: string }
type Change = { contestName: string; ratingUpdateTimeSeconds: number; oldRating: number; newRating: number }

export async function GET(): Promise<Response> {
  try {
    const key = encodeURIComponent(user)
    const [[info], changes] = await Promise.all([api<Info[]>('user.info', `handles=${key}`), api<Change[]>('user.rating', `handle=${key}`)])
    const stats: CodeforcesStats = {
      ok: true,
      rating: info.rating ?? null,
      maxRating: info.maxRating ?? null,
      rank: info.rank ?? 'unrated',
      maxRank: info.maxRank ?? 'unrated',
      history: changes.map((c) => ({
        contest: c.contestName,
        date: new Date(c.ratingUpdateTimeSeconds * 1000).toISOString().slice(0, 10),
        rating: c.newRating,
        change: c.newRating - c.oldRating,
      })),
    }
    const numbers = [stats.rating ?? 0, stats.maxRating ?? 0, ...stats.history.flatMap((h) => [h.rating, h.change])]
    return respond(numbers.every(Number.isFinite) && typeof stats.rank === 'string' ? stats : { ok: false })
  } catch {
    return respond({ ok: false })
  }
}
