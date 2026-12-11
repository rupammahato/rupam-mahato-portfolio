import { useRef, useState } from 'react'
import { credits, profile, profiles, ui } from '../../data/portfolio.ts'
import { emblem } from '../../lib/emblem.ts'
import { isTodo } from '../../lib/todo.ts'
import { useHydrated } from '../../lib/useHydrated.ts'
import ContactForm from '../ui/ContactForm.tsx'
import ExternalLink from '../ui/ExternalLink.tsx'
import Placeholder from '../ui/Placeholder.tsx'
import TechIcon from '../ui/TechIcon.tsx'
import SectionShell from './SectionShell.tsx'

const t = ui.contact
// Build-time year in the prerender; the browser recomputes it on load (a mismatch is only possible at New Year).
const YEAR = new Date().getFullYear()
const label = 'font-mono text-xs uppercase tracking-[0.2em] text-muted'
const FIRE = 1100 // ms: the whole Light the Signal sequence (≤ 1.2 s)

const SignalIcon = () => (
  <svg aria-hidden="true" viewBox="-24 -22 168 108" className="h-6">
    <ellipse cx={60} cy={32} rx={80} ry={50} fill="none" stroke="currentColor" strokeWidth={8} />
    <path d={emblem.path} fill="currentColor" />
  </svg>
)

// The night sky over the form until the signal is lit (9.1): a dark searchlight at the bottom, and while firing its
// beam sweeping up into a lit disc with the emblem, then the sky fading away. Decorative and pointer-only (the
// button is the accessible control); a click on it lights the signal too.
function Sky({ firing, onLight }: { firing: boolean; onLight: () => void }) {
  const anim = (a: string) => (firing ? { animation: a } : undefined)
  return (
    <div
      aria-hidden="true"
      onClick={onLight}
      className="absolute inset-0 z-10 cursor-pointer overflow-hidden rounded-card border border-line bg-[radial-gradient(ellipse_at_50%_110%,#1b2230,var(--color-night)_70%)]"
      style={anim(`sky-out 300ms ${FIRE - 300}ms var(--ease-noir) both`)}
    >
      <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" className="size-full">
        <defs>
          <linearGradient id="beam" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0" stopColor="var(--color-signal)" stopOpacity={0.55} />
            <stop offset="1" stopColor="var(--color-signal)" stopOpacity={0.12} />
          </linearGradient>
        </defs>
        {firing && (
          <>
            <polygon
              points="192,288 208,288 318,92 82,92"
              fill="url(#beam)"
              style={{ transformOrigin: '200px 288px', ...anim('beam-up 450ms var(--ease-noir) both') }}
            />
            <g style={{ transformOrigin: '200px 92px', ...anim('signal-on 350ms 380ms var(--ease-noir) both') }}>
              <ellipse cx={200} cy={92} rx={118} ry={48} fill="var(--color-signal)" opacity={0.92} />
              <path d={emblem.path} transform="translate(141 63) scale(0.98 0.92)" fill="var(--color-night)" />
            </g>
          </>
        )}
        {/* the lamp */}
        <rect x={186} y={286} width={28} height={14} rx={3} fill="#3a404a" />
        <ellipse cx={200} cy={287} rx={10} ry={3} fill={firing ? 'var(--color-signal)' : '#5a606a'} />
      </svg>
    </div>
  )
}

