import { contact } from '../../content/contact'
import { FormField } from './FormField'
import { FormErrorSummary } from './FormErrorSummary'
import { fieldClass } from './fieldStyles'
import { useEnquiryForm } from './useEnquiryForm'
import { EnquiryFormFooter } from './EnquiryFormFooter'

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
  const { values, errors, outcome, submitting, update, onSubmit } = useEnquiryForm({
    initialValues,
    requiredFields,
    kind: 'contact',
  })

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

      <EnquiryFormFooter submitting={submitting} outcome={outcome} submitLabel="[ PREPARE MESSAGE ]" />
    </form>
  )
}
