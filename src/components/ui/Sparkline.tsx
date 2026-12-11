type Props = { values: number[]; label: string }

// A small line chart (8.5), inline SVG: the values left to right, scaled to their own min and max, stretched to the
// container's width (the stroke stays 2 px). `label` is its accessible name (the caller says what it shows and the range).
export default function Sparkline({ values, label }: Props) {
  if (values.length < 2) return null
  const [w, h, pad] = [100, 32, 3]
  const min = Math.min(...values)
  const span = Math.max(1, Math.max(...values) - min)
  const points = values.map((v, i) => [(i / (values.length - 1)) * w, h - pad - ((v - min) / span) * (h - pad * 2)])
  return (
    <svg role="img" aria-label={label} viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" className="h-10 w-full overflow-visible">
      <polyline
        points={points.map((p) => p.join(',')).join(' ')}
        fill="none"
        strokeWidth={2}
        vectorEffect="non-scaling-stroke"
        strokeLinejoin="round"
        className="stroke-signal"
      />
    </svg>
  )
}
