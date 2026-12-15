import { useEffect, useRef, useState } from 'react'
import { profile, ui } from '../../data/portfolio.ts'
import { emblem } from '../../lib/emblem.ts'
import { useHydrated } from '../../lib/useHydrated.ts'
import SoundToggle from './SoundToggle.tsx'

const links = Object.entries(ui.sections).map(([id, s]) => ({ id, label: s.nav }))
const t = ui.nav

const linkClass =
  'flex min-h-11 items-center rounded-control px-3 font-semibold text-muted no-underline hover:text-text aria-[current=location]:text-signal'

// Site header (2.10a): emblem home link plus the 8 section links. Inline from lg up; below that a menu button opens a
// native modal <dialog> (focus trap and Esc for free). Highlights the section in view, hides while scrolling down.
// Without JavaScript it is a plain strip of anchor links.
export default function SiteNav() {
  const hydrated = useHydrated()
  const [current, setCurrent] = useState('') // set by the observer; nothing is marked in the static HTML
  const [hidden, setHidden] = useState(false)
  const header = useRef<HTMLElement>(null)
  const menu = useRef<HTMLDialogElement>(null)
  const [open, setOpen] = useState(false)

  // The section crossing the middle of the screen is "current".
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setCurrent(e.target.id)
      },
      { rootMargin: '-45% 0px -50% 0px' },
    )
    for (const { id } of links) {
      const el = document.getElementById(id)
      if (el) io.observe(el)
    }
    return () => io.disconnect()
  }, [])

  // Hide on scroll down, show on scroll up; never while the header has keyboard focus.
  useEffect(() => {
    let last = scrollY
    const onScroll = () => {
      const y = scrollY
      if (Math.abs(y - last) < 6) return
      setHidden(y > last && y > 80 && !header.current?.matches(':focus-within'))
      last = y
    }
    addEventListener('scroll', onScroll, { passive: true })
    return () => removeEventListener('scroll', onScroll)
  }, [])

  const list = (inMenu: boolean) => (
    <ul className={inMenu ? 'mt-6 space-y-1' : 'flex items-center gap-1'}>
      {links.map(({ id, label }) => (
        <li key={id}>
          <a
            href={`#${id}`}
            aria-current={current === id ? 'location' : undefined}
            onClick={() => inMenu && menu.current?.close()}
            className={`${linkClass} ${inMenu ? 'text-lg' : 'text-sm'}`}
          >
            {label}
          </a>
        </li>
      ))}
    </ul>
  )

  return (
    <header
      ref={header}
      onFocus={() => setHidden(false)}
      className={`fixed inset-x-0 top-0 z-(--z-overlay) border-b border-line/60 bg-night/80 pt-[env(safe-area-inset-top)] backdrop-blur-md transition-transform duration-(--duration-base) ease-noir ${hidden && !open ? '-translate-y-full' : ''}`}
    >
      <nav aria-label={t.label} className="mx-auto flex h-14 max-w-content items-center justify-between gap-4 px-safe">
        <a href="#hero" className="flex min-h-11 shrink-0 items-center gap-3 text-text no-underline">
          <svg aria-hidden="true" viewBox={emblem.viewBox} className="h-5 fill-signal">
            <path d={emblem.path} />
          </svg>
          <span className="font-display text-sm font-bold">{profile.name}</span>
        </a>
        {!hydrated ? (
          <div className="min-w-0 overflow-x-auto [scrollbar-width:none]">{list(false)}</div>
        ) : (
          <div className="flex items-center gap-1">
            <div className="hidden lg:block">{list(false)}</div>
            <SoundToggle />
            <button
              type="button"
              aria-haspopup="dialog"
              aria-expanded={open}
              aria-controls="site-menu"
              onClick={() => menu.current?.showModal()}
              className="flex size-11 items-center justify-center rounded-control text-text lg:hidden"
            >
              <span className="sr-only">{t.open}</span>
              <svg aria-hidden="true" viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth={2}>
                <path d="M4 7h16M4 12h16M4 17h16" />
              </svg>
            </button>
            <dialog
              ref={menu}
              id="site-menu"
              aria-label={t.label}
              onToggle={(e) => setOpen(e.currentTarget.open)}
              onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
              className="m-0 ml-auto h-dvh max-h-none w-[min(20rem,100vw)] border-l border-line bg-surface p-6 pt-[max(1.5rem,env(safe-area-inset-top))] text-text backdrop:bg-night/70 backdrop:backdrop-blur-sm"
            >
              <button
                type="button"
                onClick={() => menu.current?.close()}
                className="ml-auto flex size-11 items-center justify-center rounded-control"
              >
                <span className="sr-only">{t.close}</span>
                <svg aria-hidden="true" viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth={2}>
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
              {list(true)}
            </dialog>
          </div>
        )}
      </nav>
    </header>
  )
}
