import { profiles } from '../../src/data/portfolio.ts'
import type { Failed, GitHubStats } from '../../src/lib/stats.ts'

// GET /api/stats/github (8.2, D3, D4): the GitHub numbers for the profile in the content file, fetched server-side
// and cached at the CDN for an hour. With GITHUB_TOKEN (a read-only token, server-only: never VITE_-prefixed) one
// GraphQL call also returns the contribution calendar; without it, the public REST API gives repos, stars and
// followers. Any upstream failure or surprise answers 200 `{ ok: false }`, so the page never breaks.

const user = profiles.find((p) => p.platform === 'GitHub')!.handle
const headers = { accept: 'application/vnd.github+json', 'user-agent': 'portfolio-stats' }

const json = (body: GitHubStats | Failed) =>
  Response.json(body, {
    headers: {
      // failures are cached briefly, so one bad minute upstream doesn't stick for an hour
      'cache-control': body.ok ? 's-maxage=3600, stale-while-revalidate=86400' : 's-maxage=60',
    },
  })

type GraphQLUser = {
  followers: { totalCount: number }
  repositories: { totalCount: number; nodes: { stargazerCount: number }[] }
  contributionsCollection: {
    contributionCalendar: { totalContributions: number; weeks: { contributionDays: { date: string; contributionCount: number }[] }[] }
  }
}

async function viaGraphQL(token: string): Promise<GitHubStats> {
  const query = `query($login: String!) { user(login: $login) {
    followers { totalCount }
    repositories(ownerAffiliations: OWNER, isFork: false, privacy: PUBLIC, first: 100) { totalCount nodes { stargazerCount } }
    contributionsCollection { contributionCalendar { totalContributions weeks { contributionDays { date contributionCount } } } }
  } }`
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { ...headers, authorization: `Bearer ${token}` },
    body: JSON.stringify({ query, variables: { login: user } }),
  })
  if (!res.ok) throw new Error(`graphql ${res.status}`)
  // a cast, not a check: valid() checks the numbers, and a wrong shape throws into { ok: false }
  const u = ((await res.json()) as { data: { user: GraphQLUser } }).data.user
  const calendar = u.contributionsCollection.contributionCalendar
  return {
    ok: true,
    repos: u.repositories.totalCount,
    stars: u.repositories.nodes.reduce((sum, r) => sum + r.stargazerCount, 0),
    followers: u.followers.totalCount,
    contributions: {
      total: calendar.totalContributions,
      days: calendar.weeks.flatMap((w) => w.contributionDays.map((d) => ({ date: d.date, count: d.contributionCount }))),
    },
  }
}

// ponytail: first 100 repos only (REST page and GraphQL page); paginate if the profile ever passes 100
async function viaREST(): Promise<GitHubStats> {
  const [profile, repos] = await Promise.all(
    [`users/${user}`, `users/${user}/repos?type=owner&per_page=100`].map(async (path) => {
      const res = await fetch(`https://api.github.com/${path}`, { headers })
      if (!res.ok) throw new Error(`rest ${res.status}`)
      return res.json()
    }),
  )
  const own = (repos as { fork: boolean; stargazers_count: number }[]).filter((r) => !r.fork)
  return {
    ok: true,
    repos: own.length,
    stars: own.reduce((sum, r) => sum + r.stargazers_count, 0),
    followers: (profile as { followers: number }).followers,
  }
}

const valid = (s: GitHubStats) =>
  [s.repos, s.stars, s.followers].every(Number.isFinite) &&
  (!s.contributions || (Number.isFinite(s.contributions.total) && s.contributions.days.length > 0))

export async function GET(): Promise<Response> {
  try {
    const token = process.env.GITHUB_TOKEN
    const stats = token ? await viaGraphQL(token).catch(viaREST) : await viaREST() // a bad token still gets the basics
    return json(valid(stats) ? stats : { ok: false })
  } catch {
    return json({ ok: false })
  }
}
