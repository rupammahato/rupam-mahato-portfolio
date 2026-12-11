import { resolveIcon } from '../../lib/icons.ts'

type Props = {
  slug: string
  /** Accessible name. Defaults to the logo's title, then the slug. */
  name?: string
  /** Pixel size of the square icon. */
  size?: number
}

// "OpenAI API" → "OA", "SQL" → "SQ".
const initials = (label: string) => {
  const words = label.split(/[\s./-]+/).filter(Boolean)
  return (words.length > 1 ? words[0][0] + words[1][0] : label.slice(0, 2)).toUpperCase()
}

export default function TechIcon({ slug, name, size = 24 }: Props) {
  const icon = resolveIcon(slug)
  const label = name ?? ('title' in icon ? icon.title : slug)

  if (icon.source === 'devicon')
    return <img src={icon.src} alt={label} width={size} height={size} className="shrink-0" />

  if (icon.source === 'monogram')
    return (
      <span
        role="img"
        aria-label={label}
        className="inline-grid shrink-0 place-items-center rounded-control border border-control font-mono font-semibold text-muted"
        style={{ width: size, height: size, fontSize: size * 0.38 }}
      >
        <span aria-hidden="true">{initials(label)}</span>
      </span>
    )

  return (
    <svg role="img" aria-label={label} viewBox="0 0 24 24" width={size} height={size} fill={icon.color} className="shrink-0">
      <path d={icon.path} />
    </svg>
  )
}
