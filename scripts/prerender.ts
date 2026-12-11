// Bakes the rendered page into dist/index.html (step 2.11), so content exists before and without JavaScript.
// Runs after `vite build` and `vite build --ssr src/entry-server.tsx --outDir dist-ssr` (see the build script).
import { readFileSync, writeFileSync } from 'node:fs'

const htmlFile = new URL('../dist/index.html', import.meta.url)
const entry: string = new URL('../dist-ssr/entry-server.js', import.meta.url).href
const { render } = (await import(entry)) as { render: () => string }

const html = readFileSync(htmlFile, 'utf8')
const root = '<div id="root"></div>'
if (!html.includes(root)) throw new Error(`prerender: ${root} not found in dist/index.html`)
const body = render()
writeFileSync(htmlFile, html.replace(root, `<div id="root">${body}</div>`))
console.log(`prerender: dist/index.html +${(body.length / 1024).toFixed(1)} kB of HTML`)
