import type { ReactNode } from 'react'

type Props = { id: string; kicker: string; title: string; children?: ReactNode }

// Every content section below the hero: landmark, kicker + h2 title, centred content column.
export default function SectionShell({ id, kicker, title, children }: Props) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-[calc(4rem+env(safe-area-inset-top))] py-section">
      <div className="mx-auto max-w-content px-safe">
        <p className="text-kicker font-mono uppercase text-signal">{kicker}</p>
        <h2 id={`${id}-title`} className="mt-2 text-title">
          {title}
        </h2>
        {children}
      </div>
    </section>
  )
}
