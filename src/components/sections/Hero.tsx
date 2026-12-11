import { profile, ui } from '../../data/portfolio.ts'
import { emblem } from '../../lib/emblem.ts'
import LazyCanvas from '../canvas/shared/LazyCanvas.tsx'

const heroScene = () => import('../canvas/GothamHero/HeroCanvas.tsx')

// The no-WebGL hero (2.2): name, cycling roles, one-liner, location and a scroll cue over a static noir backdrop
// (night sky, the signal on the clouds, a skyline). Phase 3 layers the 3D scene behind the same text.

// Roles fade through in pure CSS, so they cycle even in the prerendered page. Keyframes depend on the role count.
const n = profile.roles.length
const slot = 100 / n
const fade = slot / 6
const roleCss = `
@keyframes hero-role {
  0% { opacity: 0; transform: translateY(0.35em); }
  ${fade.toFixed(2)}%, ${(slot - fade).toFixed(2)}% { opacity: 1; transform: none; }
  ${slot.toFixed(2)}%, 100% { opacity: 0; transform: translateY(-0.35em); }
}
.hero-role { grid-area: 1 / 1; opacity: 0; animation: hero-role ${n * 3}s var(--ease-noir) infinite; animation-delay: calc(var(--i) * 3s); }
@media (prefers-reduced-motion: reduce) {
  .hero-roles { display: flex; flex-wrap: wrap; column-gap: 0.75rem; }
  .hero-role { grid-area: auto; opacity: 1; animation: none; }
  .hero-role:not(:last-child)::after { content: " ·"; color: var(--color-control); }
}`

// A deterministic skyline (same on the server and in the browser): building heights from a tiny LCG.
const skyline = (() => {
  let seed = 7
  const rand = () => ((seed = (seed * 48271) % 2147483647) / 2147483647)
  const buildings: { x: number; w: number; h: number }[] = []
  for (let x = 0; x < 1200; ) {
    const w = 30 + rand() * 60
    buildings.push({ x, w, h: 60 + rand() * (rand() > 0.85 ? 220 : 120) })
    x += w + 2
  }
  return buildings
})()

export default function Hero() {
  return (
    <section id="hero" aria-label={ui.sections.hero.title} className="relative isolate flex min-h-svh items-center overflow-hidden">
      <style>{roleCss}</style>
      <div aria-hidden="true" className="absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_90%_60%_at_70%_15%,color-mix(in_oklab,var(--color-signal)_14%,transparent),transparent_60%),linear-gradient(to_bottom,var(--color-night),var(--color-surface))]" />
        <svg viewBox="-20 -18 160 100" className="absolute top-[8%] right-[6%] w-[min(42vw,26rem)] opacity-25 blur-[1px]">
          <ellipse cx={60} cy={32} rx={78} ry={48} className="fill-signal" />
          <path d={emblem.path} className="fill-night" />
        </svg>
        <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMax slice" className="absolute inset-x-0 bottom-0 h-[45%] w-full">
          {skyline.map((b) => (
            <rect key={b.x} x={b.x} y={400 - b.h} width={b.w} height={b.h} className="fill-night" />
          ))}
        </svg>
        <LazyCanvas scene={heroScene} className="absolute inset-0" />
        <div className="absolute inset-x-0 bottom-0 h-1/3 bg-linear-to-t from-night to-transparent" />
      </div>

      <div className="mx-auto w-full max-w-content px-safe py-24">
        <p className="text-kicker font-mono uppercase text-signal">{ui.sections.hero.kicker}</p>
        <h1 className="mt-3 text-display">{profile.name}</h1>
        <p className="sr-only">
          {ui.hero.rolesLabel}: {profile.roles.join(', ')}
        </p>
        <p aria-hidden="true" className="hero-roles mt-4 grid font-display text-xl font-semibold text-sodium sm:text-2xl">
          {profile.roles.map((role, i) => (
            <span key={role} className="hero-role" style={{ '--i': i } as React.CSSProperties}>
              {role}
            </span>
          ))}
        </p>
        <p className="mt-6 max-w-2xl text-lg text-text/90 sm:text-xl">{profile.oneLiner}</p>
        <p className="mt-4 font-mono text-sm text-muted">{profile.location}</p>
        <a
          href="#about"
          className="mt-12 inline-flex min-h-11 items-center gap-3 font-mono text-sm uppercase tracking-[0.2em] text-muted no-underline hover:text-signal"
        >
          {ui.hero.scrollCue}
          <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5 motion-safe:animate-bounce" fill="none" stroke="currentColor" strokeWidth={2}>
            <path d="M6 9l6 6 6-6" />
          </svg>
        </a>
      </div>
    </section>
  )
}
