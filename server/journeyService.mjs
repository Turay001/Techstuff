import crypto from 'node:crypto'
import { removeStoredFile } from './uploads.mjs'

const MAX_PAGE_SIZE = 100

export function generateJourneyReference(prefix) {
  const date = new Date().toISOString().slice(0, 10).replaceAll('-', '')
  return `${prefix}-${date}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`
}

export function mapContactRequest(row) {
  if (!row) return null
  return {
    id: Number(row.id),
    journey: row.journey,
    referenceNumber: row.reference_number,
    fullName: row.full_name,
    organization: row.organization,
    email: row.email,
    phone: row.phone,
    contactPreference: row.contact_preference,
    location: row.location,
    subject: row.subject,
    fields: JSON.parse(row.values_json || '{}'),
    estimatedBudget: row.estimated_budget === null ? null : Number(row.estimated_budget),
    currency: row.currency,
    timeline: row.timeline,
    priority: row.priority,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

export class JourneyRequestError extends Error {
  constructor(message, { status = 400, fields } = {}) {
    super(message)
    this.status = status
    this.fields = fields
  }
}

export function createContactRequest(db, journey, values, { submissionKey, consentAt, source = 'website' }) {
  if (!/^[a-zA-Z0-9-]{16,100}$/.test(String(submissionKey ?? ''))) {
    throw new JourneyRequestError('The submission could not be verified. Refresh the page and try again.', {
      fields: { form: 'Invalid submission key.' },
    })
  }

  const existing = db
    .prepare('SELECT * FROM contact_requests WHERE submission_key = ?')
    .get(submissionKey)
  if (existing) return { request: mapContactRequest(existing), duplicate: true }

  const now = new Date().toISOString()
  db.exec('BEGIN IMMEDIATE;')
  try {
    let attachments = []
    if (values.attachmentIds.length > 0) {
      const placeholders = values.attachmentIds.map(() => '?').join(', ')
      attachments = db
        .prepare(
          `SELECT * FROM contact_request_attachments
           WHERE id IN (${placeholders}) AND draft_token = ? AND journey = ? AND request_id IS NULL`,
        )
        .all(...values.attachmentIds, values.draftToken, journey.id)
      if (attachments.length !== values.attachmentIds.length) {
        throw new JourneyRequestError(
          'One or more attachments could not be verified. Remove them and upload the files again.',
          { status: 422, fields: { attachmentIds: 'Attachment session mismatch.' } },
        )
      }
    }

    const result = db
      .prepare(
        `INSERT INTO contact_requests (
          journey, reference_number, full_name, organization, email, phone,
          contact_preference, location, subject, values_json, estimated_budget,
          currency, timeline, priority, consent_at, submission_key, source,
          created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(
        journey.id,
        generateJourneyReference(journey.referencePrefix),
        values.fullName,
        values.organization,
        values.email,
        values.phone,
        values.contactPreference,
        values.location,
        values.subject,
        JSON.stringify(values.fields),
        values.estimatedBudget,
        values.currency,
        values.timeline,
        values.priority,
        consentAt,
        submissionKey,
        source,
        now,
        now,
      )

    const requestId = Number(result.lastInsertRowid)
    for (const attachment of attachments) {
      db.prepare('UPDATE contact_request_attachments SET request_id = ? WHERE id = ?').run(
        requestId,
        attachment.id,
      )
    }
    db.prepare(
      `INSERT INTO contact_request_status_events
         (request_id, from_status, to_status, note, changed_by, changed_by_name, created_at)
       VALUES (?, NULL, 'new', 'Enquiry received through the website.', NULL, 'System', ?)`,
    ).run(requestId, now)

    db.exec('COMMIT;')
    return {
      request: mapContactRequest(db.prepare('SELECT * FROM contact_requests WHERE id = ?').get(requestId)),
      duplicate: false,
    }
  } catch (error) {
    db.exec('ROLLBACK;')
    if (error instanceof JourneyRequestError) throw error
    if (String(error?.message ?? '').includes('UNIQUE constraint failed: contact_requests.submission_key')) {
      const duplicate = db
        .prepare('SELECT * FROM contact_requests WHERE submission_key = ?')
        .get(submissionKey)
      if (duplicate) return { request: mapContactRequest(duplicate), duplicate: true }
    }
    throw error
  }
}

export function listContactRequests(db, filters = {}) {
  const page = Math.max(1, Number.parseInt(filters.page ?? '1', 10) || 1)
  const pageSize = Math.min(
    MAX_PAGE_SIZE,
    Math.max(1, Number.parseInt(filters.pageSize ?? '20', 10) || 20),
  )
  const clauses = []
  const params = []

  const search = String(filters.search ?? '').trim().slice(0, 160)
  if (search) {
    clauses.push(
      '(full_name LIKE ? OR organization LIKE ? OR email LIKE ? OR phone LIKE ? OR reference_number LIKE ? OR subject LIKE ?)',
    )
    const pattern = `%${search.replace(/[%_]/g, (match) => `\\${match}`)}%`
    params.push(pattern, pattern, pattern, pattern, pattern, pattern)
  }
  if (filters.journey) {
    clauses.push('journey = ?')
    params.push(String(filters.journey))
  }
  if (filters.status) {
    clauses.push('status = ?')
    params.push(String(filters.status))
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
  const total = Number(
    db.prepare(`SELECT COUNT(*) AS count FROM contact_requests ${where}`).get(...params).count,
  )
  const rows = db
    .prepare(
      `SELECT r.*,
        (SELECT COUNT(*) FROM contact_request_attachments a WHERE a.request_id = r.id) AS attachment_count,
        (SELECT COUNT(*) FROM contact_request_notes n WHERE n.request_id = r.id) AS note_count
       FROM contact_requests r
       ${where}
       ORDER BY r.created_at DESC
       LIMIT ? OFFSET ?`,
    )
    .all(...params, pageSize, (page - 1) * pageSize)

  return {
    items: rows.map((row) => ({
      ...mapContactRequest(row),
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

export function getContactRequestDetail(db, id) {
  const row = db.prepare('SELECT * FROM contact_requests WHERE id = ?').get(Number(id))
  if (!row) return null

  const attachments = db
    .prepare(
      `SELECT id, original_name, mime_type, size_bytes, created_at
       FROM contact_request_attachments WHERE request_id = ? ORDER BY created_at`,
    )
    .all(row.id)
    .map((attachment) => ({
      id: attachment.id,
      fileName: attachment.original_name,
      mimeType: attachment.mime_type,
      sizeBytes: Number(attachment.size_bytes),
      createdAt: attachment.created_at,
    }))

  const notifications = db
    .prepare(
      `SELECT channel, recipient, template, status, detail, created_at, sent_at
       FROM contact_request_notifications WHERE request_id = ? ORDER BY created_at DESC LIMIT 50`,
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

  const notes = db
    .prepare(
      `SELECT id, author_name, body, created_at FROM contact_request_notes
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
       FROM contact_request_status_events WHERE request_id = ? ORDER BY created_at DESC`,
    )
    .all(row.id)
    .map((event) => ({
      fromStatus: event.from_status,
      toStatus: event.to_status,
      note: event.note,
      changedByName: event.changed_by_name,
      createdAt: event.created_at,
    }))

  return { request: mapContactRequest(row), attachments, notes, statusHistory, notifications }
}

export function updateContactRequestStatus(db, id, { status, note }, admin) {
  const existing = db.prepare('SELECT * FROM contact_requests WHERE id = ?').get(Number(id))
  if (!existing) return null
  const now = new Date().toISOString()
  const nextStatus = status ?? existing.status
  db.exec('BEGIN IMMEDIATE;')
  try {
    db.prepare('UPDATE contact_requests SET status = ?, updated_at = ? WHERE id = ?').run(
      nextStatus,
      now,
      Number(id),
    )
    if (nextStatus !== existing.status) {
      db.prepare(
        `INSERT INTO contact_request_status_events
           (request_id, from_status, to_status, note, changed_by, changed_by_name, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
      ).run(Number(id), existing.status, nextStatus, note || null, admin.id, admin.name, now)
    } else if (note) {
      db.prepare(
        `INSERT INTO contact_request_status_events
           (request_id, from_status, to_status, note, changed_by, changed_by_name, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
      ).run(Number(id), existing.status, nextStatus, note, admin.id, admin.name, now)
    }
    db.exec('COMMIT;')
  } catch (error) {
    db.exec('ROLLBACK;')
    throw error
  }
  return {
    request: mapContactRequest(db.prepare('SELECT * FROM contact_requests WHERE id = ?').get(Number(id))),
    previousStatus: existing.status,
    statusChanged: nextStatus !== existing.status,
  }
}

export function addContactRequestNote(db, id, admin, body) {
  const request = db.prepare('SELECT id FROM contact_requests WHERE id = ?').get(Number(id))
  if (!request) return null
  const now = new Date().toISOString()
  const result = db
    .prepare(
      `INSERT INTO contact_request_notes (request_id, author_id, author_name, body, created_at)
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

export function contactRequestStats(db) {
  const total = Number(db.prepare('SELECT COUNT(*) AS count FROM contact_requests').get().count)
  const lastSevenDays = Number(
    db
      .prepare('SELECT COUNT(*) AS count FROM contact_requests WHERE created_at >= ?')
      .get(new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()).count,
  )
  const byJourney = {}
  for (const row of db
    .prepare('SELECT journey, COUNT(*) AS count FROM contact_requests GROUP BY journey')
    .all()) {
    byJourney[row.journey] = Number(row.count)
  }
  return {
    total,
    lastSevenDays,
    new: Number(
      db.prepare("SELECT COUNT(*) AS count FROM contact_requests WHERE status = 'new'").get().count,
    ),
    byJourney,
  }
}

export function deleteDraftContactAttachment(db, uploadsDir, { id, draftToken, journey }) {
  const attachment = db
    .prepare('SELECT * FROM contact_request_attachments WHERE id = ?')
    .get(String(id))
  if (
    !attachment ||
    attachment.request_id !== null ||
    attachment.draft_token !== draftToken ||
    attachment.journey !== journey
  ) {
    return false
  }
  db.prepare('DELETE FROM contact_request_attachments WHERE id = ?').run(String(id))
  void removeStoredFile(uploadsDir, attachment.stored_name)
  return true
}

export function getContactAttachment(db, id) {
  return db.prepare('SELECT * FROM contact_request_attachments WHERE id = ?').get(String(id))
}

export async function cleanupOrphanContactAttachments(db, uploadsDir) {
  const cutoff = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
  const orphans = db
    .prepare('SELECT * FROM contact_request_attachments WHERE request_id IS NULL AND created_at < ?')
    .all(cutoff)
  for (const orphan of orphans) {
    db.prepare('DELETE FROM contact_request_attachments WHERE id = ?').run(orphan.id)
    await removeStoredFile(uploadsDir, orphan.stored_name)
  }
  return orphans.length
}
