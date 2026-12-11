import { credits, profile, profiles, ui } from '../../data/portfolio.ts'
import { emblem } from '../../lib/emblem.ts'
import { isTodo } from '../../lib/todo.ts'
import ContactForm from '../ui/ContactForm.tsx'
import ExternalLink from '../ui/ExternalLink.tsx'
import Placeholder from '../ui/Placeholder.tsx'
import TechIcon from '../ui/TechIcon.tsx'
import SectionShell from './SectionShell.tsx'

const t = ui.contact
// Build-time year in the prerender; the browser recomputes it on load (a mismatch is only possible at New Year).
const YEAR = new Date().getFullYear()
const label = 'font-mono text-xs uppercase tracking-[0.2em] text-muted'

// Contact + site footer (2.10): "Light the Signal" (its animation is 9.1), email, résumés, profiles, the contact form,
// then the bottom bar with copyright and credits for any CC-BY assets.
export default function Footer() {
  const s = ui.sections.contact
  return (
    <footer>
      <SectionShell id="contact" kicker={s.kicker} title={s.title}>
        <div className="mt-10 grid gap-12 lg:grid-cols-2">
          <div className="space-y-8">
            <p className="text-lg text-text/90">{t.intro}</p>
            <a
              href="#contact-form"
              className="inline-flex min-h-12 items-center gap-3 rounded-control bg-signal px-6 font-display font-bold text-night no-underline shadow-signal"
            >
              <svg aria-hidden="true" viewBox="-24 -22 168 108" className="h-6">
                <ellipse cx={60} cy={32} rx={80} ry={50} fill="none" stroke="currentColor" strokeWidth={8} />
                <path d={emblem.path} fill="currentColor" />
              </svg>
              {t.signal}
            </a>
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
          <div className="rounded-card border border-line bg-surface p-5 shadow-card sm:p-8">
            <ContactForm />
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
