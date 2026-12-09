import crypto from 'node:crypto'
import { removeStoredFile } from './uploads.mjs'

const MAX_PAGE_SIZE = 100

export function generateReferenceNumber() {
  const date = new Date().toISOString().slice(0, 10).replaceAll('-', '')
  return `TS-PR-${date}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`
}

export function mapRequest(row) {
  if (!row) return null
  return {
    id: Number(row.id),
    referenceNumber: row.reference_number,
    clientName: row.client_name,
    organization: row.organization,
    email: row.email,
    phone: row.phone,
    whatsapp: row.whatsapp,
    location: row.location,
    productCategories: JSON.parse(row.product_categories),
    productName: row.product_name,
    productDescription: row.product_description,
    brandPreference: row.brand_preference,
    preferredBrand: row.preferred_brand,
    specifications: row.specifications,
    productContext: JSON.parse(row.product_context || '{}'),
    quantity: Number(row.quantity),
    productCondition: row.product_condition,
    estimatedBudget: row.estimated_budget === null ? null : Number(row.estimated_budget),
    currency: row.currency,
    deliveryTimeline: row.delivery_timeline,
    additionalRequirements: row.additional_requirements,
    contactPreference: row.contact_preference,
    status: row.status,
    sourcingDetails: row.sourcing_details,
    quotationAmount: row.quotation_amount === null ? null : Number(row.quotation_amount),
    quotationCurrency: row.quotation_currency,
    quotationNotes: row.quotation_notes,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

export class RequestError extends Error {
  constructor(message, { status = 400, fields } = {}) {
    super(message)
    this.status = status
    this.fields = fields
  }
}

export function createProductRequest(db, values, { submissionKey, consentAt, source = 'website' }) {
  if (!/^[a-zA-Z0-9-]{16,100}$/.test(String(submissionKey ?? ''))) {
    throw new RequestError('The submission could not be verified. Refresh the page and try again.', {
      fields: { form: 'Invalid submission key.' },
    })
  }

  const existing = db
    .prepare('SELECT * FROM product_requests WHERE submission_key = ?')
    .get(submissionKey)
  if (existing) return { request: mapRequest(existing), duplicate: true }

  const now = new Date().toISOString()
  db.exec('BEGIN IMMEDIATE;')
  try {
    let attachments = []
    if (values.attachmentIds.length > 0) {
      const placeholders = values.attachmentIds.map(() => '?').join(', ')
      attachments = db
        .prepare(
          `SELECT * FROM request_attachments
           WHERE id IN (${placeholders}) AND draft_token = ? AND request_id IS NULL`,
        )
        .all(...values.attachmentIds, values.draftToken)
      if (attachments.length !== values.attachmentIds.length) {
        throw new RequestError(
          'One or more attachments could not be verified. Remove them and upload the files again.',
          { status: 422, fields: { attachmentIds: 'Attachment session mismatch.' } },
        )
      }
    }

    const result = db
      .prepare(
        `INSERT INTO product_requests (
          reference_number, client_name, organization, email, phone, whatsapp, location,
          product_categories, product_name, product_description, brand_preference, preferred_brand,
          specifications, product_context, quantity, product_condition, estimated_budget, currency,
          delivery_timeline, additional_requirements, contact_preference, consent_at,
          submission_key, source, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(
        generateReferenceNumber(),
        values.clientName,
        values.organization,
        values.email,
        values.phone,
        values.whatsapp,
        values.location,
        JSON.stringify(values.productCategories),
        values.productName,
        values.productDescription,
        values.brandPreference,
        values.preferredBrand,
        values.specifications,
        JSON.stringify(values.productContext),
        values.quantity,
        values.productCondition,
        values.estimatedBudget,
        values.currency,
        values.deliveryTimeline,
        values.additionalRequirements,
        values.contactPreference,
        consentAt,
        submissionKey,
        source,
        now,
        now,
      )

    const requestId = Number(result.lastInsertRowid)
    for (const attachment of attachments) {
      db.prepare('UPDATE request_attachments SET request_id = ? WHERE id = ?').run(
        requestId,
        attachment.id,
      )
    }

    db.prepare(
      `INSERT INTO status_events (request_id, from_status, to_status, note, changed_by, changed_by_name, created_at)
       VALUES (?, NULL, 'new', 'Request received through the website.', NULL, 'System', ?)`,
    ).run(requestId, now)

    db.exec('COMMIT;')
    return { request: mapRequest(db.prepare('SELECT * FROM product_requests WHERE id = ?').get(requestId)), duplicate: false }
  } catch (error) {
    db.exec('ROLLBACK;')
    if (error instanceof RequestError) throw error
    if (String(error?.message ?? '').includes('UNIQUE constraint failed: product_requests.submission_key')) {
      const duplicate = db
        .prepare('SELECT * FROM product_requests WHERE submission_key = ?')
        .get(submissionKey)
      if (duplicate) return { request: mapRequest(duplicate), duplicate: true }
    }
    throw error
  }
}

export function getRequestById(db, id) {
  return db.prepare('SELECT * FROM product_requests WHERE id = ?').get(Number(id))
}

export function getRequestByReference(db, reference) {
  return db.prepare('SELECT * FROM product_requests WHERE reference_number = ?').get(reference)
}

export function listRequests(db, filters = {}) {
  const page = Math.max(1, Number.parseInt(filters.page ?? '1', 10) || 1)
  const pageSize = Math.min(MAX_PAGE_SIZE, Math.max(1, Number.parseInt(filters.pageSize ?? '20', 10) || 20))
  const clauses = []
  const params = []

  const search = String(filters.search ?? '').trim().slice(0, 160)
  if (search) {
    clauses.push('(client_name LIKE ? OR organization LIKE ? OR email LIKE ? OR phone LIKE ? OR reference_number LIKE ? OR product_name LIKE ?)')
    const pattern = `%${search.replace(/[%_]/g, (match) => `\\${match}`)}%`
    params.push(pattern, pattern, pattern, pattern, pattern, pattern)
  }
  if (filters.status) {
    clauses.push('status = ?')
    params.push(String(filters.status))
  }
  if (filters.category) {
    clauses.push('product_categories LIKE ?')
    params.push(`%"${String(filters.category).replace(/["%_]/g, '')}"%`)
  }
  if (filters.from) {
    clauses.push('created_at >= ?')
    params.push(`${String(filters.from).slice(0, 10)}T00:00:00.000Z`)
  }
  if (filters.to) {
    clauses.push('created_at <= ?')
    params.push(`${String(filters.to).slice(0, 10)}T23:59:59.999Z`)
  }

  const where = clauses.length > 0 ? `WHERE ${clauses.join(' AND ')}` : ''
  const total = Number(db.prepare(`SELECT COUNT(*) AS count FROM product_requests ${where}`).get(...params).count)
  const rows = db
    .prepare(
      `SELECT r.*,
        (SELECT COUNT(*) FROM request_attachments a WHERE a.request_id = r.id) AS attachment_count,
        (SELECT COUNT(*) FROM request_notes n WHERE n.request_id = r.id) AS note_count
       FROM product_requests r
       ${where}
       ORDER BY r.created_at DESC
       LIMIT ? OFFSET ?`,
    )
    .all(...params, pageSize, (page - 1) * pageSize)

  return {
    items: rows.map((row) => ({
      ...mapRequest(row),
      attachmentCount: Number(row.attachment_count),
      noteCount: Number(row.note_count),
    })),
    pagination: {
      page,
      pageSize,
      total,
      pages: Math.max(1, Math.ceil(total / pageSize)),
    },
  }
}

