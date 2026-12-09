export type AdminUser = {
  id: number
  email: string
  name: string
  role: 'admin' | 'staff'
}

export type ProductRequestRecord = {
  id: number
  referenceNumber: string
  clientName: string
  organization: string | null
  email: string
  phone: string
  whatsapp: string | null
  location: string
  productCategories: string[]
  productName: string | null
  productDescription: string
  brandPreference: string | null
  preferredBrand: string | null
  specifications: string | null
  productContext: Record<string, Record<string, string>>
  quantity: number
  productCondition: string
  estimatedBudget: number | null
  currency: string
  deliveryTimeline: string | null
  additionalRequirements: string | null
  contactPreference: string
  status: string
  sourcingDetails: string | null
  quotationAmount: number | null
  quotationCurrency: string | null
  quotationNotes: string | null
  createdAt: string
  updatedAt: string
}

export type AdminRequestListItem = ProductRequestRecord & {
  attachmentCount: number
  noteCount: number
}

export type RequestAttachment = {
  id: string
  fileName: string
  mimeType: string
  sizeBytes: number
  createdAt: string
}

export type RequestNote = {
  id: number
  authorName: string
  body: string
  createdAt: string
}

export type StatusEvent = {
  fromStatus: string | null
  toStatus: string
  note: string | null
  changedByName: string
  createdAt: string
}

export type NotificationRecord = {
  channel: string
  recipient: string | null
  template: string
  status: 'sent' | 'failed' | 'skipped'
  detail: string | null
  createdAt: string
  sentAt: string | null
}

export type RequestDetail = {
  request: ProductRequestRecord
  attachments: RequestAttachment[]
  notes: RequestNote[]
  statusHistory: StatusEvent[]
  notifications: NotificationRecord[]
}

export type RequestStats = {
  total: number
  lastSevenDays: number
  new: number
  awaitingClarification: number
  sourcing: number
  quotationSent: number
  byStatus: Record<string, number>
}

export type Pagination = {
  page: number
  pageSize: number
  total: number
  pages: number
}

export type RequestListResponse = {
  items: AdminRequestListItem[]
  pagination: Pagination
}

export type RequestListFilters = {
  search?: string
  status?: string
  category?: string
  from?: string
  to?: string
  page?: number
  pageSize?: number
}

export type AdminUpdatePayload = {
  status?: string
  statusNote?: string
  sourcingDetails?: string
  quotationAmount?: number | null
  quotationCurrency?: string | null
  quotationNotes?: string
}

export type EnquiryRecord = {
  id: number
  journey: string
  referenceNumber: string
  fullName: string
  organization: string | null
  email: string
  phone: string
  contactPreference: string
  location: string | null
  subject: string
  fields: Record<string, string | string[]>
  estimatedBudget: number | null
  currency: string | null
  timeline: string | null
  priority: string | null
  status: string
  createdAt: string
  updatedAt: string
}

export type AdminEnquiryListItem = EnquiryRecord & {
  attachmentCount: number
  noteCount: number
}

export type EnquiryDetail = {
  request: EnquiryRecord
  attachments: RequestAttachment[]
  notes: RequestNote[]
  statusHistory: StatusEvent[]
  notifications: NotificationRecord[]
}

export type EnquiryStats = {
  total: number
  lastSevenDays: number
  new: number
  byJourney: Record<string, number>
}

export type EnquiryListResponse = {
  items: AdminEnquiryListItem[]
  pagination: Pagination
}

export type EnquiryListFilters = {
  search?: string
  journey?: string
  status?: string
  from?: string
  to?: string
  page?: number
  pageSize?: number
}

export class ApiError extends Error {
  status: number
  fields: Record<string, string>

  constructor(message: string, status: number, fields: Record<string, string> = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.fields = fields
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
    throw new ApiError('The request desk could not be reached. Check your connection and try again.', 0)
  }
  const payload = await parseResponse(response)
  if (!response.ok) {
    const error = payload?.error ?? {}
    throw new ApiError(
      error.message || 'The request could not be completed.',
      response.status,
      error.fields ?? {},
    )
  }
  return payload as T
}

