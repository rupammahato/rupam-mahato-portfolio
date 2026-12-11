import { skills } from '../../data/portfolio.ts'
import TechIcon from './TechIcon.tsx'

// slug → display name from the skills data (first entry wins, so "postgresql" reads PostgreSQL, not pgvector).
const names = new Map(
  Object.values(skills)
    .flat()
    .reverse()
    .map((s) => [s.slug, s.name]),
)

type Props = { slugs: string[]; label: string; size?: number }

// A row of tech logos. Each logo carries its name for screen readers and as a hover title.
export default function TechList({ slugs, label, size = 24 }: Props) {
  return (
    <ul aria-label={label} className="flex flex-wrap items-center gap-3">
      {slugs.map((slug) => {
        const name = names.get(slug)
        return (
          <li key={slug} title={name} className="flex">
            <TechIcon slug={slug} name={name} size={size} />
          </li>
        )
      })}
    </ul>
  )
}
