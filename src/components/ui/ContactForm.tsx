import { profile, ui } from '../../data/portfolio.ts'
import { isTodo } from '../../lib/todo.ts'

const t = ui.contact.form
const field =
  'mt-2 block w-full rounded-control border border-control bg-night px-3 py-2.5 text-text placeholder:text-muted/70 focus:border-signal focus:outline-none focus-visible:outline-2 focus-visible:outline-signal'

// Contact form markup (2.10): a plain POST to Formspree, so it works without JavaScript once the endpoint exists
// (9.2). Until then the submit button is disabled and a note says so.
export default function ContactForm() {
  const pending = isTodo(profile.contactForm)
  return (
    <form id="contact-form" action={pending ? undefined : profile.contactForm} method="POST" className="space-y-5">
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
      <div className="flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={pending}
          aria-describedby={pending ? 'contact-form-pending' : undefined}
          className="min-h-11 rounded-control bg-signal px-6 font-semibold text-night transition-opacity disabled:cursor-not-allowed disabled:opacity-50"
        >
          {t.submit}
        </button>
        {pending && (
          <p id="contact-form-pending" className="text-sm text-muted">
            {t.pending}
          </p>
        )}
      </div>
    </form>
  )
}