export async function login(email: string, password: string): Promise<AdminUser> {
  const result = await apiFetch<{ admin: AdminUser }>('/api/admin/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  })
  return result.admin
}

export async function logout(): Promise<void> {
  await apiFetch<{ signedOut: boolean }>('/api/admin/logout', { method: 'POST' })
}

export async function getCurrentAdmin(): Promise<AdminUser> {
  const result = await apiFetch<{ admin: AdminUser }>('/api/admin/me')
  return result.admin
}

export async function getStats(): Promise<RequestStats> {
  return apiFetch('/api/admin/stats')
}

export async function listRequests(filters: RequestListFilters = {}): Promise<RequestListResponse> {
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(filters)) {
    if (value === undefined || value === null || value === '') continue
    params.set(key, String(value))
  }
  const query = params.toString()
  return apiFetch(`/api/admin/requests${query ? `?${query}` : ''}`)
}

export async function getRequest(id: string | number): Promise<RequestDetail> {
  return apiFetch(`/api/admin/requests/${encodeURIComponent(String(id))}`)
}

export async function updateRequest(
  id: string | number,
  payload: AdminUpdatePayload,
): Promise<{ request: ProductRequestRecord; statusChanged: boolean }> {
  return apiFetch(`/api/admin/requests/${encodeURIComponent(String(id))}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  })
}

export async function addNote(id: string | number, body: string): Promise<RequestNote> {
  const result = await apiFetch<{ note: RequestNote }>(
    `/api/admin/requests/${encodeURIComponent(String(id))}/notes`,
    {
      method: 'POST',
      body: JSON.stringify({ body }),
    },
  )
  return result.note
}

export function attachmentUrl(requestId: string | number, attachmentId: string, inline = false): string {
  return `/api/admin/requests/${encodeURIComponent(String(requestId))}/attachments/${encodeURIComponent(attachmentId)}${inline ? '?inline=1' : ''}`
}

export async function getEnquiryStats(): Promise<EnquiryStats> {
  return apiFetch('/api/admin/enquiries/stats')
}

export async function listEnquiries(filters: EnquiryListFilters = {}): Promise<EnquiryListResponse> {
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(filters)) {
    if (value === undefined || value === null || value === '') continue
    params.set(key, String(value))
  }
  const query = params.toString()
  return apiFetch(`/api/admin/enquiries${query ? `?${query}` : ''}`)
}

export async function getEnquiry(id: string | number): Promise<EnquiryDetail> {
  return apiFetch(`/api/admin/enquiries/${encodeURIComponent(String(id))}`)
}

export async function updateEnquiryStatus(
  id: string | number,
  payload: { status: string; note?: string },
): Promise<{ request: EnquiryRecord; statusChanged: boolean }> {
  return apiFetch(`/api/admin/enquiries/${encodeURIComponent(String(id))}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  })
}

export async function addEnquiryNote(id: string | number, body: string): Promise<RequestNote> {
  const result = await apiFetch<{ note: RequestNote }>(
    `/api/admin/enquiries/${encodeURIComponent(String(id))}/notes`,
    {
      method: 'POST',
      body: JSON.stringify({ body }),
    },
  )
  return result.note
}

export function enquiryAttachmentUrl(
  requestId: string | number,
  attachmentId: string,
  inline = false,
): string {
  return `/api/admin/enquiries/${encodeURIComponent(String(requestId))}/attachments/${encodeURIComponent(attachmentId)}${inline ? '?inline=1' : ''}`
}

const dateTimeFormatter = new Intl.DateTimeFormat('en-GB', {
  dateStyle: 'medium',
  timeStyle: 'short',
})

export function formatDateTime(value: string | null | undefined): string {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return dateTimeFormatter.format(date)
}

const dateFormatter = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium' })

export function formatDate(value: string | null | undefined): string {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return dateFormatter.format(date)
}
