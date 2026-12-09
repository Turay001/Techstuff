export type JourneyValues = Record<string, string | string[]>

export type JourneyAttachment = {
  localId: string
  file: File
  fileName: string
  mimeType: string
  sizeBytes: number
  attachmentId?: string
  previewUrl?: string
  progress: number
  status: 'uploading' | 'ready' | 'error'
  error?: string
}

export type JourneySubmission = {
  id: number
  journey: string
  referenceNumber: string
  subject: string
  status: string
  createdAt: string
}

export type EmailDelivery = 'sent' | 'failed' | 'not-configured' | 'duplicate'

export type JourneySubmitResponse = {
  duplicate: boolean
  request: JourneySubmission
  emailDelivery: EmailDelivery
}

export type JourneyDraft = {
  journey: string
  values: JourneyValues
  savedAt: string
}
