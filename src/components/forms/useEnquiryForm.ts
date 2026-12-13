import { useState, type FormEvent } from 'react'
import { submitEnquiry, validateEnquiry, type EnquiryKind, type SubmissionOutcome } from '../../lib/enquiry'

/**
 * Shared state, validation and submission logic for the short enquiry forms
 * (contact and partnership). Keeping it here means both forms behave the same
 * way and fixes only need to be made once.
 */
export function useEnquiryForm<T extends Record<string, string>>({
  initialValues,
  requiredFields,
  kind,
}: {
  initialValues: T
  requiredFields: readonly (keyof T & string)[]
  kind: EnquiryKind
}) {
  const [values, setValues] = useState<T>(initialValues)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [outcome, setOutcome] = useState<SubmissionOutcome | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const update = (field: keyof T & string, value: string) => {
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
    const result = await submitEnquiry(kind, values)
    setOutcome(result)
    setSubmitting(false)
    if (result.status === 'submitted') setValues(initialValues)
  }

  return { values, errors, outcome, submitting, update, onSubmit }
}
