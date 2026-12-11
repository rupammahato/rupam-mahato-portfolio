type Props = { days: { date: string; count: number }[]; weeks?: number }

// A GitHub-style contribution grid (8.5), inline SVG: the last `weeks` weeks, one column per week (Sunday on top),
// four shades of signal yellow by share of the busiest day, empty days in the line colour. Decorative: the poster
// states the total as text, so the grid is aria-hidden.
export default function ContributionGraph({ days, weeks = 26 }: Props) {
  if (!days.length) return null
  const last = new Date(days[days.length - 1].date).getUTCDay()
  const recent = days.slice(-((weeks - 1) * 7 + last + 1)) // starts on a Sunday
  const max = Math.max(1, ...recent.map((d) => d.count))
  const level = (n: number) => (n === 0 ? 0 : Math.ceil((n / max) * 4))
  const shade = ['fill-line', 'fill-signal/30', 'fill-signal/55', 'fill-signal/80', 'fill-signal']
  return (
    <svg aria-hidden="true" viewBox={`0 0 ${weeks * 9 - 2} ${7 * 9 - 2}`} className="w-full">
      {recent.map((d, i) => (
        <rect key={d.date} x={Math.floor(i / 7) * 9} y={(i % 7) * 9} width={7} height={7} rx={1.5} className={shade[level(d.count)]} />
      ))}
    </svg>
  )
}
