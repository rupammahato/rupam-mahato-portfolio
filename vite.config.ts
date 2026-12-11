import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { readdirSync } from 'node:fs'
import { defineConfig, type Plugin } from 'vite'
import { profile, ui } from './src/data/portfolio.ts'

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

// Fills %SITE_*% placeholders in index.html from the content file, so page metadata never lives in markup.
const siteMeta = (): Plugin => ({
  name: 'site-meta',
  transformIndexHtml: {
    order: 'pre',
    handler: (html) =>
      html
        .replaceAll('%SITE_TITLE%', escapeHtml(ui.meta.title))
        .replaceAll('%SITE_DESCRIPTION%', escapeHtml(profile.oneLiner)),
  },
})

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), siteMeta()],
  // Project screenshots that exist in public/screens/ ("/screens/x.webp"); a project whose file is missing shows its
  // placeholder screen. Restart the dev server after adding a screenshot.
  define: {
    __SCREENS__: JSON.stringify(readdirSync('public/screens').filter((f) => !f.startsWith('.')).map((f) => `/screens/${f}`)),
  },
})
