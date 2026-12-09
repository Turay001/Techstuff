import { company } from '../content/company'

export type EnquiryKind = 'contact' | 'partnership'

export type SubmissionOutcome = {
  status: 'submitted' | 'handoff' | 'error'
  message: string
}

type EnquiryValues = Record<string, string>

const endpoint = import.meta.env.VITE_CONTACT_ENDPOINT?.trim()

function labelForKey(key: string) {
  return key
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, (value) => value.toUpperCase())
}

function formatMessage(kind: EnquiryKind, values: EnquiryValues) {
  const heading = kind === 'partnership' ? 'TechStuff partnership enquiry' : 'TechStuff website enquiry'
  const lines = [heading, '']
  for (const [key, value] of Object.entries(values)) {
    if (value.trim()) lines.push(`${labelForKey(key)}: ${value.trim()}`)
  }
  lines.push('', `Sent from the ${company.name} website.`)
  return lines.join('\n')
}

const fieldLabels: Record<string, string> = {
  fullName: 'Full name',
  email: 'Email',
  subject: 'Subject',
  message: 'Message',
  organizationName: 'Organization name',
  contactName: 'Contact person',
  organizationType: 'Organization type',
  partnershipInterest: 'Partnership interest',
  proposal: 'Proposed collaboration',
}

export function validateEnquiry(values: EnquiryValues, required: readonly string[], emailField: string) {
  const errors: Record<string, string> = {}

  for (const field of required) {
    if (!values[field]?.trim()) {
      errors[field] = `${fieldLabels[field] ?? 'This field'} is required.`
    }
  }

  const email = values[emailField]?.trim()
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors[emailField] = 'Enter a valid email address.'
  }

  return errors
}

/**
 * Submits to a configured endpoint when one exists. With no backend, the
 * visitor is handed off to their email app or WhatsApp. The UI never claims a
 * message was sent when it was only prepared locally.
 */
export async function submitEnquiry(kind: EnquiryKind, values: EnquiryValues): Promise<SubmissionOutcome> {
  const subject =
    kind === 'partnership'
      ? `Partnership enquiry: ${values.organizationName || company.name}`
      : `Website enquiry: ${values.subject || 'General enquiry'}`

  if (endpoint) {
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ kind, subject, ...values }),
      })
      if (!response.ok) throw new Error(`Request failed with ${response.status}`)
      return {
        status: 'submitted',
        message: 'Thank you — your enquiry was submitted successfully.',
      }
    } catch {
      return {
        status: 'error',
        message: 'The form could not be submitted right now. Please contact TechStuff by WhatsApp instead.',
      }
    }
  }

  const message = formatMessage(kind, values)

  if (company.email) {
    window.location.href = `mailto:${company.emailHref}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`
    return {
      status: 'handoff',
      message:
        'Your email app has been opened with the message ready to send. Nothing is submitted to TechStuff until you send it.',
    }
  }

  window.open(`https://wa.me/${company.phone.whatsapp}?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer')
  return {
    status: 'handoff',
    message:
      'WhatsApp has been opened with the message ready to send. Nothing is submitted to TechStuff until you press send.',
  }
}
