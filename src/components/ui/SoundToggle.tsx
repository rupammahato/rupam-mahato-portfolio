import { useEffect } from 'react'
import { ui } from '../../data/portfolio.ts'
import * as rain from '../../lib/audio/rain.ts'
import * as thunder from '../../lib/audio/thunder.ts'
import { useUI } from '../../store/useUI.ts'

const KEY = 'sound' // localStorage: "on" | "off"

// Sound toggle (10.4): off by default. On, it plays the rain ambience (1.22) and a thunder strike (1.23) after every
// lightning flash (3.10), delayed by the strike's distance plus a little randomness. Browsers only let audio start
// from a user gesture, so the first "on" starts the rain right inside the click. A remembered "on" from an earlier
// visit waits for the visitor's first click or key press. A hidden tab suspends the audio; coming back resumes it.
// Rendered only after hydration (no JavaScript, no sound).
export default function SoundToggle() {
  const sound = useUI((s) => s.sound)

  useEffect(() => {
    if (localStorage.getItem(KEY) === 'on') useUI.getState().set({ sound: true })
  }, [])

  useEffect(() => {
    if (!sound) return
    const begin = () => {
      if (!document.hidden) rain.start() // idempotent
    }
    // A remembered "on": the browser needs a gesture first (sticky activation, where supported, means there was one).
    const gestured = (navigator as Navigator & { userActivation?: { hasBeenActive: boolean } }).userActivation?.hasBeenActive
    if (gestured) begin()
    else for (const type of ['pointerdown', 'keydown']) addEventListener(type, begin, { once: true, capture: true })
    const onVisibility = () => {
      rain.pause(document.hidden)
      thunder.pause(document.hidden)
    }
    const onStrike = (e: Event) => {
      if (rain.playing() && !document.hidden) thunder.play((e as CustomEvent<{ distance: number }>).detail.distance)
    }
    document.addEventListener('visibilitychange', onVisibility)
    addEventListener('lightning', onStrike)
    return () => {
      for (const type of ['pointerdown', 'keydown']) removeEventListener(type, begin, { capture: true })
      document.removeEventListener('visibilitychange', onVisibility)
      removeEventListener('lightning', onStrike)
      rain.stop()
    }
  }, [sound])

  const toggle = () => {
    const on = !sound
    if (on) rain.start() // inside the click, so every browser lets it play
    localStorage.setItem(KEY, on ? 'on' : 'off')
    useUI.getState().set({ sound: on })
  }

  return (
    <button
      type="button"
      aria-pressed={sound}
      aria-label={ui.nav.sound}
      title={ui.nav.sound}
      onClick={toggle}
      className="flex size-11 shrink-0 items-center justify-center rounded-control text-muted hover:text-text aria-pressed:text-signal"
    >
      <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 9h4l5-4v14l-5-4H4z" />
        {sound ? <path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" /> : <path d="M17 9l5 6M22 9l-5 6" />}
      </svg>
    </button>
  )
}
