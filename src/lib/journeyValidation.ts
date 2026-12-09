import {
  emailPattern,
  fieldStepIndex,
  isFieldVisible,
  isLikelyPhone,
  journeyFields,
  reviewStepIndex,
  visibleFields,
  type Journey,
  type JourneyField,
} from '../content/journeys'
import type { JourneyValues } from './journeyTypes'

function requiredMessage(field: JourneyField): string {
  if (field.type === 'cards' || field.type === 'select') {
    return `Choose ${field.label.toLowerCase()}.`
  }
  if (field.type === 'checkboxes') {
    return `Select at least one option for ${field.label.toLowerCase()}.`
  }
  return `${field.label} is required.`
}

export function validateField(field: JourneyField, value: string | string[] | undefined): string | null {
  const type = field.type ?? 'text'

  if (type === 'checkboxes') {
    const values = Array.isArray(value) ? value : []
    if (field.required && values.length === 0) return requiredMessage(field)
    return null
  }

  const text = typeof value === 'string' ? value.trim() : ''

  if (!text) {
    return field.required ? requiredMessage(field) : null
  }

  if (type === 'cards' || type === 'select') {
    if (!field.options?.some((option) => option.id === text)) {
      return `Choose a valid ${field.label.toLowerCase()}.`
    }
    return null
  }

  if (type === 'email' && !emailPattern.test(text)) {
    return 'Enter a valid email address.'
  }

  if (type === 'tel' && !isLikelyPhone(text)) {
    return 'Enter a valid phone number, for example +232 76 123456.'
  }

  if (type === 'url') {
    try {
      const url = new URL(text)
      if (url.protocol !== 'http:' && url.protocol !== 'https:') throw new Error('bad protocol')
    } catch {
      return 'Enter a full web address starting with http:// or https://.'
    }
  }

  if (type === 'number') {
    const number = Number(text.replace(/,/g, ''))
    if (!Number.isFinite(number)) {
      return `Enter a valid number for ${field.label.toLowerCase()}.`
    }
    if (field.min !== undefined && number < field.min) {
      return `${field.label} must be at least ${field.min}.`
    }
    if (field.max !== undefined && number > field.max) {
      return `${field.label} must be at most ${field.max}.`
    }
  }

  if (field.minLength && text.length < field.minLength) {
    return `${field.label} must be at least ${field.minLength} characters.`
  }

  return null
}

/**
 * Validates only the visible fields in one step, so a conditional section
 * that is not relevant to the chosen option can never block the visitor.
 */
export function validateJourneyStep(
  journey: Journey,
  stepIndex: number,
  values: JourneyValues,
): Record<string, string> {
  const step = journey.steps[stepIndex]
  if (!step) return {}
  const errors: Record<string, string> = {}
  for (const field of step.fields) {
    if (!isFieldVisible(field, values)) continue
    const message = validateField(field, values[field.id])
    if (message) errors[field.id] = message
  }
  return errors
}

export function validateJourneyAll(journey: Journey, values: JourneyValues): Record<string, string> {
  const errors: Record<string, string> = {}
  for (const field of visibleFields(journey, values)) {
    const message = validateField(field, values[field.id])
    if (message) errors[field.id] = message
  }

  const subjectField = journeyFields(journey).find((field) => field.id === journey.subjectField)
  if (subjectField && !String(values[journey.subjectField] ?? '').trim()) {
    errors[journey.subjectField] = errors[journey.subjectField] ?? 'Choose an option to continue.'
  }

  return errors
}

/** Maps a field id (including synthetic upload/consent errors) to its step. */
export function journeyStepForField(journey: Journey, fieldId: string): number {
  if (fieldId === 'attachmentIds') {
    const index = journey.steps.findIndex((step) => step.upload)
    return index === -1 ? Math.max(0, reviewStepIndex(journey) - 1) : index
  }
  if (fieldId === 'privacyConsent' || fieldId === 'form') {
    return reviewStepIndex(journey)
  }
  const index = fieldStepIndex(journey, fieldId)
  return index === -1 ? reviewStepIndex(journey) : index
}

/** The serialisable answer object sent to the API. */
export function journeyValuesPayload(values: JourneyValues): Record<string, string | string[]> {
  const payload: Record<string, string | string[]> = {}
  for (const [key, value] of Object.entries(values)) {
    if (Array.isArray(value)) {
      if (value.length > 0) payload[key] = value
      continue
    }
    const trimmed = value.trim()
    if (trimmed) payload[key] = trimmed
  }
  return payload
}
