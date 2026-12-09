import fs from 'node:fs'
import path from 'node:path'

const catalogPath = path.join(import.meta.dirname, '..', 'shared', 'product-request.json')
export const catalog = JSON.parse(fs.readFileSync(catalogPath, 'utf8'))

export const categoryIds = new Set(catalog.categories.map((item) => item.id))
export const conditionIds = new Set(catalog.conditions.map((item) => item.id))
export const timelineIds = new Set(catalog.timelines.map((item) => item.id))
export const contactPreferenceIds = new Set(catalog.contactPreferences.map((item) => item.id))
export const statusIds = new Set(catalog.statuses.map((item) => item.id))
export const currencyIds = new Set(catalog.currencies.map((item) => item.id))

export const LIMITS = {
  clientName: 160,
  organization: 200,
  email: 254,
  phone: 40,
  location: 500,
  productName: 200,
  productDescription: 6000,
  brandPreference: 200,
  preferredBrand: 200,
  specifications: 4000,
  additionalRequirements: 4000,
  sourcingDetails: 6000,
  quotationNotes: 4000,
  note: 4000,
  contextValue: 500,
  attachmentName: 255,
}

const controlCharacters = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g

/** Trims user text, removes control characters and caps its length. */
export function sanitizeText(value, maxLength) {
  if (value === undefined || value === null) return ''
  return String(value)
    .replace(controlCharacters, '')
    .replace(/\r\n/g, '\n')
    .trim()
    .slice(0, maxLength)
}

export function isEmail(value) {
  const email = String(value ?? '').trim()
  return email.length <= LIMITS.email && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)
}

/**
 * Normalises Sierra Leonean and international phone numbers.
 * Local Sierra Leone numbers are converted to +232XXXXXXXX.
 */
export function normalizePhone(value) {
  const raw = String(value ?? '').trim()
  if (!raw || raw.length > LIMITS.phone) return null
  const cleaned = raw.replace(/[\s().-]/g, '')
  if (!/^\+?\d{7,15}$/.test(cleaned)) return null

  let digits = cleaned
  let international = digits.startsWith('+')
  if (international) digits = digits.slice(1)

  let national = null
  if (international && digits.startsWith('232')) national = digits.slice(3)
  else if (!international && digits.startsWith('232') && digits.length === 11) national = digits.slice(3)
  else if (!international && digits.startsWith('0') && digits.length === 9) national = digits.slice(1)
  else if (!international && digits.length === 8) national = digits

  if (national && /^[2-9]\d{7}$/.test(national)) return `+232${national}`
  if (international && /^\d{8,15}$/.test(digits)) return `+${digits}`
  if (!international && digits.length >= 10 && digits.length <= 15) return `+${digits}`
  return null
}

export function normalizeContext(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {}
  const context = {}
  let fields = 0
  for (const [category, entries] of Object.entries(value)) {
    if (!categoryIds.has(category) || !entries || typeof entries !== 'object' || Array.isArray(entries)) continue
    const cleaned = {}
    for (const [key, raw] of Object.entries(entries)) {
      if (fields >= 60) break
      if (!/^[a-z0-9_-]{1,60}$/.test(key)) continue
      const text = sanitizeText(raw, LIMITS.contextValue)
      if (text) {
        cleaned[key] = text
        fields += 1
      }
    }
    if (Object.keys(cleaned).length > 0) context[category] = cleaned
  }
  return context
}

function parseBudget(value) {
  if (value === undefined || value === null || value === '') return { value: null }
  const number = typeof value === 'number' ? value : Number(String(value).replace(/,/g, ''))
  if (!Number.isFinite(number) || number < 0 || number > 1_000_000_000_000) {
    return { error: 'Enter a valid budget amount.' }
  }
  return { value: number }
}

/**
 * Server-side validation for a public product request. It runs after any
 * client validation because browsers can be bypassed.
 */
