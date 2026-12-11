// Lists every icon slug the content uses and where its logo comes from.
// Exits 1 while any slug falls back to a monogram (step 1.13 done-when).
// Run: node scripts/audit-icons.ts
import * as si from 'simple-icons'
import { resolveIcon, usedIcons } from '../src/lib/icons.ts'

const inPackage = new Set(Object.values(si).flatMap((i) => ('slug' in i ? [i.slug] : [])))
const rows = [...usedIcons()].map(([slug, { name, usedIn }]) => {
  const { source } = resolveIcon(slug)
  // A monogram whose slug Simple Icons does have just needs its import added to icons.ts.
  const note = source === 'monogram' && inPackage.has(slug) ? 'in simple-icons: add import' : ''
  return { slug, source, name, usedIn: [...usedIn].join(', '), note }
})
rows.sort((a, b) => a.source.localeCompare(b.source) || a.slug.localeCompare(b.slug))

console.table(rows)
const counts: Record<string, number> = {}
for (const r of rows) counts[r.source] = (counts[r.source] ?? 0) + 1
console.log(Object.entries(counts).map(([k, n]) => `${k}: ${n}`).join(' · '))
process.exitCode = counts.monogram ? 1 : 0
