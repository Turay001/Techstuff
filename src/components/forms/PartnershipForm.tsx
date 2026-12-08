import { useState, type FormEvent } from 'react'
import { company } from '../../content/company'
import { partnership } from '../../content/partnerships'
import { submitEnquiry, validateEnquiry, type SubmissionOutcome } from '../../lib/enquiry'
import { FormField } from './FormField'
import { FormErrorSummary } from './FormErrorSummary'
import { fieldClass } from './fieldStyles'

const initialValues = {
  organizationName: '',
  contactName: '',
  email: '',
  phone: '',
  organizationType: partnership.form.organizationTypes[0],
  partnershipInterest: partnership.form.interests[0],
  proposal: '',
  message: '',
}

type Values = typeof initialValues

const requiredFields: (keyof Values)[] = ['organizationName', 'contactName', 'email', 'organizationType', 'partnershipInterest', 'proposal']

export function PartnershipForm() {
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
    const result = await submitEnquiry('partnership', values)
    setOutcome(result)
    setSubmitting(false)
    if (result.status === 'submitted') setValues(initialValues)
  }

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-5 sm:grid-cols-2">
      <FormErrorSummary errors={errors} />
      <FormField id="organizationName" label="Organization name" required error={errors.organizationName}>
        <input
          id="organizationName"
          name="organizationName"
          autoComplete="organization"
          required
          aria-required="true"
          value={values.organizationName}
          onChange={(e) => update('organizationName', e.target.value)}
          className={fieldClass(Boolean(errors.organizationName))}
          aria-invalid={Boolean(errors.organizationName)}
          aria-describedby={errors.organizationName ? 'organizationName-error' : undefined}
          placeholder="Organization"
        />
      </FormField>

      <FormField id="contactName" label="Contact person" required error={errors.contactName}>
        <input
          id="contactName"
          name="contactName"
          autoComplete="name"
          required
          aria-required="true"
          value={values.contactName}
          onChange={(e) => update('contactName', e.target.value)}
          className={fieldClass(Boolean(errors.contactName))}
          aria-invalid={Boolean(errors.contactName)}
          aria-describedby={errors.contactName ? 'contactName-error' : undefined}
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

      <FormField id="organizationType" label="Organization type" required error={errors.organizationType}>
        <select
          id="organizationType"
          name="organizationType"
          required
          aria-required="true"
          value={values.organizationType}
          onChange={(e) => update('organizationType', e.target.value)}
          className={fieldClass(Boolean(errors.organizationType))}
          aria-invalid={Boolean(errors.organizationType)}
          aria-describedby={errors.organizationType ? 'organizationType-error' : undefined}
        >
          {partnership.form.organizationTypes.map((type) => (
            <option key={type} value={type}>{type}</option>
          ))}
        </select>
      </FormField>

      <FormField id="partnershipInterest" label="Partnership interest" required error={errors.partnershipInterest}>
        <select
          id="partnershipInterest"
          name="partnershipInterest"
          required
          aria-required="true"
          value={values.partnershipInterest}
          onChange={(e) => update('partnershipInterest', e.target.value)}
          className={fieldClass(Boolean(errors.partnershipInterest))}
          aria-invalid={Boolean(errors.partnershipInterest)}
          aria-describedby={errors.partnershipInterest ? 'partnershipInterest-error' : undefined}
        >
          {partnership.form.interests.map((interest) => (
            <option key={interest} value={interest}>{interest}</option>
          ))}
        </select>
      </FormField>

      <div className="sm:col-span-2">
        <FormField id="proposal" label="Proposed collaboration" required error={errors.proposal}>
          <textarea
            id="proposal"
            name="proposal"
            rows={4}
            required
            aria-required="true"
            value={values.proposal}
            onChange={(e) => update('proposal', e.target.value)}
            className={fieldClass(Boolean(errors.proposal))}
            aria-invalid={Boolean(errors.proposal)}
            aria-describedby={errors.proposal ? 'proposal-error' : undefined}
            placeholder="What would you like to explore with TechStuff?"
          />
        </FormField>
      </div>

      <div className="sm:col-span-2">
        <FormField id="message" label="Additional message" hint="Optional">
          <textarea
            id="message"
            name="message"
            rows={3}
            value={values.message}
            onChange={(e) => update('message', e.target.value)}
            className={fieldClass(false)}
            placeholder="Anything else we should know?"
          />
        </FormField>
      </div>

      <div className="sm:col-span-2">
        <div className="flex flex-wrap items-center gap-4">
          <button type="submit" className="btn-primary" disabled={submitting} aria-busy={submitting}>
            {submitting ? '[ PREPARING… ]' : '[ PREPARE ENQUIRY ]'}
          </button>
          <p className="max-w-md text-xs leading-relaxed text-[var(--muted)]">
            {company.email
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
