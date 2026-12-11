import { useEffect, useRef, useState } from 'react'

type Props = { value: number; suffix: string; label: string }

const DURATION = 1200

// A number that counts up once, the first time it scrolls into view. The prerendered HTML, reduced motion and
// counters already on screen at load all show the final value. Screen readers always get the final value.
export default function StatCounter({ value, suffix, label }: Props) {
  const ref = useRef<HTMLElement>(null)
  const [shown, setShown] = useState(value)

  useEffect(() => {
    const el = ref.current
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches || el.getBoundingClientRect().top < innerHeight) return
    setShown(0)
    let frame = 0
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      io.disconnect()
      const start = performance.now()
      const tick = (now: number) => {
        const t = Math.min((now - start) / DURATION, 1)
        setShown(Math.round(value * (1 - (1 - t) ** 3)))
        if (t < 1) frame = requestAnimationFrame(tick)
      }
      frame = requestAnimationFrame(tick)
    })
    io.observe(el)
    return () => {
      io.disconnect()
      cancelAnimationFrame(frame)
      setShown(value)
    }
  }, [value])

  return (
    <div className="flex flex-col-reverse justify-end gap-1">
      <dt className="text-xs text-muted">{label}</dt>
      <dd ref={ref} className="font-mono text-3xl font-semibold text-signal tabular-nums">
        <span aria-hidden="true">
          {shown}
          {suffix}
        </span>
        <span className="sr-only">
          {value}
          {suffix}
        </span>
      </dd>
    </div>
  )
}
