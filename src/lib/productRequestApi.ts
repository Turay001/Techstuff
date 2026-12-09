import { attachmentConfig } from '../content/productRequest'

export type UploadedAttachment = {
  id: string
  fileName: string
  mimeType: string
  sizeBytes: number
  aiReviewable: boolean
}

export type AiSuggestions = {
  productName: string | null
  categories: string[]
  brandPreference: string | null
  specifications: string | null
  intendedUse: string | null
  keyRequirements: string[]
  documentSummary: string | null
  confidence: 'low' | 'medium' | 'high'
  uncertaintyNotes: string | null
}

export type ProductRequestPayload = {
  productCategories: string[]
  productName: string
  productDescription: string
  brandPreference: string
  preferredBrand: string
  specifications: string
  productContext: Record<string, Record<string, string>>
  quantity: number
  productCondition: string
  estimatedBudget: number | null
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
  attachmentIds: string[]
  draftToken: string
  submissionKey: string
  formStartedAt: string
  privacyConsent: boolean
  website: string
}

export type SubmittedRequest = {
  id: number
  referenceNumber: string
  status: string
  createdAt: string
}

export class ApiError extends Error {
  status: number
  fields: Record<string, string>
  code?: string

  constructor(message: string, status: number, fields: Record<string, string> = {}, code?: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.fields = fields
    this.code = code
  }
}

async function parseResponse(response: Response) {
  const contentType = response.headers.get('content-type') ?? ''
  if (!contentType.includes('application/json')) {
    if (!response.ok) throw new ApiError('The request desk is not available right now.', response.status)
    return null
  }
  return response.json()
}

async function apiFetch<T>(url: string, init: RequestInit = {}): Promise<T> {
  let response: Response
  try {
    response = await fetch(url, {
      credentials: 'same-origin',
      headers: {
        Accept: 'application/json',
        ...(init.body ? { 'Content-Type': 'application/json' } : {}),
        ...(init.headers ?? {}),
      },
      ...init,
    })
  } catch {
    throw new ApiError(
      'The request desk could not be reached. Check your connection and try again.',
      0,
    )
  }
  const payload = await parseResponse(response)
  if (!response.ok) {
    const error = payload?.error ?? {}
    throw new ApiError(
      error.message || 'The request could not be completed.',
      response.status,
      error.fields ?? {},
      error.code,
    )
  }
  return payload as T
}

export function validateAttachmentFile(file: File): string | null {
  const extension = file.name.split('.').pop()?.toLowerCase() ?? ''
  if (!attachmentConfig.allowedExtensions.includes(extension)) {
    return `${file.name}: unsupported file type. Allowed: PDF, images, Word, Excel, CSV and text files.`
  }
  if (file.size === 0) return `${file.name}: the file is empty.`
  if (file.size > attachmentConfig.maxFileSizeBytes) {
    return `${file.name}: files must be 10 MB or smaller.`
  }
  return null
}

export function uploadAttachment(
  file: File,
  draftToken: string,
  onProgress: (progress: number) => void,
): Promise<UploadedAttachment> {
  return new Promise((resolve, reject) => {
    const request = new XMLHttpRequest()
    const form = new FormData()
    form.append('draftToken', draftToken)
    form.append('files', file)

    request.open('POST', '/api/product-requests/attachments')
    request.setRequestHeader('Accept', 'application/json')

    request.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress(Math.round((event.loaded / event.total) * 100))
    }

    request.onerror = () => {
      reject(new ApiError('The upload failed. Check your connection and try again.', 0))
    }
    request.onabort = () => reject(new ApiError('The upload was cancelled.', 0))
    request.onload = () => {
      let payload: {
        attachments?: UploadedAttachment[]
        error?: { message?: string; code?: string }
      } = {}
      try {
        payload = JSON.parse(request.responseText)
      } catch {
        // Keep the fallback message below.
      }
      if (request.status >= 200 && request.status < 300 && payload.attachments?.[0]) {
        onProgress(100)
        resolve(payload.attachments[0])
      } else {
        reject(
          new ApiError(
            payload.error?.message || 'The file could not be uploaded.',
            request.status,
            {},
            payload.error?.code,
          ),
        )
      }
    }

    request.send(form)
  })
}

export async function deleteAttachment(id: string, draftToken: string): Promise<void> {
  await apiFetch<{ removed: boolean }>(`/api/product-requests/attachments/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: { 'X-Draft-Token': draftToken },
  })
}

export async function extractAttachment(
  attachmentId: string,
  draftToken: string,
): Promise<{ configured: boolean; suggestions: AiSuggestions }> {
  return apiFetch('/api/product-requests/extract', {
    method: 'POST',
    body: JSON.stringify({ attachmentId, draftToken }),
  })
}

export async function submitProductRequest(
  payload: ProductRequestPayload,
): Promise<{ request: SubmittedRequest; duplicate: boolean }> {
  return apiFetch('/api/product-requests', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function formatBudget(amount: number | null, currency: string): string {
  if (amount === null || amount === undefined) return 'Not specified'
  const labels: Record<string, string> = { NLE: 'NLe', USD: 'USD' }
  return `${labels[currency] ?? currency} ${amount.toLocaleString('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`
}
