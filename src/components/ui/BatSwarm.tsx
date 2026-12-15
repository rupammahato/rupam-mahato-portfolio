import { useEffect, useRef } from 'react'
import { emblem } from '../../lib/emblem.ts'

const BATS = 28
const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)' // --ease-noir

// The Konami moment (10.6), loaded only when the code is entered: bats sweep left to right at different heights,
// sizes and speeds, flapping, while a Bat-Signal top right flickers on (two flickers, well inside WCAG 2.3.1's three
// flashes a second) and fades out. Web Animations only; decorative and click-through.
export default function BatSwarm({ onDone }: { onDone: () => void }) {
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = root.current!
    const anims: Animation[] = []
    for (const bat of el.querySelectorAll<SVGSVGElement>('[data-bat]')) {
      const y = Math.random() * 80 + 5 // vh
      const drift = (Math.random() - 0.5) * 30
      const bob = 2 + Math.random() * 4
      anims.push(
        bat.animate(
          [
            { transform: `translate(-15vw, ${y}vh) rotate(-8deg)` },
            { transform: `translate(30vw, ${y + drift / 2 - bob}vh) rotate(6deg)`, offset: 0.35 },
            { transform: `translate(70vw, ${y + drift / 2 + bob}vh) rotate(-6deg)`, offset: 0.7 },
            { transform: `translate(115vw, ${y + drift}vh) rotate(8deg)` },
          ],
          { duration: 1800 + Math.random() * 1000, delay: Math.random() * 500, easing: 'linear', fill: 'both' },
        ),
      )
      const wings = bat.firstElementChild as SVGElement
      anims.push(
        wings.animate([{ transform: 'scaleY(1)' }, { transform: 'scaleY(0.35)' }, { transform: 'scaleY(1)' }], {
          duration: 160 + Math.random() * 80,
          iterations: 14,
        }),
      )
    }
    const signal = el.querySelector<SVGSVGElement>('[data-signal]')!
    anims.push(
      signal.animate(
        [
          { opacity: 0 },
          { opacity: 0.7, offset: 0.06 },
          { opacity: 0.15, offset: 0.12 },
          { opacity: 0.85, offset: 0.2 },
          { opacity: 0.75, offset: 0.75 },
          { opacity: 0 },
        ],
        { duration: 2800, easing: EASE, fill: 'both' },
      ),
    )
    let live = true
    void Promise.all(anims.map((a) => a.finished)).then(() => live && onDone())
    return () => {
      live = false
      for (const a of anims) a.cancel()
    }
  }, [onDone])

  return (
    <div ref={root} aria-hidden="true" className="pointer-events-none fixed inset-0 z-(--z-loader) overflow-hidden">
      <svg data-signal viewBox="-20 -18 160 100" className="absolute top-[6%] right-[5%] w-[min(40vw,22rem)] opacity-0">
        <ellipse cx={60} cy={32} rx={78} ry={48} className="fill-signal" />
        <path d={emblem.path} className="fill-night" />
      </svg>
      {Array.from({ length: BATS }, (_, i) => (
        <svg
          key={i}
          data-bat
          viewBox={emblem.viewBox}
          className="absolute top-0 left-0 fill-raised drop-shadow-[0_0_3px_rgb(245_197_24/0.75)]"
          style={{ width: `${2.5 + ((i * 7) % 5)}rem` }}
        >
          <path d={emblem.path} style={{ transformOrigin: '50% 40%' }} />
        </svg>
      ))}
    </div>
  )
}
