import {
  contactAttachmentConfig,
  journeyFields,
  optionLabel,
  subjectLabel,
  visibleFields,
} from './journeyConfig.mjs'
import { isEmail, normalizePhone, sanitizeText } from './validation.mjs'

const ATTACHMENT_ID = /^[a-f0-9-]{36}$/i
const DRAFT_TOKEN = /^[a-zA-Z0-9-]{16,100}$/
const SUBMISSION_KEY = /^[a-zA-Z0-9-]{16,100}$/

const fieldLimits = {
  fullName: 160,
  email: 254,
  phone: 40,
  location: 500,
  organization: 200,
  organizationName: 200,
  organizationLocation: 500,
  businessName: 200,
  businessLocation: 500,
  position: 200,
}

function isHttpUrl(value) {
  try {
    const url = new URL(value)
    return url.protocol === 'http:' || url.protocol === 'https:'
  } catch {
    return false
  }
}

function maxLengthFor(field) {
  if (fieldLimits[field.id]) return fieldLimits[field.id]
  if (field.type === 'textarea') return 6000
  if (field.type === 'url') return 1000
  return 500
}

function optionValues(field) {
  return new Set((field.options ?? []).map((option) => option.id))
}

function requiredMessage(field) {
  if (field.type === 'cards' || field.type === 'select') return `Choose ${field.label.toLowerCase()}.`
  if (field.type === 'checkboxes') return `Select at least one option for ${field.label.toLowerCase()}.`
  return `${field.label} is required.`
}

/**
 * Validates one journey field. Returns either { value } or { error }.
 * Conditional fields are only validated when they are visible for the current
 * answers, matching the wizard the visitor sees.
 */
function parseField(field, raw) {
  const type = field.type ?? 'text'

  if (type === 'cards' || type === 'select') {
    const value = sanitizeText(raw, maxLengthFor(field))
    if (!value) return field.required ? { error: requiredMessage(field) } : { value: '' }
    if (!optionValues(field).has(value)) return { error: `Choose a valid ${field.label.toLowerCase()}.` }
    return { value }
  }

  if (type === 'checkboxes') {
    const values = Array.isArray(raw) ? raw : []
    const allowed = optionValues(field)
    const unique = [...new Set(values.map((item) => sanitizeText(item, 120)).filter((item) => allowed.has(item)))]
    if (values.length > 0 && unique.length !== values.length) {
      return { error: `One or more ${field.label.toLowerCase()} selections are not valid.` }
    }
    if (field.required && unique.length === 0) return { error: requiredMessage(field) }
    return { value: unique }
  }

  if (type === 'number') {
    if (raw === undefined || raw === null || raw === '') {
      return field.required ? { error: requiredMessage(field) } : { value: null }
    }
    const number = typeof raw === 'number' ? raw : Number(String(raw).replace(/,/g, ''))
    if (!Number.isFinite(number)) return { error: `Enter a valid number for ${field.label.toLowerCase()}.` }
    if (field.min !== undefined && number < field.min) {
      return { error: `${field.label} must be at least ${field.min}.` }
    }
    if (field.max !== undefined && number > field.max) {
      return { error: `${field.label} must be at most ${field.max}.` }
    }
    return { value: number }
  }

  if (type === 'email') {
    const value = sanitizeText(raw, maxLengthFor(field)).toLowerCase()
    if (!value) return field.required ? { error: 'Enter a valid email address.' } : { value: '' }
    if (!isEmail(value)) return { error: 'Enter a valid email address.' }
    return { value }
  }

  if (type === 'tel') {
    const value = sanitizeText(raw, maxLengthFor(field))
    if (!value) {
      return field.required
        ? { error: 'Enter a valid phone number, for example +232 76 123456.' }
        : { value: '' }
    }
    const phone = normalizePhone(value)
    if (!phone) return { error: 'Enter a valid phone number, for example +232 76 123456.' }
    return { value: phone }
  }

  if (type === 'url') {
    const value = sanitizeText(raw, maxLengthFor(field))
    if (!value) return field.required ? { error: `${field.label} is required.` } : { value: '' }
    if (!isHttpUrl(value)) return { error: 'Enter a full web address starting with http:// or https://.' }
    return { value }
  }

  const value = sanitizeText(raw, maxLengthFor(field))
  if (!value) return field.required ? { error: requiredMessage(field) } : { value: '' }
  if (field.minLength && value.length < field.minLength) {
    return { error: `${field.label} must be at least ${field.minLength} characters.` }
  }
  return { value }
}

