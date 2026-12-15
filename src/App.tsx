import CaseFiles from './components/sections/CaseFiles.tsx'
import Footer from './components/sections/Footer.tsx'
import Hero from './components/sections/Hero.tsx'
import Projects from './components/sections/Projects.tsx'
import RoguesGallery from './components/sections/RoguesGallery.tsx'
import Skills from './components/sections/Skills.tsx'
import TrophyRoom from './components/sections/TrophyRoom.tsx'
import WayneFile from './components/sections/WayneFile.tsx'
import KonamiEgg from './components/ui/KonamiEgg.tsx'
import Loader from './components/ui/Loader.tsx'
import SiteNav from './components/ui/SiteNav.tsx'
import SmoothScroll from './components/ui/SmoothScroll.tsx'
import { ui } from './data/portfolio.ts'

// Page order follows PLAN.md §3 (and the key order of ui.sections).
export default function App() {
  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-(--z-loader) focus:rounded-control focus:bg-signal focus:px-4 focus:py-3 focus:font-semibold focus:text-night focus:no-underline"
      >
        {ui.skipLink}
      </a>
      <Loader />
      <SmoothScroll />
      <SiteNav />
      <main id="main" tabIndex={-1} className="outline-none">
        <Hero />
        <WayneFile />
        <CaseFiles />
        <Projects />
        <Skills />
        <TrophyRoom />
        <RoguesGallery />
      </main>
      <Footer />
      <KonamiEgg />
    </>
  )
}
