import { useEffect, type RefObject } from 'react'

const CLEAR = 1000 // ms after the reveal starts: the longest delay + duration; then the reveal styles are removed

// Section enter transition (10.3), shared by every section below the hero via SectionShell. Progressive enhancement:
// the HTML has everything visible. After hydration a section still below the fold is marked `pending` (hidden, so
// nothing visible changes); when it scrolls in, or focus moves into it, it is marked `shown` and its kicker, title and
// content fade up in turn while the title clears through a fog wipe (CSS in index.css). Once, then the attribute is
// removed so the reveal styles can't interfere with the section's own transitions. Reduced motion: nothing is hidden.
export function useReveal(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches || el.getBoundingClientRect().top < innerHeight) return
    el.dataset.reveal = 'pending'
    let timer = 0
    const show = () => {
      io.disconnect()
      el.removeEventListener('focusin', show)
      el.dataset.reveal = 'shown'
      timer = window.setTimeout(() => delete el.dataset.reveal, CLEAR)
    }
    const io = new IntersectionObserver(([e]) => void (e.isIntersecting && show()), { rootMargin: '0px 0px -12% 0px' })
    io.observe(el)
    el.addEventListener('focusin', show)
    return () => {
      io.disconnect()
      el.removeEventListener('focusin', show)
      clearTimeout(timer)
      delete el.dataset.reveal
    }
  }, [ref])
}
