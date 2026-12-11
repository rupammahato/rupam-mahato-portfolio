import type { ReactNode } from 'react'
import { ui } from '../../data/portfolio.ts'
import { isTodo } from '../../lib/todo.ts'

type Props = {
  value: string
  /** `inline` sits in a line of text; `block` fills its own line. */
  kind?: 'inline' | 'block'
  /** What to render when the value is real (defaults to the value itself). */
  children?: ReactNode
}

// A TODO value becomes a redacted "CLASSIFIED" bar; screen readers hear "not yet available" instead.
export default function Placeholder({ value, kind = 'inline', children }: Props) {
  if (!isTodo(value)) return <>{children ?? value}</>
  return (
    <span
      className={`${kind === 'block' ? 'flex w-full' : 'inline-flex'} items-center rounded-[2px] bg-text/90 px-2 align-middle`}
    >
      <span aria-hidden="true" className="font-mono text-[0.7em] font-bold uppercase tracking-[0.2em] text-night">
        {ui.placeholder.redacted}
      </span>
      <span className="sr-only">{ui.placeholder.screenReader}</span>
    </span>
  )
}
