import { profiles } from '../src/data/portfolio.ts'
import type { Failed } from '../src/lib/stats.ts'

// Shared by the stats functions (8.2–8.4). Underscore-prefixed, so Vercel doesn't deploy it as a function.

// The handle for a platform, from the content file: never hardcoded, and never taken from the request (that would
// make the endpoint an open proxy for anyone's stats).
export const handle = (platform: string) => profiles.find((p) => p.platform === platform)!.handle

// JSON with the CDN cache policy: an hour for data (D3); failures only a minute, so one bad minute upstream doesn't
// stick for an hour. Failures are still status 200, so the page never breaks.
export const respond = (body: { ok: true } | Failed) =>
  Response.json(body, {
    headers: { 'cache-control': body.ok ? 's-maxage=3600, stale-while-revalidate=86400' : 's-maxage=60' },
  })
