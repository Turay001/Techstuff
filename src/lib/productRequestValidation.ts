import type { RequestFormValues } from './productRequestTypes'

export function isLikelyEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim())
}

/** Accepts Sierra Leone local, +232 and international numbers. */
export function isLikelyPhone(value: string): boolean {
  const cleaned = value.trim().replace(/[\s().-]/g, '')
  if (!cleaned) return false
  if (/^(\+?232|0)?[2-9]\d{7}$/.test(cleaned)) return true
  return /^\+\d{8,15}$/.test(cleaned)
}

export function validateStep(step: number, values: RequestFormValues): Record<string, string> {
  const errors: Record<string, string> = {}

  if (step === 0) {
    if (values.productCategories.length === 0) {
      errors.productCategories = 'Select at least one product category.'
    }
    if (values.productDescription.trim().length < 10) {
      errors.productDescription = 'Describe what you need in at least 10 characters.'
    }
    if (!values.productCondition) errors.productCondition = 'Select a product condition.'
    const quantity = Number(values.quantity)
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 100000) {
      errors.quantity = 'Enter a quantity between 1 and 100,000.'
    }
  }

  if (step === 2 && values.estimatedBudget.trim()) {
    const budget = Number(values.estimatedBudget.replace(/,/g, ''))
    if (!Number.isFinite(budget) || budget < 0) {
      errors.estimatedBudget = 'Enter a valid budget amount, or leave it blank.'
    }
  }

  if (step === 3) {
    if (values.clientName.trim().length < 2) errors.clientName = 'Enter your full name.'
    if (!isLikelyEmail(values.email)) errors.email = 'Enter a valid email address.'
    if (!isLikelyPhone(values.phone)) {
      errors.phone = 'Enter a valid phone number, for example +232 76 123456.'
    }
    if (values.whatsapp.trim() && !isLikelyPhone(values.whatsapp)) {
      errors.whatsapp = 'Enter a valid WhatsApp number.'
    }
    if (values.location.trim().length < 3) errors.location = 'Enter a delivery location or address.'
    if (!values.contactPreference) errors.contactPreference = 'Choose a preferred contact method.'
  }

  return errors
}

export function validateAllSteps(values: RequestFormValues): Record<string, string> {
  return {
    ...validateStep(0, values),
    ...validateStep(2, values),
    ...validateStep(3, values),
  }
}
