// Slug → logo. Order: Simple Icons → local Devicon SVG → original glyph → monogram.
// Only the icons imported below ship in the bundle. To add a brand, import its `si*` export
// and add it to the list; `node scripts/audit-icons.ts` says which slugs still need one.
import {
  siCodeforces, siCplusplus, siD3, siDjango, siDocker, siExpress, siFastapi, siFigma, siFlask,
  siGit, siGithub, siGithubactions, siGoogleads, siGoogleanalytics, siGooglecloud, siGooglesheets,
  siJavascript, siJsonwebtokens, siLangchain, siLanggraph, siLeetcode, siMeta, siMongodb, siNeo4j,
  siNextdotjs, siNginx, siNodedotjs, siNotion, siNumpy, siOpenapiinitiative, siPandas, siPosthog,
  siPostgresql, siPostman, siPython, siRazorpay, siReact, siRedux, siTailwindcss, siTelegram,
  siTypescript,
} from 'simple-icons'
import { contrast } from './color.ts'
import { glyphs } from './glyphs.ts'
import { experience, profiles, projects, skills } from '../data/portfolio.ts'

const simple = Object.fromEntries(
  [
    siCodeforces, siCplusplus, siD3, siDjango, siDocker, siExpress, siFastapi, siFigma, siFlask,
    siGit, siGithub, siGithubactions, siGoogleads, siGoogleanalytics, siGooglecloud, siGooglesheets,
    siJavascript, siJsonwebtokens, siLangchain, siLanggraph, siLeetcode, siMeta, siMongodb, siNeo4j,
    siNextdotjs, siNginx, siNodedotjs, siNotion, siNumpy, siOpenapiinitiative, siPandas, siPosthog,
    siPostgresql, siPostman, siPython, siRazorpay, siReact, siRedux, siTailwindcss, siTelegram,
    siTypescript,
  ].map((i) => [i.slug, i]),
)

// slug → display title, for files in public/icons/devicon/<slug>.svg (step 1.2).
const devicon: Record<string, string> = {
  amazonwebservices: 'AWS',
  linkedin: 'LinkedIn',
  oauth: 'OAuth',
}

// Brand colours darker than this on the lightest card background (`raised`) would vanish,
// so those logos use currentColor (the surrounding text colour) instead. 3:1 = WCAG non-text.
const RAISED = '#1A1F28'
const readable = (hex: string) => (contrast(hex, RAISED) >= 3 ? `#${hex}` : 'currentColor')

export type ResolvedIcon =
  | { source: 'simple' | 'glyph'; title: string; path: string; color: string }
  | { source: 'devicon'; title: string; src: string }
  | { source: 'monogram' }

export function resolveIcon(slug: string): ResolvedIcon {
  if (simple[slug]) {
    const { title, path, hex } = simple[slug]
    return { source: 'simple', title, path, color: readable(hex) }
  }
  if (devicon[slug]) return { source: 'devicon', title: devicon[slug], src: `/icons/devicon/${slug}.svg` }
  if (glyphs[slug]) {
    const { title, path, hex } = glyphs[slug]
    return { source: 'glyph', title, path, color: readable(hex) }
  }
  return { source: 'monogram' }
}

// Every icon slug the content uses, with a display name and where it appears.
export function usedIcons() {
  const used = new Map<string, { name: string; usedIn: Set<string> }>()
  const add = (slug: string, where: string, name?: string) => {
    const entry = used.get(slug) ?? { name: '', usedIn: new Set<string>() }
    entry.name ||= name ?? ''
    entry.usedIn.add(where)
    used.set(slug, entry)
  }
  for (const list of Object.values(skills)) for (const s of list) add(s.slug, 'skills', s.name)
  for (const p of profiles) add(p.slug, 'profiles', p.platform)
  for (const e of experience) for (const slug of e.stack) add(slug, 'experience')
  for (const p of projects) for (const slug of p.stack) add(slug, 'projects')
  for (const [slug, entry] of used) {
    const icon = resolveIcon(slug)
    entry.name ||= 'title' in icon ? icon.title : slug
  }
  return used
}
