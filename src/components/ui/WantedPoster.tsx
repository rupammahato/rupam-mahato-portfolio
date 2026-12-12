import { useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react'
import type { Profile } from '../../data/portfolio.ts'
import { ui } from '../../data/portfolio.ts'
import { useHydrated } from '../../lib/useHydrated.ts'
import ExternalLink from './ExternalLink.tsx'
import Placeholder from './Placeholder.tsx'
import TechIcon from './TechIcon.tsx'

const t = ui.rogues

type Props = { profile: Profile; stats?: ReactNode }

// Front: the profile's printed poster (1.26–1.29; torn edges are transparent, so the shadow follows them), else the
// placeholder (2.9): paper, WANTED, an original question-mark silhouette and the villain's name. The back has the
// platform logo, handle, live stats (8.5, only for profiles with a stats source) and link.
function Front({ profile: p }: Props) {
  if (p.poster)
    return (
      <img
        src={p.poster.src}
        alt={p.poster.alt}
        width={800}
        height={1100}
        loading="lazy"
        decoding="async"
        className="size-full drop-shadow-xl"
      />
    )
  return (
    <div className="flex size-full flex-col items-center rounded-card border-4 border-double border-night/70 bg-[color-mix(in_oklab,var(--color-text)_86%,var(--color-sodium))] p-4 text-center text-night">
      <p className="font-display text-3xl font-extrabold tracking-[0.12em] uppercase">{t.wanted}</p>
      <div className="my-3 w-full border-y-2 border-night/70" />
      <svg aria-hidden="true" viewBox="0 0 100 100" className="w-3/5 grow">
        <circle cx={50} cy={36} r={20} className="fill-night/85" />
        <path d="M12 100Q14 62 50 60Q86 62 88 100Z" className="fill-night/85" />
        <text x={50} y={46} textAnchor="middle" className="fill-signal font-display text-[30px] font-extrabold">
          ?
        </text>
      </svg>
      <p className="mt-3 font-display text-xl font-extrabold uppercase">{p.villain}</p>
      <p className="font-mono text-xs tracking-[0.2em] uppercase">
        {t.alias} {p.platform}
      </p>
    </div>
  )
}

function Back({ profile: p, stats }: Props) {
  return (
    <div className="flex size-full flex-col items-center justify-center gap-3 rounded-card border border-line bg-raised p-5 text-center">
      <TechIcon slug={p.slug} name={p.platform} size={48} />
      <p className="font-display text-lg font-bold">{p.platform}</p>
      <p className="font-mono text-sm text-muted">
        <Placeholder value={p.handle} />
      </p>
      {p.stats && (
        <dl className="w-full border-y border-line py-3">
          <dt className="text-xs text-muted">{t.stats}</dt>
          <dd className="mt-1 font-mono text-lg font-semibold text-signal">{stats ?? t.noStats}</dd>
        </dl>
      )}
      <ExternalLink href={p.url} className="inline-flex min-h-11 items-center font-semibold">
        {t.visit}
      </ExternalLink>
    </div>
  )
}

// Tilt (8.6): the poster leans towards a mouse pointer, at most 7° on each axis (under 10° even in a corner). Pointer
// moves write CSS variables straight onto the tilt layer, so React doesn't re-render per move; a short transition
// smooths the tracking and a longer one eases it back on leave. Mouse only (touch and pen never tilt), and off under
// reduced motion. The tilt layer wraps the flipper, so tilt and flip compose.
const TILT = 7
const tilt = (e: ReactPointerEvent<HTMLElement>, el: HTMLElement | null) => {
  if (!el || e.pointerType !== 'mouse') return
  const r = el.getBoundingClientRect()
  el.style.setProperty('--ry', `${(((e.clientX - r.left) / r.width) * 2 - 1) * TILT}deg`)
  el.style.setProperty('--rx', `${(1 - ((e.clientY - r.top) / r.height) * 2) * TILT}deg`)
  el.dataset.tilting = 'true'
}
const untilt = (el: HTMLElement | null) => {
  if (!el) return
  el.style.setProperty('--rx', '0deg')
  el.style.setProperty('--ry', '0deg')
  delete el.dataset.tilting
}

const face = 'absolute inset-0 [backface-visibility:hidden] motion-reduce:transition-opacity motion-reduce:duration-(--duration-base)'

export default function WantedPoster(props: Props) {
  const hydrated = useHydrated()
  const [flipped, setFlipped] = useState(false)
  const layer = useRef<HTMLDivElement>(null)
  const { villain } = props.profile

  if (!hydrated)
    return (
      <div className="space-y-3">
        <div className="aspect-8/11">
          <Front {...props} />
        </div>
        <Back {...props} />
      </div>
    )

  return (
    <div
      data-flipped={flipped}
      onPointerEnter={(e) => e.pointerType === 'mouse' && setFlipped(true)}
      onPointerMove={(e) => tilt(e, layer.current)}
      onPointerLeave={(e) => {
        untilt(layer.current)
        if (e.pointerType === 'mouse') setFlipped(false)
      }}
      onClick={(e) =>
        // Taps flip the poster (mouse already flips on hover; keyboard uses the button). Taps on the link just follow it.
        ['touch', 'pen'].includes((e.nativeEvent as PointerEvent).pointerType) &&
        !(e.target as Element).closest('a, button') &&
        setFlipped((f) => !f)
      }
      onFocus={(e) => e.target.matches('a') && setFlipped(true)}
      className="group"
    >
      <div className="aspect-8/11 [perspective:1200px]">
        <div
          ref={layer}
          className="size-full transition-transform duration-500 ease-noir [transform-style:preserve-3d] [transform:rotateX(var(--rx,0deg))_rotateY(var(--ry,0deg))] data-[tilting=true]:duration-100 data-[tilting=true]:ease-linear motion-reduce:transform-none!"
        >
        <div className="relative size-full transition-transform duration-(--duration-slow) ease-noir-in-out [transform-style:preserve-3d] group-data-[flipped=true]:[transform:rotateY(180deg)] motion-reduce:transform-none!">
          <div aria-hidden="true" className={`${face} motion-reduce:group-data-[flipped=true]:opacity-0`}>
            <Front {...props} />
          </div>
          <div
            className={`${face} [transform:rotateY(180deg)] motion-reduce:pointer-events-none motion-reduce:transform-none! motion-reduce:opacity-0 motion-reduce:group-data-[flipped=true]:pointer-events-auto motion-reduce:group-data-[flipped=true]:opacity-100`}
          >
            <Back {...props} />
          </div>
        </div>
        </div>
      </div>
      <button
        type="button"
        aria-pressed={flipped}
        aria-label={`${t.flip}: ${villain}`}
        onClick={() => setFlipped((f) => !f)}
        className="mx-auto mt-3 flex min-h-11 items-center gap-2 rounded-control px-3 font-mono text-xs tracking-[0.2em] text-muted uppercase hover:text-signal"
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth={2}>
          <path d="M4 12a8 8 0 0 1 14-5.3M20 12a8 8 0 0 1-14 5.3M18 3v4h-4M6 21v-4h4" />
        </svg>
        {t.flip}
      </button>
    </div>
  )
}
