import Hero from './components/sections/Hero.tsx'
import CaseFiles from './components/sections/CaseFiles.tsx'
import Projects from './components/sections/Projects.tsx'
import RoguesGallery from './components/sections/RoguesGallery.tsx'
import Skills from './components/sections/Skills.tsx'
import TrophyRoom from './components/sections/TrophyRoom.tsx'
import WayneFile from './components/sections/WayneFile.tsx'
import SectionShell from './components/sections/SectionShell.tsx'
import { ui } from './data/portfolio.ts'

// Page order follows PLAN.md §3 via the key order of ui.sections.
const { hero: _hero, about: _about, experience: _experience, projects: _projects, skills: _skills, trophies: _trophies, rogues: _rogues, ...sections } = ui.sections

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
        <Hero />
        <WayneFile />
        <CaseFiles />
        <Projects />
        <Skills />
        <TrophyRoom />
        <RoguesGallery />
        {Object.entries(sections).map(([id, s]) => (
          <SectionShell key={id} id={id} kicker={s.kicker} title={s.title} />
        ))}
      </main>
    </>
  )
}