export function getRequestDetail(db, id) {
  const row = getRequestById(db, id)
  if (!row) return null
  const attachments = db
    .prepare(
      `SELECT id, original_name, mime_type, size_bytes, created_at
       FROM request_attachments WHERE request_id = ? ORDER BY created_at`,
    )
    .all(row.id)
    .map((attachment) => ({
      id: attachment.id,
      fileName: attachment.original_name,
      mimeType: attachment.mime_type,
      sizeBytes: Number(attachment.size_bytes),
      createdAt: attachment.created_at,
    }))
  const notes = db
    .prepare(
      `SELECT id, author_name, body, created_at FROM request_notes
       WHERE request_id = ? ORDER BY created_at DESC`,
    )
    .all(row.id)
    .map((note) => ({
      id: Number(note.id),
      authorName: note.author_name,
      body: note.body,
      createdAt: note.created_at,
    }))
  const statusHistory = db
    .prepare(
      `SELECT from_status, to_status, note, changed_by_name, created_at
       FROM status_events WHERE request_id = ? ORDER BY created_at DESC`,
    )
    .all(row.id)
    .map((event) => ({
      fromStatus: event.from_status,
      toStatus: event.to_status,
      note: event.note,
      changedByName: event.changed_by_name,
      createdAt: event.created_at,
    }))
  const notifications = db
    .prepare(
      `SELECT channel, recipient, template, status, detail, created_at, sent_at
       FROM notifications WHERE request_id = ? ORDER BY created_at DESC LIMIT 50`,
    )
    .all(row.id)
    .map((notification) => ({
      channel: notification.channel,
      recipient: notification.recipient,
      template: notification.template,
      status: notification.status,
      detail: notification.detail,
      createdAt: notification.created_at,
      sentAt: notification.sent_at,
    }))

  return { request: mapRequest(row), attachments, notes, statusHistory, notifications }
}

