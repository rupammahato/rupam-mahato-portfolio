// Self-check for the stats functions (8.2–): runs each handler against a mocked fetch, no network.
// Usage: node scripts/check-api.ts
import assert from 'node:assert/strict'

type Route = (url: string, init?: RequestInit) => unknown // a JSON body, or a number for an error status
const mock = (route: Route) => {
  globalThis.fetch = (async (input: string | URL | Request, init?: RequestInit) => {
    const body = route(String(input), init)
    if (body instanceof Error) throw body
    return typeof body === 'number' ? new Response('nope', { status: body }) : Response.json(body)
  }) as typeof fetch
}
const call = async () => {
  const { GET } = await import(`../api/stats/github.ts?${Math.random()}`)
  const res: Response = await GET()
  return { status: res.status, cache: res.headers.get('cache-control'), body: await res.json() }
}

const rest: Route = (url) =>
  url.endsWith('/repos?type=owner&per_page=100')
    ? [{ fork: false, stargazers_count: 3 }, { fork: true, stargazers_count: 50 }, { fork: false, stargazers_count: 4 }]
    : { followers: 12 }
const graphql = {
  data: {
    user: {
      followers: { totalCount: 12 },
      repositories: { totalCount: 2, nodes: [{ stargazerCount: 3 }, { stargazerCount: 4 }] },
      contributionsCollection: {
        contributionCalendar: {
          totalContributions: 5,
          weeks: [{ contributionDays: [{ date: '2026-01-01', contributionCount: 2 }, { date: '2026-01-02', contributionCount: 3 }] }],
        },
      },
    },
  },
}

// no token: REST, forks excluded from repos and stars
delete process.env.GITHUB_TOKEN
mock(rest)
let r = await call()
assert.deepEqual(r.body, { ok: true, repos: 2, stars: 7, followers: 12 })
assert.equal(r.cache, 's-maxage=3600, stale-while-revalidate=86400')

// upstream rate limit, network error, wrong shape: 200 { ok: false }, cached briefly
for (const route of [() => 403, () => new Error('offline'), () => ({ followers: 'many' })] as Route[]) {
  mock(route)
  r = await call()
  assert.deepEqual([r.status, r.body, r.cache], [200, { ok: false }, 's-maxage=60'])
}

// token: one GraphQL call with the token, contribution days flattened oldest first
process.env.GITHUB_TOKEN = 'test-token'
let auth = ''
mock((url, init) => {
  assert.ok(url.endsWith('/graphql'))
  auth = new Headers(init?.headers).get('authorization') ?? ''
  return graphql
})
r = await call()
assert.equal(auth, 'Bearer test-token')
assert.deepEqual(r.body, {
  ok: true, repos: 2, stars: 7, followers: 12,
  contributions: { total: 5, days: [{ date: '2026-01-01', count: 2 }, { date: '2026-01-02', count: 3 }] },
})

// token rejected: falls back to REST
mock((url) => (url.endsWith('/graphql') ? 401 : rest(url)))
r = await call()
assert.deepEqual(r.body, { ok: true, repos: 2, stars: 7, followers: 12 })

console.log('api checks passed')
