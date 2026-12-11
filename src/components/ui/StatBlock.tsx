type Props = { value: string; label: string }

// One key number with its label. Render inside a <dl> (the label is the term, the number its description).
export default function StatBlock({ value, label }: Props) {
  return (
    <div className="flex flex-col-reverse justify-end gap-1">
      <dt className="text-xs text-muted">{label}</dt>
      <dd className="font-mono text-xl font-semibold text-signal">{value}</dd>
    </div>
  )
}
