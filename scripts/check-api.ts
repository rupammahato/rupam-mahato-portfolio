// Self-check for the stats functions (8.2–8.4): runs each handler against a mocked fetch, no network.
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
const call = async (name = 'github') => {
  const { GET } = await import(`../api/stats/${name}.ts?${Math.random()}`)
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

// ---------- Codeforces ----------
const cf: Route = (url) =>
  url.includes('user.info')
    ? { status: 'OK', result: [{ rating: 1451, maxRating: 1460, rank: 'specialist', maxRank: 'specialist' }] }
    : { status: 'OK', result: [
        { contestName: 'Round A', ratingUpdateTimeSeconds: 1788885300, oldRating: 0, newRating: 498 },
        { contestName: 'Round B', ratingUpdateTimeSeconds: 1791655500, oldRating: 498, newRating: 1451 },
      ] }
mock(cf)
r = await call('codeforces')
assert.deepEqual(r.body, {
  ok: true, rating: 1451, maxRating: 1460, rank: 'specialist', maxRank: 'specialist',
  history: [
    { contest: 'Round A', date: '2026-09-08', rating: 498, change: 498 },
    { contest: 'Round B', date: '2026-10-10', rating: 1451, change: 953 },
  ],
})
assert.equal(r.cache, 's-maxage=3600, stale-while-revalidate=86400')

// never rated: nulls and "unrated", empty history
mock((url) => (url.includes('user.info') ? { status: 'OK', result: [{}] } : { status: 'OK', result: [] }))
r = await call('codeforces')
assert.deepEqual(r.body, { ok: true, rating: null, maxRating: null, rank: 'unrated', maxRank: 'unrated', history: [] })

// API says FAILED, HTML error page, network error, bad numbers: 200 { ok: false }
const cfFailures: Route[] = [
  () => ({ status: 'FAILED', comment: 'handles: User not found' }),
  () => 503,
  () => new Error('offline'),
  (url) => (url.includes('user.info') ? cf(url) : { status: 'OK', result: [{ contestName: 'X', ratingUpdateTimeSeconds: 1, oldRating: 'a', newRating: 'b' }] }),
]
for (const route of cfFailures) {
  mock(route)
  r = await call('codeforces')
  assert.deepEqual([r.status, r.body, r.cache], [200, { ok: false }, 's-maxage=60'])
}

// ---------- LeetCode ----------
const counts = (all: number, easy: number, medium: number, hard: number) =>
  [['All', all], ['Easy', easy], ['Medium', medium], ['Hard', hard]].map(([difficulty, count]) => ({ difficulty, count }))
const lc = (contest: unknown) => () => ({
  data: {
    matchedUser: { submitStatsGlobal: { acSubmissionNum: counts(51, 25, 21, 5) } },
    userContestRanking: contest,
    allQuestionsCount: counts(4138, 979, 2160, 999),
  },
})
let sent = ''
mock((url, init) => {
  assert.equal(url, 'https://leetcode.com/graphql')
  sent = String(init?.body)
  return lc(null)()
})
r = await call('leetcode')
assert.ok(sent.includes('"username":"DarkKnight_05"')) // the handle from the content file
assert.deepEqual(r.body, {
  ok: true,
  solved: { easy: 25, medium: 21, hard: 5, total: 51 },
  questions: { easy: 979, medium: 2160, hard: 999 },
  contest: null,
})
assert.equal(r.cache, 's-maxage=3600, stale-while-revalidate=86400')

// rated contests: rating rounded
mock(lc({ rating: 1612.47, attendedContestsCount: 3, topPercentage: 22.1 }))
r = await call('leetcode')
assert.deepEqual((r.body as { contest: unknown }).contest, { rating: 1612, attended: 3, topPercent: 22.1 })

// unknown user, renamed field, missing difficulty, error status, GraphQL errors, offline: 200 { ok: false }
const lcFailures: Route[] = [
  () => ({ data: { matchedUser: null, userContestRanking: null, allQuestionsCount: counts(1, 1, 1, 1) } }),
  () => ({ data: { matchedUser: { submitStats: {} }, userContestRanking: null, allQuestionsCount: counts(1, 1, 1, 1) } }),
  () => ({ data: { matchedUser: { submitStatsGlobal: { acSubmissionNum: counts(1, 1, 1, 1).slice(0, 3) } }, userContestRanking: null, allQuestionsCount: counts(1, 1, 1, 1) } }),
  () => 429,
  () => ({ errors: [{ message: 'nope' }] }),
  () => new Error('offline'),
]
for (const route of lcFailures) {
  mock(route)
  r = await call('leetcode')
  assert.deepEqual([r.status, r.body, r.cache], [200, { ok: false }, 's-maxage=60'])
}

console.log('api checks passed')
