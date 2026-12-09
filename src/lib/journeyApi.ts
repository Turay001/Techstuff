import { attachmentConfig } from '../content/journeys'
import type { JourneySubmitResponse, JourneyValues } from './journeyTypes'

export type JourneyAttachmentUpload = {
  id: string
  fileName: string
  mimeType: string
  sizeBytes: number
}

export class JourneyApiError extends Error {
  status: number
  fields: Record<string, string>

  constructor(message: string, status: number, fields: Record<string, string> = {}) {
    super(message)
    this.name = 'JourneyApiError'
    this.status = status
    this.fields = fields
  }
}

async function parseResponse(response: Response) {
  const contentType = response.headers.get('content-type') ?? ''
  if (!contentType.includes('application/json')) {
    if (!response.ok) throw new JourneyApiError('The request desk is not available right now.', response.status)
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
    throw new JourneyApiError(
      'The request desk could not be reached. Check your connection and try again.',
      0,
    )
  }
  const payload = await parseResponse(response)
  if (!response.ok) {
    const error = payload?.error ?? {}
    throw new JourneyApiError(
      error.message || 'The request could not be completed.',
      response.status,
      error.fields ?? {},
    )
  }
  return payload as T
}

export function validateJourneyFile(file: File): string | null {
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

export function uploadJourneyAttachment(
  file: File,
  draftToken: string,
  journey: string,
  onProgress: (progress: number) => void,
): Promise<JourneyAttachmentUpload> {
  return new Promise((resolve, reject) => {
    const request = new XMLHttpRequest()
    const form = new FormData()
    form.append('draftToken', draftToken)
    form.append('journey', journey)
    form.append('files', file)

    request.open('POST', '/api/contact-requests/attachments')
    request.setRequestHeader('Accept', 'application/json')

    request.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress(Math.round((event.loaded / event.total) * 100))
    }

    request.onerror = () => {
      reject(new JourneyApiError('The upload failed. Check your connection and try again.', 0))
    }
    request.onabort = () => reject(new JourneyApiError('The upload was cancelled.', 0))
    request.onload = () => {
      let payload: {
        attachments?: JourneyAttachmentUpload[]
        error?: { message?: string }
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
          new JourneyApiError(
            payload.error?.message || 'The file could not be uploaded.',
            request.status,
          ),
        )
      }
    }

    request.send(form)
  })
}

export async function deleteJourneyAttachment(
  id: string,
  draftToken: string,
  journey: string,
): Promise<void> {
  await apiFetch<{ removed: boolean }>(
    `/api/contact-requests/attachments/${encodeURIComponent(id)}`,
    {
      method: 'DELETE',
      headers: { 'X-Draft-Token': draftToken, 'X-Journey': journey },
    },
  )
}

export async function submitJourneyRequest(payload: {
  journey: string
  values: JourneyValues
  submissionKey: string
  formStartedAt: string
  privacyConsent: boolean
  website: string
}): Promise<JourneySubmitResponse> {
  return apiFetch('/api/contact-requests', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function formatJourneyBudget(amount: number | null, currency: string): string {
  if (amount === null || amount === undefined) return 'Not specified'
  const labels: Record<string, string> = { NLE: 'NLe', USD: 'USD' }
  return `${labels[currency] ?? currency} ${amount.toLocaleString('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`
}
