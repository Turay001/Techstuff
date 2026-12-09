import catalog from '../../shared/contact-requests.json'

export type JourneyId = 'service' | 'academy' | 'partnership'

export type JourneyOption = {
  id: string
  label: string
  description?: string
}

export type JourneyCondition = {
  field: string
  in: string[]
}

export type JourneyFieldType =
  | 'text'
  | 'textarea'
  | 'select'
  | 'cards'
  | 'checkboxes'
  | 'number'
  | 'email'
  | 'tel'
  | 'url'

export type JourneyField = {
  id: string
  label: string
  type: JourneyFieldType
  required?: boolean
  options?: JourneyOption[]
  showIf?: JourneyCondition
  placeholder?: string
  hint?: string
  rows?: number
  min?: number
  max?: number
  minLength?: number
  width?: 'half' | 'full'
  autoComplete?: string
  default?: string
}

export type JourneyStep = {
  id: string
  label: string
  description: string
  title: string
  intro?: string
  upload?: boolean
  review?: boolean
  fields: JourneyField[]
}

export type JourneyConfirmation = {
  heading: string
  body: string
  nextSteps: string[]
}

export type JourneyAside = {
  heading: string
  points: string[]
  privacy: string
}

export type Journey = {
  id: JourneyId
  label: string
  eyebrow: string
  title: string
  intro: string
  metaTitle: string
  metaDescription: string
  referencePrefix: string
  subjectPrefix: string
  subjectField: string
  theme: string
  kicker: string
  steps: JourneyStep[]
  confirmation: JourneyConfirmation
  aside: JourneyAside
}

export type ContactStatus = {
  id: string
  label: string
}

type JourneyCatalog = {
  version: number
  attachments: {
    maxFiles: number
    maxFileSizeBytes: number
    allowedExtensions: string[]
    accept: string
  }
  currencies: { id: string; label: string; name: string }[]
  statuses: ContactStatus[]
  journeys: Record<JourneyId, Journey>
}

const typedCatalog = catalog as unknown as JourneyCatalog

export const journeyCatalog = typedCatalog
export const attachmentConfig = typedCatalog.attachments
export const journeyCurrencies = typedCatalog.currencies
export const contactStatuses = typedCatalog.statuses
export const journeys = typedCatalog.journeys
export const journeyList: Journey[] = Object.values(typedCatalog.journeys)

export function getJourney(id: string): Journey | null {
  return (typedCatalog.journeys as Record<string, Journey>)[id] ?? null
}

export function journeyFields(journey: Journey): JourneyField[] {
  return journey.steps.flatMap((step) => step.fields)
}

export function isFieldVisible(field: JourneyField, values: Record<string, unknown>): boolean {
  const rule = field.showIf
  if (!rule) return true
  const current = values[rule.field]
  if (Array.isArray(current)) return current.some((value) => rule.in.includes(String(value)))
  return typeof current === 'string' && rule.in.includes(current)
}

export function visibleFields(journey: Journey, values: Record<string, unknown>): JourneyField[] {
  return journeyFields(journey).filter((field) => isFieldVisible(field, values))
}

export function fieldStepIndex(journey: Journey, fieldId: string): number {
  return journey.steps.findIndex((step) => step.fields.some((field) => field.id === fieldId))
}

export function reviewStepIndex(journey: Journey): number {
  const index = journey.steps.findIndex((step) => step.review)
  return index === -1 ? journey.steps.length - 1 : index
}

export function uploadStepIndex(journey: Journey): number {
  return journey.steps.findIndex((step) => step.upload)
}

export function optionLabel(field: JourneyField | undefined, id: string): string {
  return field?.options?.find((option) => option.id === id)?.label ?? id
}

export function fieldValueLabel(field: JourneyField | undefined, value: unknown): string {
  if (Array.isArray(value)) {
    return value.map((item) => optionLabel(field, String(item))).filter(Boolean).join(' · ')
  }
  if (value === undefined || value === null || value === '') return ''
  if (field?.options) return optionLabel(field, String(value))
  return String(value)
}

export function subjectLabel(journey: Journey, values: Record<string, unknown>): string {
  const field = journeyFields(journey).find((item) => item.id === journey.subjectField)
  if (!field) return ''
  return fieldValueLabel(field, values[field.id])
}

export function contactStatusLabel(id: string): string {
  return typingStatusLabel(id)
}

function typingStatusLabel(id: string): string {
  return contactStatuses.find((status) => status.id === id)?.label ?? id
}

export function currencyLabel(id: string): string {
  return typedCatalog.currencies.find((currency) => currency.id === id)?.label ?? id
}

export const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

/** Accepts Sierra Leone local, +232 and international numbers. */
export function isLikelyPhone(value: string): boolean {
  const cleaned = value.trim().replace(/[\s().-]/g, '')
  if (!cleaned) return false
  if (/^(\+?232|0)?[2-9]\d{7}$/.test(cleaned)) return true
  return /^\+\d{8,15}$/.test(cleaned)
}

export function initialJourneyValues(journey: Journey): Record<string, string | string[]> {
  const values: Record<string, string | string[]> = {}
  for (const field of journeyFields(journey)) {
    if (field.type === 'checkboxes') values[field.id] = []
    else values[field.id] = field.default ?? ''
  }
  return values
}