// Contact + site footer (2.10, 9.1): "Light the Signal", email, résumés, profiles, the contact form, then the bottom
// bar with copyright and credits for any CC-BY assets. Without JavaScript the button is a link to the visible form.
// Hydrated, the form waits under a night sky (inert, so it can't be tabbed into unseen) until the button fires the
// signal; then focus moves to the first field. Reduced motion skips the animation.
export default function Footer() {
  const s = ui.sections.contact
  const hydrated = useHydrated()
  const [signal, setSignal] = useState<'dark' | 'firing' | 'lit'>('dark')
  const form = useRef<HTMLDivElement>(null)
  const light = () => {
    if (signal === 'firing') return
    const reveal = () => {
      setSignal('lit')
      // after React has removed `inert`, or the field can't take focus
      requestAnimationFrame(() => form.current?.querySelector<HTMLElement>('input, textarea')?.focus())
    }
    if (signal === 'lit' || matchMedia('(prefers-reduced-motion: reduce)').matches) return reveal()
    setSignal('firing')
    setTimeout(reveal, FIRE)
  }
  const waiting = hydrated && signal !== 'lit'
  return (
    <footer>
      <SectionShell id="contact" kicker={s.kicker} title={s.title}>
        <div className="mt-10 grid gap-12 lg:grid-cols-2">
          <div className="space-y-8">
            <p className="text-lg text-text/90">{t.intro}</p>
            {hydrated ? (
              <button
                type="button"
                aria-controls="contact-form"
                aria-expanded={signal === 'lit'}
                onClick={light}
                className="inline-flex min-h-12 items-center gap-3 rounded-control bg-signal px-6 font-display font-bold text-night shadow-signal"
              >
                <SignalIcon />
                {t.signal}
              </button>
            ) : (
              <a
                href="#contact-form"
                className="inline-flex min-h-12 items-center gap-3 rounded-control bg-signal px-6 font-display font-bold text-night no-underline shadow-signal"
              >
                <SignalIcon />
                {t.signal}
              </a>
            )}
            <dl className="space-y-6">
              <div>
                <dt className={label}>{t.email}</dt>
                <dd className="mt-2 text-lg">
                  <Placeholder value={profile.email}>
                    <a href={`mailto:${profile.email}`}>{profile.email}</a>
                  </Placeholder>
                </dd>
              </div>
              <div>
                <dt className={label}>{t.resumes}</dt>
                <dd className="mt-2 flex flex-wrap gap-x-6 font-semibold">
                  <ExternalLink href={profile.resumes.tech} className="inline-flex min-h-11 items-center">
                    {t.resumeTech}
                  </ExternalLink>
                  <ExternalLink href={profile.resumes.product} className="inline-flex min-h-11 items-center">
                    {t.resumeProduct}
                  </ExternalLink>
                </dd>
              </div>
              <div>
                <dt className={label}>{t.profiles}</dt>
                <dd className="mt-2">
                  <ul className="flex flex-wrap gap-2">
                    {profiles.map((p) => (
                      <li key={p.platform}>
                        {isTodo(p.url) ? (
                          <span className="grid size-11 place-items-center opacity-40" title={ui.placeholder.screenReader}>
                            <TechIcon slug={p.slug} name={`${p.platform}: ${ui.placeholder.screenReader}`} />
                          </span>
                        ) : (
                          <a
                            href={p.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`${p.platform} (${ui.newTab})`}
                            title={p.platform}
                            className="grid size-11 place-items-center rounded-control text-text hover:bg-raised"
                          >
                            <span aria-hidden="true" className="contents">
                              <TechIcon slug={p.slug} />
                            </span>
                          </a>
                        )}
                      </li>
                    ))}
                  </ul>
                </dd>
              </div>
            </dl>
          </div>
          <div className="relative">
            <div ref={form} inert={waiting} className="rounded-card border border-line bg-surface p-5 shadow-card sm:p-8">
              <ContactForm />
            </div>
            {waiting && <Sky firing={signal === 'firing'} onLight={light} />}
          </div>
        </div>
      </SectionShell>
      <div className="border-t border-line">
        <div className="mx-auto flex max-w-content flex-wrap justify-between gap-4 px-safe py-8 text-sm text-muted">
          <p>
            © {YEAR} {profile.name}
          </p>
          {credits.length > 0 && (
            <p>
              {t.credits}:{' '}
              {credits.map((c, i) => (
                <span key={c.url}>
                  {i > 0 && ' · '}
                  <a href={c.url}>{c.asset}</a> {c.author}, {c.license}
                </span>
              ))}
            </p>
          )}
        </div>
      </div>
    </footer>
  )
}
