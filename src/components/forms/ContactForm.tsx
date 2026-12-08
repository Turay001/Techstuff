import { useState, type FormEvent } from 'react'
import { company } from '../../content/company'
import { contact } from '../../content/contact'
import { submitEnquiry, validateEnquiry, type SubmissionOutcome } from '../../lib/enquiry'
import { FormField } from './FormField'
import { FormErrorSummary } from './FormErrorSummary'
import { fieldClass } from './fieldStyles'

const initialValues = {
  fullName: '',
  email: '',
  phone: '',
  subject: contact.subjects[0],
  message: '',
}

type Values = typeof initialValues

const requiredFields: (keyof Values)[] = ['fullName', 'email', 'subject', 'message']

export function ContactForm() {
  const [values, setValues] = useState<Values>(initialValues)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [outcome, setOutcome] = useState<SubmissionOutcome | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const update = (field: keyof Values, value: string) => {
    setValues((current) => ({ ...current, [field]: value }))
    setErrors((current) => {
      if (!current[field]) return current
      const next = { ...current }
      delete next[field]
      return next
    })
  }

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const nextErrors = validateEnquiry(values, requiredFields, 'email')
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) {
      const first = Object.keys(nextErrors)[0]
      document.getElementById(first)?.focus()
      return
    }

    setSubmitting(true)
    const result = await submitEnquiry('contact', values)
    setOutcome(result)
    setSubmitting(false)
    if (result.status === 'submitted') setValues(initialValues)
  }

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-5 sm:grid-cols-2">
      <FormErrorSummary errors={errors} />
      <FormField id="fullName" label="Full name" required error={errors.fullName}>
        <input
          id="fullName"
          name="fullName"
          autoComplete="name"
          required
          aria-required="true"
          value={values.fullName}
          onChange={(e) => update('fullName', e.target.value)}
          className={fieldClass(Boolean(errors.fullName))}
          aria-invalid={Boolean(errors.fullName)}
          aria-describedby={errors.fullName ? 'fullName-error' : undefined}
          placeholder="Your name"
        />
      </FormField>

      <FormField id="email" label="Email" required error={errors.email}>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          aria-required="true"
          value={values.email}
          onChange={(e) => update('email', e.target.value)}
          className={fieldClass(Boolean(errors.email))}
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? 'email-error' : undefined}
          placeholder="you@example.com"
        />
      </FormField>

      <FormField id="phone" label="Phone" hint="Optional">
        <input
          id="phone"
          name="phone"
          type="tel"
          autoComplete="tel"
          value={values.phone}
          onChange={(e) => update('phone', e.target.value)}
          className={fieldClass(false)}
          placeholder="+232 ..."
        />
      </FormField>

      <FormField id="subject" label="Subject" required error={errors.subject}>
        <select
          id="subject"
          name="subject"
          required
          aria-required="true"
          value={values.subject}
          onChange={(e) => update('subject', e.target.value)}
          className={fieldClass(Boolean(errors.subject))}
          aria-invalid={Boolean(errors.subject)}
          aria-describedby={errors.subject ? 'subject-error' : undefined}
        >
          {contact.subjects.map((subject) => (
            <option key={subject} value={subject}>{subject}</option>
          ))}
        </select>
      </FormField>

      <div className="sm:col-span-2">
        <FormField id="message" label="Message" required error={errors.message}>
          <textarea
            id="message"
            name="message"
            rows={6}
            required
            aria-required="true"
            value={values.message}
            onChange={(e) => update('message', e.target.value)}
            className={fieldClass(Boolean(errors.message))}
            aria-invalid={Boolean(errors.message)}
            aria-describedby={errors.message ? 'message-error' : undefined}
            placeholder="Tell us what you need, what you are trying to achieve and any timing that matters."
          />
        </FormField>
      </div>

      <div className="sm:col-span-2">
        <div className="flex flex-wrap items-center gap-4">
          <button type="submit" className="btn-primary" disabled={submitting} aria-busy={submitting}>
            {submitting ? '[ PREPARING… ]' : '[ PREPARE MESSAGE ]'}
          </button>
          <p className="max-w-md text-xs leading-relaxed text-[var(--muted)]">
            {outcome?.status === 'submitted'
              ? 'This form is connected to a submission endpoint.'
              : company.email
                ? 'This form opens your email app. Nothing is sent automatically.'
                : 'This form opens WhatsApp. Nothing is sent automatically.'}
          </p>
        </div>
        {outcome && (
          <p
            role={outcome.status === 'error' ? 'alert' : 'status'}
            aria-live="polite"
            className={`mt-4 border px-4 py-3 text-sm leading-relaxed ${
              outcome.status === 'error'
                ? 'border-[var(--danger-border)] bg-[rgba(255,180,180,0.08)] text-[var(--danger)]'
                : 'border-[rgba(124,232,255,0.35)] bg-[rgba(124,232,255,0.06)] text-[var(--frost)]'
            }`}
          >
            {outcome.message}
          </p>
        )}
      </div>
    </form>
  )
}
