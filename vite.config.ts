import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { existsSync, readdirSync } from 'node:fs'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { pathToFileURL } from 'node:url'
import { defineConfig, loadEnv, type Plugin } from 'vite'
import { education, profile, profiles, ui } from './src/data/portfolio.ts'

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

// Fills %SITE_*% placeholders in index.html from the content file, so page metadata never lives in markup, and
// writes robots.txt and sitemap.xml from the same canonical URL (11.8).
const personJsonLd = () =>
  JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: profile.name,
    alternateName: profile.alias,
    url: ui.meta.url,
    image: `${ui.meta.url}og.jpg`,
    jobTitle: profile.roles[0],
    description: profile.oneLiner,
    email: `mailto:${profile.email}`,
    alumniOf: { '@type': 'CollegeOrUniversity', name: education[0].institute },
    sameAs: profiles.map((p) => p.url),
  }).replace(/</g, '\\u003c') // can't close the <script> early
const siteMeta = (): Plugin => ({
  name: 'site-meta',
  transformIndexHtml: {
    order: 'pre',
    handler: (html) =>
      html
        .replaceAll('%SITE_TITLE%', escapeHtml(ui.meta.title))
        .replaceAll('%SITE_DESCRIPTION%', escapeHtml(profile.oneLiner))
        .replaceAll('%SITE_URL%', ui.meta.url)
        .replaceAll('%SITE_OG_ALT%', escapeHtml(ui.meta.ogImageAlt))
        .replace('%SITE_JSONLD%', personJsonLd()),
  },
  generateBundle() {
    this.emitFile({ type: 'asset', fileName: 'robots.txt', source: `User-agent: *\nAllow: /\n\nSitemap: ${ui.meta.url}sitemap.xml\n` })
    this.emitFile({
      type: 'asset',
      fileName: 'sitemap.xml',
      source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${ui.meta.url}</loc></url>\n</urlset>\n`,
    })
  },
})

// Serves the Vercel functions in api/ under `vite` and `vite preview` (8.2), so no Vercel CLI or login is needed
// locally: /api/stats/github → the GET export of api/stats/github.ts, loaded by Node's own TypeScript support (a
// fresh copy per request in dev, so edits apply). Server-only env vars come from .env.local, as on Vercel.
const apiFunctions = (): Plugin => {
  const handle = async (req: IncomingMessage, res: ServerResponse, next: () => void) => {
    const path = req.url?.split('?')[0] ?? ''
    const file = `${process.cwd()}/api${path.slice(4)}.ts`
    if (!path.startsWith('/api/') || path.includes('..') || !existsSync(file)) return next()
    const { GET } = (await import(`${pathToFileURL(file).href}?t=${Date.now()}`)) as { GET?: (r: Request) => Promise<Response> }
    if (!GET) return next()
    const response = await GET(new Request(`http://localhost${req.url}`))
    res.statusCode = response.status
    response.headers.forEach((value, key) => res.setHeader(key, value))
    res.end(Buffer.from(await response.arrayBuffer()))
  }
  return {
    name: 'api-functions',
    config(_, { mode }) {
      for (const [key, value] of Object.entries(loadEnv(mode, process.cwd(), ''))) process.env[key] ??= value
    },
    configureServer: (server) => void server.middlewares.use((req, res, next) => void handle(req, res, next)),
    configurePreviewServer: (server) => void server.middlewares.use((req, res, next) => void handle(req, res, next)),
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), siteMeta(), apiFunctions()],
  // Project screenshots that exist in public/screens/ ("/screens/x.webp"); a project whose file is missing shows its
  // placeholder screen. Restart the dev server after adding a screenshot.
  define: {
    __SCREENS__: JSON.stringify(readdirSync('public/screens').filter((f) => !f.startsWith('.')).map((f) => `/screens/${f}`)),
  },
  // Bundle audit (11.1): @react-three/postprocessing's index imports n8ao (an SSAO pass we never use) at the top, and
  // n8ao doesn't declare itself side-effect free, so all of it shipped in the hero chunk (21 kB gzip). It has none.
  build: {
    rolldownOptions: {
      treeshake: { moduleSideEffects: [{ test: /[\\/]node_modules[\\/]n8ao[\\/]/, sideEffects: false }] },
    },
  },
})
