import { useState, type FormEvent } from 'react'
import { profile, ui } from '../../data/portfolio.ts'
import { isTodo } from '../../lib/todo.ts'

const t = ui.contact.form
const field =
  'mt-2 block w-full rounded-control border border-control bg-night px-3 py-2.5 text-text placeholder:text-muted/70 focus:border-signal'

type Status = 'idle' | 'sending' | 'sent' | 'error'

// Contact form (2.10, 9.2). Without JavaScript it's a plain POST to Formspree (the visitor lands on Formspree's
// thank-you page). Hydrated, it sends in the background and reports sending / sent / error in a live region; field
// errors come from Formspree's JSON reply, and any failure offers the email address instead. The browser's own
// validation (required, type=email, minlength) runs before either path. `_gotcha` is Formspree's honeypot: hidden
// from people, filled in by bots, and Formspree drops those submissions.
export default function ContactForm() {
  const pending = isTodo(profile.contactForm)
  const [status, setStatus] = useState<Status>('idle')
  const [errors, setErrors] = useState<string[]>([])

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    setStatus('sending')
    setErrors([])
    try {
      const res = await fetch(profile.contactForm, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } })
      if (res.ok) {
        form.reset()
        setStatus('sent')
        return
      }
      const body = (await res.json().catch(() => null)) as { errors?: { message: string }[] } | null
      setErrors(body?.errors?.map((x) => x.message) ?? [])
      setStatus('error')
    } catch {
      setStatus('error') // offline, blocked, Formspree down
    }
  }

  return (
    <form id="contact-form" action={pending ? undefined : profile.contactForm} method="POST" onSubmit={pending ? undefined : submit} className="space-y-5">
      <label className="block text-sm font-semibold">
        {t.name}
        <input name="name" type="text" autoComplete="name" required maxLength={120} className={field} />
      </label>
      <label className="block text-sm font-semibold">
        {t.email}
        <input name="email" type="email" autoComplete="email" required maxLength={254} className={field} />
      </label>
      <label className="block text-sm font-semibold">
        {t.message}
        <textarea name="message" required minLength={10} maxLength={5000} rows={5} className={`${field} resize-y`} />
      </label>
      <input type="text" name="_gotcha" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      <div className="flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={pending || status === 'sending'}
          aria-describedby={pending ? 'contact-form-pending' : undefined}
          className="min-h-11 rounded-control bg-signal px-6 font-semibold text-night transition-opacity disabled:cursor-not-allowed disabled:opacity-50"
        >
          {status === 'sending' ? t.sending : t.submit}
        </button>
        {pending && (
          <p id="contact-form-pending" className="text-sm text-muted">
            {t.pending}
          </p>
        )}
      </div>
      <div role="status" aria-live="polite" className="text-sm">
        {status === 'sent' && <p className="text-signal">{t.sent}</p>}
        {status === 'error' && (
          <>
            {errors.length > 0 && (
              <ul className="mb-2 list-disc pl-5 text-evidence">
                {errors.map((m) => (
                  <li key={m}>{m}</li>
                ))}
              </ul>
            )}
            <p>
              {t.error} <a href={`mailto:${profile.email}`}>{profile.email}</a>
            </p>
          </>
        )}
      </div>
    </form>
  )
}
