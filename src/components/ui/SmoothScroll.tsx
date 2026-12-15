import { useEffect } from 'react'

// Smooth wheel scrolling (10.2): Lenis, loaded after hydration on mouse/trackpad devices only (touch keeps native
// scrolling, so there's no double-scroll) and not under reduced motion (Lenis also turns itself off if that preference
// changes later). Lenis moves the real window scroll, so everything that reads scrollY or listens for scroll events
// (the road, the nav, IntersectionObservers, sticky sections) keeps working unchanged; there is no ScrollTrigger to sync.
// Nested scrollers (case-file card, project panel) scroll themselves. Keyboard scrolling stays native.
//
// Same-page links clicked with a pointer glide to their target (honouring scroll-margin) and update the URL.
// Keyboard-activated links (the skip link, Enter on a nav link) are left to the browser, which also moves focus.
export default function SmoothScroll() {
  useEffect(() => {
    if (!matchMedia('(pointer: fine)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let cleanup = () => {}
    let cancelled = false
    void import('lenis').then(({ default: Lenis }) => {
      if (cancelled) return
      const lenis = new Lenis({ autoRaf: true, allowNestedScroll: true })
      const onClick = (e: MouseEvent) => {
        if (e.defaultPrevented || e.detail === 0 || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
        const a = (e.target as Element).closest?.<HTMLAnchorElement>('a[href^="#"]')
        const target = a?.hash && document.getElementById(decodeURIComponent(a.hash.slice(1)))
        if (!target) return
        e.preventDefault()
        history.pushState(null, '', a.hash)
        lenis.scrollTo(target)
      }
      // A key press hands scrolling back to the browser: otherwise a glide still settling (about a second after a wheel
      // tick) keeps pulling toward its old target and swallows PageDown, Space or the arrows.
      const onKey = () => lenis.reset()
      document.addEventListener('click', onClick)
      addEventListener('keydown', onKey, true)
      cleanup = () => {
        removeEventListener('keydown', onKey, true)
        document.removeEventListener('click', onClick)
        lenis.destroy()
      }
    })
    return () => {
      cancelled = true
      cleanup()
    }
  }, [])
  return null
}