export function updateRequest(db, id, values, admin) {
  const existing = getRequestById(db, id)
  if (!existing) return null
  const now = new Date().toISOString()
  const assignments = []
  const params = []
  const allowed = {
    status: 'status',
    sourcingDetails: 'sourcing_details',
    quotationAmount: 'quotation_amount',
    quotationCurrency: 'quotation_currency',
    quotationNotes: 'quotation_notes',
  }
  for (const [key, column] of Object.entries(allowed)) {
    if (values[key] !== undefined) {
      assignments.push(`${column} = ?`)
      params.push(values[key])
    }
  }
  if (assignments.length === 0) return mapRequest(existing)
  assignments.push('updated_at = ?')
  params.push(now, Number(id))

  db.exec('BEGIN IMMEDIATE;')
  try {
    db.prepare(`UPDATE product_requests SET ${assignments.join(', ')} WHERE id = ?`).run(...params)
    const oldStatus = existing.status
    const newStatus = values.status ?? oldStatus
    if (newStatus !== oldStatus) {
      db.prepare(
        `INSERT INTO status_events (request_id, from_status, to_status, note, changed_by, changed_by_name, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
      ).run(
        Number(id),
        oldStatus,
        newStatus,
        values.statusNote || null,
        admin.id,
        admin.name,
        now,
      )
    } else if (values.statusNote) {
      db.prepare(
        `INSERT INTO status_events (request_id, from_status, to_status, note, changed_by, changed_by_name, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
      ).run(Number(id), oldStatus, newStatus, values.statusNote, admin.id, admin.name, now)
    }
    db.exec('COMMIT;')
  } catch (error) {
    db.exec('ROLLBACK;')
    throw error
  }

  return {
    request: mapRequest(getRequestById(db, id)),
    previousStatus: existing.status,
    statusChanged: (values.status ?? existing.status) !== existing.status,
  }
}

export function addRequestNote(db, id, admin, body) {
  const request = getRequestById(db, id)
  if (!request) return null
  const now = new Date().toISOString()
  const result = db
    .prepare(
      `INSERT INTO request_notes (request_id, author_id, author_name, body, created_at)
       VALUES (?, ?, ?, ?, ?)`,
    )
    .run(Number(id), admin.id, admin.name, body, now)
  return {
    id: Number(result.lastInsertRowid),
    authorName: admin.name,
    body,
    createdAt: now,
  }
}

export function deleteDraftAttachment(db, uploadsDir, { id, draftToken }) {
  const attachment = db.prepare('SELECT * FROM request_attachments WHERE id = ?').get(String(id))
  if (!attachment || attachment.request_id !== null || attachment.draft_token !== draftToken) {
    return false
  }
  db.prepare('DELETE FROM request_attachments WHERE id = ?').run(String(id))
  void removeStoredFile(uploadsDir, attachment.stored_name)
  return true
}

export function getAttachment(db, id) {
  return db.prepare('SELECT * FROM request_attachments WHERE id = ?').get(String(id))
}

export function previousStatusHelper(request) {
  return request?.status ?? null
}

export async function cleanupOrphanAttachments(db, uploadsDir) {
  const cutoff = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
  const orphans = db
    .prepare('SELECT * FROM request_attachments WHERE request_id IS NULL AND created_at < ?')
    .all(cutoff)
  for (const orphan of orphans) {
    db.prepare('DELETE FROM request_attachments WHERE id = ?').run(orphan.id)
    await removeStoredFile(uploadsDir, orphan.stored_name)
  }
  return orphans.length
}

export function requestStats(db) {
  const total = Number(db.prepare('SELECT COUNT(*) AS count FROM product_requests').get().count)
  const lastSevenDays = Number(
    db
      .prepare("SELECT COUNT(*) AS count FROM product_requests WHERE created_at >= ?")
      .get(new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()).count,
  )
  const byStatus = {}
  for (const row of db.prepare('SELECT status, COUNT(*) AS count FROM product_requests GROUP BY status').all()) {
    byStatus[row.status] = Number(row.count)
  }
  return {
    total,
    lastSevenDays,
    new: byStatus.new ?? 0,
    awaitingClarification: byStatus['awaiting-clarification'] ?? 0,
    sourcing: byStatus.sourcing ?? 0,
    quotationSent: byStatus['quotation-sent'] ?? 0,
    byStatus,
  }
}