function firstValue(fields, ids) {
  for (const id of ids) {
    const value = fields[id]
    if (typeof value === 'string' && value.trim()) return value
  }
  return null
}

/**
 * Server-side validation for the service, academy and partnership journeys.
 * Mirrors the client rules but never trusts the browser.
 */
export function validateJourneyRequest(journey, input) {
  const payload = input && typeof input === 'object' && !Array.isArray(input) ? input : {}
  const fields = {}
  const errors = {}

  for (const field of visibleFields(journey, payload)) {
    const raw = payload[field.id]
    const result = parseField(field, raw)
    if (result.error) errors[field.id] = result.error
    else if (result.value !== null && result.value !== '') fields[field.id] = result.value
  }

  // Re-check the controlling fields so a hidden conditional section cannot
  // make the request look complete while its required parent is missing.
  for (const field of journeyFields(journey)) {
    if (field.required && !(field.id in fields) && !errors[field.id]) {
      const visible = visibleFields(journey, { ...payload, ...fields }).some((item) => item.id === field.id)
      if (visible) errors[field.id] = requiredMessage(field)
    }
  }

  const attachmentIds = Array.isArray(payload.attachmentIds)
    ? [...new Set(payload.attachmentIds.filter((id) => typeof id === 'string' && ATTACHMENT_ID.test(id)))]
    : []
  if (attachmentIds.length > contactAttachmentConfig.maxFiles) {
    errors.attachmentIds = `Upload no more than ${contactAttachmentConfig.maxFiles} files.`
  }

  const draftToken = sanitizeText(payload.draftToken, 100)
  if (attachmentIds.length > 0 && !DRAFT_TOKEN.test(draftToken)) {
    errors.attachmentIds = 'The attachment session expired. Re-upload your files and try again.'
  }

  const fullName = sanitizeText(fields.fullName, 160)
  if (fullName.length < 2) errors.fullName = errors.fullName || 'Enter your full name.'

  const email = sanitizeText(fields.email, 254).toLowerCase()
  if (!isEmail(email)) errors.email = errors.email || 'Enter a valid email address.'

  const phone = normalizePhone(fields.phone)
  if (!phone) errors.phone = errors.phone || 'Enter a valid phone number, for example +232 76 123456.'

  const subject = subjectLabel(journey, fields)
  if (!subject) {
    const subjectField = journey.subjectField
    errors[subjectField] = errors[subjectField] || 'Choose an option to continue.'
  }

  const estimatedBudget =
    typeof fields.estimatedBudget === 'number' && Number.isFinite(fields.estimatedBudget)
      ? fields.estimatedBudget
      : null
  const currency = estimatedBudget === null ? null : sanitizeText(fields.currency, 8) || 'NLE'

  return {
    values: {
      journeyId: journey.id,
      fields,
      fullName,
      organization: firstValue(fields, ['organizationName', 'organisation', 'organization']),
      email,
      phone,
      contactPreference: sanitizeText(fields.contactPreference, 40) || 'email',
      location: firstValue(fields, ['location', 'organizationLocation', 'businessLocation']),
      subject: subject || optionLabel(journeyFields(journey).find((field) => field.id === journey.subjectField), fields[journey.subjectField]) || journey.label,
      estimatedBudget,
      currency,
      timeline: sanitizeText(fields.timeline, 80) || null,
      priority: sanitizeText(fields.priority, 80) || null,
      attachmentIds,
      draftToken,
    },
    errors,
  }
}

export function validSubmissionKey(value) {
  return SUBMISSION_KEY.test(String(value ?? ''))
}

export function validDraftToken(value) {
  return DRAFT_TOKEN.test(String(value ?? ''))
}