export function validateProductRequest(payload) {
  const input = payload && typeof payload === 'object' ? payload : {}
  const errors = {}

  const clientName = sanitizeText(input.clientName, LIMITS.clientName)
  if (clientName.length < 2) errors.clientName = 'Enter your full name.'

  const organization = sanitizeText(input.organization, LIMITS.organization)

  const email = sanitizeText(input.email, LIMITS.email).toLowerCase()
  if (!isEmail(email)) errors.email = 'Enter a valid email address.'

  const phone = normalizePhone(input.phone)
  if (!phone) errors.phone = 'Enter a valid phone number, for example +232 76 123456.'

  const whatsappInput = sanitizeText(input.whatsapp, LIMITS.phone)
  const whatsapp = whatsappInput ? normalizePhone(whatsappInput) : null
  if (whatsappInput && !whatsapp) errors.whatsapp = 'Enter a valid WhatsApp number.'

  const location = sanitizeText(input.location, LIMITS.location)
  if (location.length < 3) errors.location = 'Enter a delivery location or address.'

  const categories = Array.isArray(input.productCategories)
    ? [...new Set(input.productCategories.filter((id) => categoryIds.has(id)))]
    : []
  if (categories.length === 0) errors.productCategories = 'Select at least one product category.'

  const productDescription = sanitizeText(input.productDescription, LIMITS.productDescription)
  if (productDescription.length < 10) {
    errors.productDescription = 'Describe what you need in at least 10 characters.'
  }

  const productCondition = conditionIds.has(input.productCondition) ? input.productCondition : ''
  if (!productCondition) errors.productCondition = 'Select a preferred product condition.'

  let quantity = Number(input.quantity ?? 1)
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 100000) {
    errors.quantity = 'Enter a quantity between 1 and 100,000.'
    quantity = 1
  }

  const currency = currencyIds.has(input.currency) ? input.currency : 'NLE'
  const budget = parseBudget(input.estimatedBudget)
  if (budget.error) errors.estimatedBudget = budget.error

  const deliveryTimeline = timelineIds.has(input.deliveryTimeline) ? input.deliveryTimeline : ''

  const contactPreference = contactPreferenceIds.has(input.contactPreference)
    ? input.contactPreference
    : ''
  if (!contactPreference) errors.contactPreference = 'Select a preferred contact method.'

  const attachmentIds = Array.isArray(input.attachmentIds)
    ? [...new Set(input.attachmentIds.filter((id) => typeof id === 'string' && /^[a-f0-9-]{36}$/i.test(id)))]
    : []
  if (attachmentIds.length > catalog.attachments.maxFiles) {
    errors.attachmentIds = `Upload no more than ${catalog.attachments.maxFiles} files.`
  }

  const draftToken = sanitizeText(input.draftToken, 100)
  if (attachmentIds.length > 0 && !/^[a-zA-Z0-9-]{16,100}$/.test(draftToken)) {
    errors.attachmentIds = 'The attachment session expired. Re-upload your files and try again.'
  }

  return {
    values: {
      clientName,
      organization: organization || null,
      email,
      phone,
      whatsapp,
      location,
      productCategories: categories,
      productName: sanitizeText(input.productName, LIMITS.productName) || null,
      productDescription,
      brandPreference: sanitizeText(input.brandPreference, LIMITS.brandPreference) || null,
      preferredBrand: sanitizeText(input.preferredBrand, LIMITS.preferredBrand) || null,
      specifications: sanitizeText(input.specifications, LIMITS.specifications) || null,
      productContext: normalizeContext(input.productContext),
      quantity,
      productCondition,
      estimatedBudget: budget.value,
      currency,
      deliveryTimeline: deliveryTimeline || null,
      additionalRequirements:
        sanitizeText(input.additionalRequirements, LIMITS.additionalRequirements) || null,
      contactPreference,
      attachmentIds,
      draftToken,
    },
    errors,
  }
}

export function validateAdminUpdate(payload) {
  const input = payload && typeof payload === 'object' ? payload : {}
  const errors = {}
  const values = {}

  if (input.status !== undefined) {
    if (!statusIds.has(input.status)) errors.status = 'Choose a valid status.'
    else values.status = input.status
  }

  if (input.sourcingDetails !== undefined) {
    values.sourcingDetails = sanitizeText(input.sourcingDetails, LIMITS.sourcingDetails) || null
  }
  if (input.quotationNotes !== undefined) {
    values.quotationNotes = sanitizeText(input.quotationNotes, LIMITS.quotationNotes) || null
  }
  if (input.quotationAmount !== undefined) {
    if (input.quotationAmount === null || input.quotationAmount === '') {
      values.quotationAmount = null
    } else {
      const number = Number(input.quotationAmount)
      if (!Number.isFinite(number) || number < 0 || number > 1_000_000_000_000) {
        errors.quotationAmount = 'Enter a valid quotation amount.'
      } else {
        values.quotationAmount = number
      }
    }
  }
  if (input.quotationCurrency !== undefined) {
    if (input.quotationCurrency === null || input.quotationCurrency === '') {
      values.quotationCurrency = null
    } else if (!currencyIds.has(input.quotationCurrency)) {
      errors.quotationCurrency = 'Choose a valid quotation currency.'
    } else {
      values.quotationCurrency = input.quotationCurrency
    }
  }
  if (input.statusNote !== undefined) {
    values.statusNote = sanitizeText(input.statusNote, LIMITS.note) || null
  }

  return { values, errors }
}
