export type RequestFormValues = {
  productCategories: string[]
  productName: string
  productDescription: string
  brandPreference: string
  preferredBrand: string
  specifications: string
  productContext: Record<string, Record<string, string>>
  quantity: string
  productCondition: string
  estimatedBudget: string
  currency: string
  deliveryTimeline: string
  additionalRequirements: string
  clientName: string
  organization: string
  phone: string
  whatsapp: string
  email: string
  location: string
  contactPreference: string
}

export const initialRequestFormValues: RequestFormValues = {
  productCategories: [],
  productName: '',
  productDescription: '',
  brandPreference: '',
  preferredBrand: '',
  specifications: '',
  productContext: {},
  quantity: '1',
  productCondition: 'no-preference',
  estimatedBudget: '',
  currency: 'NLE',
  deliveryTimeline: '',
  additionalRequirements: '',
  clientName: '',
  organization: '',
  phone: '',
  whatsapp: '',
  email: '',
  location: '',
  contactPreference: 'whatsapp',
}

export const fieldStep: Record<string, number> = {
  productCategories: 0,
  productName: 0,
  productDescription: 0,
  productCondition: 0,
  quantity: 0,
  brandPreference: 0,
  preferredBrand: 0,
  specifications: 0,
  estimatedBudget: 2,
  currency: 2,
  deliveryTimeline: 2,
  additionalRequirements: 2,
  clientName: 3,
  organization: 3,
  phone: 3,
  whatsapp: 3,
  email: 3,
  location: 3,
  contactPreference: 3,
  privacyConsent: 4,
  attachmentIds: 1,
  form: 0,
}
