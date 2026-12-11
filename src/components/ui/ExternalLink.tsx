import type { ReactNode } from 'react'
import { ui } from '../../data/portfolio.ts'
import { isTodo } from '../../lib/todo.ts'

type Props = { href: string; children: ReactNode; className?: string }

// Opens in a new tab with an ↗ cue. A TODO URL renders as disabled text with a "Classified" tag instead of a link.
export default function ExternalLink({ href, children, className = '' }: Props) {
  if (isTodo(href))
    return (
      <span className={`inline-flex items-center gap-2 text-muted ${className}`}>
        <span className="line-through decoration-evidence/70">{children}</span>
        <span aria-hidden="true" className="font-mono text-[0.65rem] font-bold uppercase tracking-[0.2em] text-evidence">
          {ui.placeholder.redacted}
        </span>
        <span className="sr-only">({ui.placeholder.screenReader})</span>
      </span>
    )
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
      {children}
      <span aria-hidden="true"> ↗</span>
      <span className="sr-only"> ({ui.newTab})</span>
    </a>
  )
}
