import SectionShell from './components/sections/SectionShell.tsx'
import { profile, ui } from './data/portfolio.ts'

// Page order follows PLAN.md §3 via the key order of ui.sections.
const { hero, ...sections } = ui.sections

export default function App() {
  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-(--z-overlay) focus:rounded-control focus:bg-signal focus:px-4 focus:py-3 focus:font-semibold focus:text-night focus:no-underline"
      >
        {ui.skipLink}
      </a>
      <main id="main" tabIndex={-1} className="outline-none">
        <section id="hero" aria-label={hero.title} className="flex min-h-svh items-center">
          <div className="mx-auto w-full max-w-content px-safe">
            <h1 className="text-display">{profile.name}</h1>
          </div>
        </section>
        {Object.entries(sections).map(([id, s]) => (
          <SectionShell key={id} id={id} kicker={s.kicker} title={s.title} />
        ))}
      </main>
    </>
  )
}
