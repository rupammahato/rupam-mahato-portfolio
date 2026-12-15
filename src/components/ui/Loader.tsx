import { useEffect } from 'react'
import { ui } from '../../data/portfolio.ts'
import { wants3D, watchCapability } from '../../lib/capability.ts'
import { emblem } from '../../lib/emblem.ts'
import { useHydrated } from '../../lib/useHydrated.ts'
import { useUI } from '../../store/useUI.ts'

const lines = ui.boot.lines
const CAP = 2200 // ms since navigation: start fading by then at the latest (gone by 2.5 s, matching the CSS failsafe)

// Batcomputer boot sequence (10.1). In the prerendered HTML but hidden unless the head script in index.html added
// `boot` to <html>: first visit in this tab, no reduced motion, no #anchor, a screen big enough for the 3D hero. It
// is decorative (aria-hidden) and only covers the real content, which is in the HTML underneath. Progress follows real
// milestones: the HTML (first line), hydration (middle lines), the hero scene's first frame (last line). CSS fades it
// out by 2.5 s even if JavaScript never runs; the hero name reveal waits for `booted`.
export default function Loader() {
  const hydrated = useHydrated()
  const heroReady = useUI((s) => s.heroReady)
  const done = useUI((s) => s.booted)
  const stage = heroReady ? 2 : hydrated ? 1 : 0

  useEffect(() => {
    const finish = () => useUI.getState().set({ booted: true })
    if (!document.documentElement.classList.contains('boot')) return finish()
    watchCapability() // idempotent; fills in the device class now rather than after the hero's canvas mounts
    if (!wants3D(useUI.getState())) return finish() // no 3D scene to wait for (e.g. no WebGL2)
    let end = 0
    const cap = setTimeout(finish, Math.max(0, CAP - performance.now()))
    const unsubscribe = useUI.subscribe((s) => {
      if (s.heroReady && !end) end = window.setTimeout(finish, 350) // let "Signal online" land
    })
    return () => {
      clearTimeout(cap)
      clearTimeout(end)
      unsubscribe()
    }
  }, [])

  const shown = stage === 0 ? 1 : stage === 1 ? lines.length - 1 : lines.length
  return (
    <div
      aria-hidden="true"
      data-done={done || undefined}
      className="boot-loader fixed inset-0 z-(--z-loader) flex-col items-center justify-center gap-8 bg-night px-safe font-mono text-sm text-muted"
    >
      <svg viewBox="-24 -22 168 108" className="w-28 text-signal">
        <ellipse cx={60} cy={32} rx={80} ry={50} fill="none" stroke="currentColor" strokeWidth={5} />
        <path d={emblem.path} fill="currentColor" />
      </svg>
      <ol className="w-full max-w-xs space-y-1.5">
        {lines.map((line, i) => (
          <li
            key={line}
            className={`transition-opacity duration-(--duration-base) ${i < shown ? 'opacity-100' : 'opacity-0'} ${i === lines.length - 1 ? 'text-signal' : ''}`}
            style={{ transitionDelay: `${Math.max(0, i - 1) * 90}ms` }}
          >
            &gt; {line}
          </li>
        ))}
      </ol>
      <div className="h-0.5 w-full max-w-xs bg-line">
        <div
          className="h-full bg-signal transition-[width] duration-1000 ease-noir"
          style={{ width: `${[12, 70, 100][stage]}%` }}
        />
      </div>
    </div>
  )
}
