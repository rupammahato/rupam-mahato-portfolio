import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { ui } from '../../data/portfolio.ts'

const BatSwarm = lazy(() => import('./BatSwarm.tsx'))
const CODE = ['arrowup', 'arrowup', 'arrowdown', 'arrowdown', 'arrowleft', 'arrowright', 'arrowleft', 'arrowright', 'b', 'a']
const TOAST = 4000 // ms the message stays up

// Konami easter egg (10.6): ↑↑↓↓←→←→BA anywhere outside a text field sends a bat swarm across the screen under a
// flickering signal (lazy chunk), with a short message. Under reduced motion only the message shows. Fires once per
// press-through; the sequence is ignored while it plays. The message sits in a live region so it is announced.
export default function KonamiEgg() {
  const [on, setOn] = useState(false)
  const [swarm, setSwarm] = useState(false)
  const busy = useRef(false)
  const done = useCallback(() => setSwarm(false), [])

  useEffect(() => {
    let at = 0
    let timer = 0
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement
      if (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return void (at = 0)
      const key = e.key.toLowerCase()
      // on a wrong key, keep whatever still matches the start: an extra ↑ in ↑↑↑ leaves ↑↑ matched
      at = key === CODE[at] ? at + 1 : key === 'arrowup' ? (at === 2 ? 2 : 1) : 0
      if (at < CODE.length) return
      at = 0
      if (busy.current) return
      busy.current = true
      setOn(true)
      setSwarm(!matchMedia('(prefers-reduced-motion: reduce)').matches)
      timer = window.setTimeout(() => {
        setOn(false)
        busy.current = false
      }, TOAST)
    }
    addEventListener('keydown', onKey)
    return () => {
      removeEventListener('keydown', onKey)
      clearTimeout(timer)
    }
  }, [])

  return (
    <>
      {swarm && (
        <Suspense fallback={null}>
          <BatSwarm onDone={done} />
        </Suspense>
      )}
      <div role="status" className="pointer-events-none fixed inset-x-0 bottom-6 z-(--z-loader) flex justify-center px-safe">
        {on && (
          <p className="rounded-card border border-signal/40 bg-night/90 px-5 py-3 font-mono text-sm text-signal shadow-signal motion-safe:animate-[case-in_var(--duration-base)_var(--ease-noir)]">
            {ui.easterEgg.toast}
          </p>
        )}
      </div>
    </>
  )
}
