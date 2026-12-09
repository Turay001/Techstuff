import fs from 'node:fs'
import path from 'node:path'

const configPath = path.join(import.meta.dirname, '..', 'shared', 'contact-requests.json')

/**
 * Shared journey definitions for the service, academy and partnership
 * request flows. The same file is imported by the browser so labels,
 * conditional questions and option ids cannot drift from server validation.
 */
export const journeyCatalog = JSON.parse(fs.readFileSync(configPath, 'utf8'))

export const journeyIds = Object.keys(journeyCatalog.journeys)
export const journeyIdSet = new Set(journeyIds)
export const contactAttachmentConfig = journeyCatalog.attachments
export const contactStatuses = journeyCatalog.statuses ?? []
export const contactStatusIdSet = new Set(contactStatuses.map((status) => status.id))

export function contactStatusLabel(id) {
  return contactStatuses.find((status) => status.id === id)?.label ?? String(id ?? '')
}

export function getJourney(id) {
  return journeyCatalog.journeys[id] ?? null
}

/** Every field in a journey, flattened across its steps. */
export function journeyFields(journey) {
  return journey.steps.flatMap((step) =>
    step.fields.map((field) => ({ ...field, stepId: step.id })),
  )
}

export function journeyField(journey, fieldId) {
  return journeyFields(journey).find((field) => field.id === fieldId) ?? null
}

/**
 * Conditional fields are shown only when their controlling field has one of
 * the listed values. Arrays (checkbox groups) match when any value is listed.
 */
export function isFieldVisible(field, values) {
  const rule = field.showIf
  if (!rule) return true
  const current = values?.[rule.field]
  if (Array.isArray(current)) return current.some((value) => rule.in.includes(value))
  return typeof current === 'string' && rule.in.includes(current)
}

export function visibleFields(journey, values) {
  return journeyFields(journey).filter((field) => isFieldVisible(field, values))
}

export function fieldStepIndex(journey, fieldId) {
  return journey.steps.findIndex((step) => step.fields.some((field) => field.id === fieldId))
}

export function optionLabel(field, id) {
  return field?.options?.find((option) => option.id === id)?.label ?? id
}

/** Human-readable value for a field, used in emails and review screens. */
export function fieldValueLabel(field, value) {
  if (Array.isArray(value)) {
    return value.map((item) => optionLabel(field, item)).filter(Boolean).join(' · ')
  }
  if (!value) return ''
  return field?.options ? optionLabel(field, value) : String(value)
}

/** The option label used in the email subject line, e.g. "Website Development". */
export function subjectLabel(journey, values) {
  const field = journeyField(journey, journey.subjectField)
  if (!field) return ''
  return fieldValueLabel(field, values?.[field.id])
}
