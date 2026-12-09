import fs from 'node:fs'
import path from 'node:path'
import express from 'express'
import multer from 'multer'
import {
  clearSessionCookie,
  createSession,
  destroySession,
  ensureBootstrapAdmin,
  getAdminFromRequest,
  pruneSessions,
  setSessionCookie,
  verifyPassword,
} from './auth.mjs'
import { openDatabase } from './db.mjs'
import { readBooleanEnv, readEnv } from './env.mjs'
import {
  cleanupOrphanAttachments,
  createProductRequest,
  deleteDraftAttachment,
  getAttachment,
  getRequestDetail,
  listRequests,
  RequestError,
  requestStats,
  updateRequest,
  addRequestNote,
} from './service.mjs'
import { inspectUpload, removeStoredFile, safeUploadPath, storeUpload } from './uploads.mjs'
import {
  catalog,
  LIMITS,
  sanitizeText,
  validateAdminUpdate,
  validateProductRequest,
} from './validation.mjs'
import { extractProductDetails } from './ai.mjs'
import { notifyJourneyRequest, notifyNewRequest, notifyStatusChange } from './notifications.mjs'
import { contactStatusIdSet, getJourney } from './journeyConfig.mjs'
import {
  addContactRequestNote,
  cleanupOrphanContactAttachments,
  contactRequestStats,
  createContactRequest,
  deleteDraftContactAttachment,
  getContactAttachment,
  getContactRequestDetail,
  JourneyRequestError,
  listContactRequests,
  updateContactRequestStatus,
} from './journeyService.mjs'
import { validDraftToken, validSubmissionKey, validateJourneyRequest } from './journeyValidation.mjs'

const MAX_JSON_BODY = '1mb'

function clientIp(req) {
  return String(req.ip ?? req.socket?.remoteAddress ?? 'unknown')
}

function createRateLimiter({ windowMs, max, prefix }) {
  const hits = new Map()
  const timer = setInterval(() => {
    const now = Date.now()
    for (const [key, values] of hits) {
      const current = values.filter((time) => now - time < windowMs)
      if (current.length === 0) hits.delete(key)
      else hits.set(key, current)
    }
  }, Math.min(windowMs, 60_000))
  timer.unref?.()

  return (req, res, next) => {
    const key = `${prefix}:${clientIp(req)}`
    const now = Date.now()
    const values = (hits.get(key) ?? []).filter((time) => now - time < windowMs)
    if (values.length >= max) {
      const retryAfter = Math.ceil((windowMs - (now - values[0])) / 1000)
      res.setHeader('Retry-After', String(Math.max(1, retryAfter)))
      return res.status(429).json({
        error: { message: 'Too many attempts. Please wait a few minutes and try again.' },
      })
    }
    values.push(now)
    hits.set(key, values)
    next()
  }
}

function apiError(res, status, message, fields) {
  return res.status(status).json({ error: { message, ...(fields ? { fields } : {}) } })
}

function securityHeaders({ production }) {
  return (_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff')
    res.setHeader('X-Frame-Options', 'DENY')
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin')
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()')
    res.setHeader(
      'Content-Security-Policy',
      [
        "default-src 'self'",
        "base-uri 'self'",
        "form-action 'self'",
        "frame-ancestors 'none'",
        "img-src 'self' data: blob:",
        "font-src 'self'",
        "style-src 'self' 'unsafe-inline'",
        "script-src 'self'",
        "connect-src 'self'",
      ].join('; '),
    )
    if (production) res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains')
    next()
  }
}

function attachmentHeaders(res, row, inline) {
  const fallback = String(row.original_name).replace(/[^\w.\- ()]/g, '_').slice(0, 180)
  res.setHeader('Content-Type', row.mime_type)
  res.setHeader(
    'Content-Disposition',
    `${inline ? 'inline' : 'attachment'}; filename="${fallback}"; filename*=UTF-8''${encodeURIComponent(row.original_name)}`,
  )
  res.setHeader('Cache-Control', 'private, no-store')
}

export async function createApp({
  dataDir,
  databaseFile,
  serveStatic = true,
  rootDir = process.cwd(),
  secureCookies = false,
  bootstrapAdmin = null,
  rateLimits: rateLimitOverrides = {},
} = {}) {
  const store = openDatabase({
    dataDir: dataDir || path.join(rootDir, 'data'),
    databaseFile: databaseFile || path.join(dataDir || path.join(rootDir, 'data'), 'techstuff.sqlite'),
  })
  const { db, uploadsDir } = store

  if (bootstrapAdmin) {
    await ensureBootstrapAdmin(db, bootstrapAdmin)
  }
  pruneSessions(db)

  const app = express()
  app.disable('x-powered-by')
  if (readBooleanEnv('TRUST_PROXY', false)) app.set('trust proxy', 1)
  app.use(securityHeaders({ production: readEnv('NODE_ENV') === 'production' }))
  app.use(express.json({ limit: MAX_JSON_BODY }))
  app.use(express.urlencoded({ extended: false, limit: MAX_JSON_BODY }))

  const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
      fileSize: catalog.attachments.maxFileSizeBytes,
      files: catalog.attachments.maxFiles,
      fields: 5,
    },
  })

  const rateLimits = {
    upload: { windowMs: 15 * 60 * 1000, max: 40, ...rateLimitOverrides.upload },
    submit: { windowMs: 15 * 60 * 1000, max: 8, ...rateLimitOverrides.submit },
    extract: { windowMs: 60 * 60 * 1000, max: 15, ...rateLimitOverrides.extract },
    login: { windowMs: 15 * 60 * 1000, max: 12, ...rateLimitOverrides.login },
  }
  const uploadLimiter = createRateLimiter({ ...rateLimits.upload, prefix: 'upload' })
  const submitLimiter = createRateLimiter({ ...rateLimits.submit, prefix: 'submit' })
  const extractLimiter = createRateLimiter({ ...rateLimits.extract, prefix: 'extract' })
  const loginLimiter = createRateLimiter({ ...rateLimits.login, prefix: 'login' })

  function requireAdmin(req, res, next) {
    if (!req.admin) return apiError(res, 401, 'Sign in to continue.')
    next()
  }

  function requireSameOrigin(req, res, next) {
    const origin = req.headers.origin
    if (!origin) return next()
    const configured = readEnv('APP_ORIGIN').replace(/\/+$/, '')
    const allowed = configured || `${req.protocol}://${req.headers.host}`
    if (origin.replace(/\/+$/, '') !== allowed) {
      return apiError(res, 403, 'This request was blocked for security reasons.')
    }
    next()
  }

  app.use('/api/admin', (req, res, next) => {
    req.admin = getAdminFromRequest(db, req)
    next()
  })

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'techstuff-product-requests' })
  })

  app.post(
    '/api/product-requests/attachments',
    uploadLimiter,
    upload.array('files', catalog.attachments.maxFiles),
    async (req, res) => {
      const draftToken = sanitizeText(req.body?.draftToken, 100)
      if (!/^[a-zA-Z0-9-]{16,100}$/.test(draftToken)) {
        return apiError(res, 400, 'The upload session is invalid. Refresh the page and try again.')
      }
      const files = Array.isArray(req.files) ? req.files : []
      if (files.length === 0) return apiError(res, 400, 'Choose at least one file to upload.')
      if (files.length > catalog.attachments.maxFiles) {
        return apiError(res, 400, `Upload no more than ${catalog.attachments.maxFiles} files.`)
      }

      const inspections = files.map((file) => inspectUpload({ buffer: file.buffer, originalName: file.originalname }))
      const invalid = inspections.find((item) => !item.ok)
      if (invalid) return apiError(res, 400, invalid.error)

      const stored = []
      try {
        for (let index = 0; index < files.length; index += 1) {
          const file = files[index]
          const saved = await storeUpload({
            uploadsDir,
            buffer: file.buffer,
            originalName: file.originalname,
            inspection: inspections[index],
          })
          const now = new Date().toISOString()
          db.prepare(
            `INSERT INTO request_attachments
             (id, request_id, draft_token, original_name, stored_name, mime_type, size_bytes, checksum_sha256, created_at)
             VALUES (?, NULL, ?, ?, ?, ?, ?, ?, ?)`,
          ).run(
            saved.id,
            draftToken,
            saved.originalName,
            saved.storedName,
            saved.mimeType,
            saved.sizeBytes,
            saved.checksum,
            now,
          )
          stored.push({
            id: saved.id,
            storedName: saved.storedName,
            fileName: saved.originalName,
            mimeType: saved.mimeType,
            sizeBytes: saved.sizeBytes,
            aiReviewable:
              saved.mimeType.startsWith('image/') ||
              saved.mimeType === 'application/pdf' ||
              saved.mimeType === 'text/plain' ||
              saved.mimeType === 'text/csv',
          })
        }
        res.status(201).json({
          attachments: stored.map(({ storedName: _storedName, ...attachment }) => attachment),
        })
      } catch (error) {
        for (const item of stored) {
          db.prepare('DELETE FROM request_attachments WHERE id = ?').run(item.id)
          await removeStoredFile(uploadsDir, item.storedName)
        }
        throw error
      }
    },
  )

  app.delete('/api/product-requests/attachments/:id', uploadLimiter, (req, res) => {
    const draftToken = sanitizeText(req.get('x-draft-token'), 100)
    if (!/^[a-zA-Z0-9-]{16,100}$/.test(draftToken)) {
      return apiError(res, 400, 'The upload session is invalid.')
    }
    const removed = deleteDraftAttachment(db, uploadsDir, { id: req.params.id, draftToken })
    if (!removed) return apiError(res, 404, 'Attachment not found or already submitted.')
    res.json({ removed: true })
  })

  app.post(
    '/api/contact-requests/attachments',
    uploadLimiter,
    upload.array('files', catalog.attachments.maxFiles),
    async (req, res) => {
      const draftToken = sanitizeText(req.body?.draftToken, 100)
      if (!validDraftToken(draftToken)) {
        return apiError(res, 400, 'The upload session is invalid. Refresh the page and try again.')
      }
      const journey = getJourney(sanitizeText(req.body?.journey, 40))
      if (!journey) return apiError(res, 400, 'Choose a valid request type.')

      const files = Array.isArray(req.files) ? req.files : []
      if (files.length === 0) return apiError(res, 400, 'Choose at least one file to upload.')
      if (files.length > catalog.attachments.maxFiles) {
        return apiError(res, 400, `Upload no more than ${catalog.attachments.maxFiles} files.`)
      }

      const inspections = files.map((file) =>
        inspectUpload({ buffer: file.buffer, originalName: file.originalname }),
      )
      const invalid = inspections.find((item) => !item.ok)
      if (invalid) return apiError(res, 400, invalid.error)

      const stored = []
      const savedItems = []
      try {
        for (let index = 0; index < files.length; index += 1) {
          const file = files[index]
          const saved = await storeUpload({
            uploadsDir,
            buffer: file.buffer,
            originalName: file.originalname,
            inspection: inspections[index],
          })
          const now = new Date().toISOString()
          db.prepare(
            `INSERT INTO contact_request_attachments
             (id, request_id, draft_token, journey, original_name, stored_name, mime_type, size_bytes, checksum_sha256, created_at)
             VALUES (?, NULL, ?, ?, ?, ?, ?, ?, ?, ?)`,
          ).run(
            saved.id,
            draftToken,
            journey.id,
            saved.originalName,
            saved.storedName,
            saved.mimeType,
            saved.sizeBytes,
            saved.checksum,
            now,
          )
          savedItems.push(saved)
          stored.push({
            id: saved.id,
            fileName: saved.originalName,
            mimeType: saved.mimeType,
            sizeBytes: saved.sizeBytes,
          })
        }
        res.status(201).json({ attachments: stored })
      } catch (error) {
        for (const item of savedItems) {
          db.prepare('DELETE FROM contact_request_attachments WHERE id = ?').run(item.id)
          await removeStoredFile(uploadsDir, item.storedName)
        }
        throw error
      }
    },
  )

  app.delete('/api/contact-requests/attachments/:id', uploadLimiter, (req, res) => {
    const draftToken = sanitizeText(req.get('x-draft-token'), 100)
    const journey = getJourney(sanitizeText(req.get('x-journey'), 40))
    if (!validDraftToken(draftToken) || !journey) {
      return apiError(res, 400, 'The upload session is invalid.')
    }
    const removed = deleteDraftContactAttachment(db, uploadsDir, {
      id: req.params.id,
      draftToken,
      journey: journey.id,
    })
    if (!removed) return apiError(res, 404, 'Attachment not found or already submitted.')
    res.json({ removed: true })
  })

  app.post('/api/product-requests/extract', extractLimiter, async (req, res) => {
    const attachmentId = sanitizeText(req.body?.attachmentId, 64)
    const draftToken = sanitizeText(req.body?.draftToken, 100)
    if (!attachmentId || !/^[a-zA-Z0-9-]{16,100}$/.test(draftToken)) {
      return apiError(res, 400, 'Choose an uploaded file to review.')
    }
    const attachment = getAttachment(db, attachmentId)
    if (!attachment || attachment.request_id !== null || attachment.draft_token !== draftToken) {
      return apiError(res, 404, 'Attachment not found for this upload session.')
    }
    try {
      const suggestions = await extractProductDetails({ uploadsDir, attachment })
      res.json({ configured: true, suggestions })
    } catch (error) {
      const status =
        error.code === 'AI_NOT_CONFIGURED' ? 503 : error.code === 'AI_UNSUPPORTED' ? 415 : 502
      res.status(status).json({
        configured: error.code !== 'AI_NOT_CONFIGURED',
        error: { message: error.message, code: error.code || 'AI_FAILED' },
      })
    }
  })

  app.post('/api/product-requests', submitLimiter, async (req, res) => {
    const body = req.body && typeof req.body === 'object' ? req.body : {}

    // Anti-spam: a hidden field that people never see, plus a minimum form dwell time.
    if (sanitizeText(body.website, 200)) {
      return apiError(res, 400, 'This submission could not be verified.')
    }
    const startedAt = Date.parse(body.formStartedAt)
    if (!Number.isFinite(startedAt) || Date.now() - startedAt < 1500) {
      return apiError(res, 400, 'The form was submitted too quickly. Please try again.')
    }
    if (body.privacyConsent !== true) {
      return apiError(res, 422, 'Please agree to the privacy notice before submitting.', {
        privacyConsent: 'Consent is required.',
      })
    }

    const { values, errors } = validateProductRequest(body)
    if (Object.keys(errors).length > 0) {
      return apiError(res, 422, 'Please correct the highlighted fields and try again.', errors)
    }

    const submissionKey = sanitizeText(body.submissionKey, 100)
    try {
      const result = createProductRequest(db, values, {
        submissionKey,
        consentAt: new Date().toISOString(),
      })
      let emailDelivery = 'duplicate'
      if (!result.duplicate) {
        const delivery = await notifyNewRequest(db, result.request).catch(() => ({
          emailDelivery: 'failed',
        }))
        emailDelivery = delivery.emailDelivery
      }
      res.status(result.duplicate ? 200 : 201).json({
        duplicate: result.duplicate,
        request: {
          id: result.request.id,
          referenceNumber: result.request.referenceNumber,
          status: result.request.status,
          createdAt: result.request.createdAt,
        },
        emailDelivery,
      })
    } catch (error) {
      if (error instanceof RequestError) {
        return apiError(res, error.status, error.message, error.fields)
      }
      throw error
    }
  })

  app.post('/api/contact-requests', submitLimiter, async (req, res) => {
    const body = req.body && typeof req.body === 'object' ? req.body : {}
    const journey = getJourney(sanitizeText(body.journey, 40))
    if (!journey) return apiError(res, 400, 'Choose a valid request type.')

    // Anti-spam: a hidden field that people never see, plus a minimum form dwell time.
    if (sanitizeText(body.website, 200)) {
      return apiError(res, 400, 'This submission could not be verified.')
    }
    const startedAt = Date.parse(body.formStartedAt)
    if (!Number.isFinite(startedAt) || Date.now() - startedAt < 1500) {
      return apiError(res, 400, 'The form was submitted too quickly. Please try again.')
    }
    if (body.privacyConsent !== true) {
      return apiError(res, 422, 'Please agree to the privacy notice before submitting.', {
        privacyConsent: 'Consent is required.',
      })
    }

    const { values, errors } = validateJourneyRequest(journey, body.values)
    if (Object.keys(errors).length > 0) {
      return apiError(res, 422, 'Please correct the highlighted fields and try again.', errors)
    }

    const submissionKey = sanitizeText(body.submissionKey, 100)
    if (!validSubmissionKey(submissionKey)) {
      return apiError(res, 422, 'The submission could not be verified. Refresh the page and try again.', {
        form: 'Invalid submission key.',
      })
    }

    try {
      const result = createContactRequest(db, journey, values, {
        submissionKey,
        consentAt: new Date().toISOString(),
      })
      let emailDelivery = 'duplicate'
      if (!result.duplicate) {
        emailDelivery = await notifyJourneyRequest(db, journey, result.request, {
          attachmentCount: values.attachmentIds.length,
        }).catch(() => 'failed')
      }
      res.status(result.duplicate ? 200 : 201).json({
        duplicate: result.duplicate,
        request: {
          id: result.request.id,
          journey: result.request.journey,
          referenceNumber: result.request.referenceNumber,
          subject: result.request.subject,
          status: result.request.status,
          createdAt: result.request.createdAt,
        },
        emailDelivery,
      })
    } catch (error) {
      if (error instanceof JourneyRequestError) {
        return apiError(res, error.status, error.message, error.fields)
      }
      throw error
    }
  })

  app.post('/api/admin/login', loginLimiter, requireSameOrigin, async (req, res) => {
    const email = sanitizeText(req.body?.email, LIMITS.email).toLowerCase()
    const password = String(req.body?.password ?? '')
    if (!email || !password) return apiError(res, 422, 'Enter your email and password.')
    const user = db.prepare('SELECT * FROM admin_users WHERE email = ? AND is_active = 1').get(email)
    if (!user || !(await verifyPassword(password, user.password_hash))) {
      return apiError(res, 401, 'Invalid email or password.')
    }
    const token = createSession(db, user, {
      ip: clientIp(req),
      userAgent: req.get('user-agent'),
    })
    setSessionCookie(res, token, { secure: secureCookies })
    res.json({
      admin: { id: Number(user.id), email: user.email, name: user.name, role: user.role },
    })
  })

  app.post('/api/admin/logout', requireSameOrigin, (req, res) => {
    destroySession(db, req)
    clearSessionCookie(res, { secure: secureCookies })
    res.json({ signedOut: true })
  })

  app.get('/api/admin/me', (req, res) => {
    if (!req.admin) return apiError(res, 401, 'Sign in to continue.')
    res.json({
      admin: { id: req.admin.id, email: req.admin.email, name: req.admin.name, role: req.admin.role },
    })
  })

  app.get('/api/admin/requests', requireAdmin, (req, res) => {
    const result = listRequests(db, req.query)
    res.json(result)
  })

  app.get('/api/admin/stats', requireAdmin, (_req, res) => {
    res.json(requestStats(db))
  })

  app.get('/api/admin/requests/:id', requireAdmin, (req, res) => {
    const detail = getRequestDetail(db, req.params.id)
    if (!detail) return apiError(res, 404, 'Request not found.')
    res.json(detail)
  })

  app.patch('/api/admin/requests/:id', requireAdmin, requireSameOrigin, (req, res) => {
    const { values, errors } = validateAdminUpdate(req.body)
    if (Object.keys(errors).length > 0) {
      return apiError(res, 422, 'Check the highlighted fields.', errors)
    }
    const updated = updateRequest(db, req.params.id, values, req.admin)
    if (!updated) return apiError(res, 404, 'Request not found.')
    if (updated.statusChanged) {
      void notifyStatusChange(db, updated.request, updated.request.status).catch(() => {})
    }
    res.json({
      request: updated.request,
      statusChanged: updated.statusChanged,
    })
  })

  app.post('/api/admin/requests/:id/notes', requireAdmin, requireSameOrigin, (req, res) => {
    const body = sanitizeText(req.body?.body, LIMITS.note)
    if (body.length < 2) return apiError(res, 422, 'Write an internal note first.')
    const note = addRequestNote(db, req.params.id, req.admin, body)
    if (!note) return apiError(res, 404, 'Request not found.')
    res.status(201).json({ note })
  })

  app.get(
    '/api/admin/requests/:requestId/attachments/:attachmentId',
    requireAdmin,
    (req, res, next) => {
      const attachment = getAttachment(db, req.params.attachmentId)
      if (!attachment || String(attachment.request_id) !== String(req.params.requestId)) {
        return apiError(res, 404, 'Attachment not found.')
      }
      let filePath
      try {
        filePath = safeUploadPath(uploadsDir, attachment.stored_name)
        if (!fs.existsSync(filePath)) return apiError(res, 404, 'Attachment file is missing.')
      } catch {
        return apiError(res, 404, 'Attachment not found.')
      }
      const inline = req.query.inline === '1' && String(attachment.mime_type).startsWith('image/')
      attachmentHeaders(res, attachment, inline)
      res.sendFile(filePath, (error) => {
        if (error && !res.headersSent) next(error)
      })
    },
  )

  app.get('/api/admin/enquiries', requireAdmin, (req, res) => {
    const result = listContactRequests(db, req.query)
    res.json(result)
  })

  app.get('/api/admin/enquiries/stats', requireAdmin, (_req, res) => {
    res.json(contactRequestStats(db))
  })

  app.get('/api/admin/enquiries/:id', requireAdmin, (req, res) => {
    const detail = getContactRequestDetail(db, req.params.id)
    if (!detail) return apiError(res, 404, 'Enquiry not found.')
    res.json(detail)
  })

  app.patch('/api/admin/enquiries/:id', requireAdmin, requireSameOrigin, (req, res) => {
    const status = sanitizeText(req.body?.status, 40)
    if (!contactStatusIdSet.has(status)) {
      return apiError(res, 422, 'Choose a valid enquiry status.', {
        status: 'Choose a valid status.',
      })
    }
    const note = sanitizeText(req.body?.note, LIMITS.note)
    const updated = updateContactRequestStatus(
      db,
      req.params.id,
      { status, note },
      req.admin,
    )
    if (!updated) return apiError(res, 404, 'Enquiry not found.')
    res.json({ request: updated.request, statusChanged: updated.statusChanged })
  })

  app.post('/api/admin/enquiries/:id/notes', requireAdmin, requireSameOrigin, (req, res) => {
    const body = sanitizeText(req.body?.body, LIMITS.note)
    if (body.length < 2) return apiError(res, 422, 'Write an internal note first.')
    const note = addContactRequestNote(db, req.params.id, req.admin, body)
    if (!note) return apiError(res, 404, 'Enquiry not found.')
    res.status(201).json({ note })
  })

  app.get(
    '/api/admin/enquiries/:requestId/attachments/:attachmentId',
    requireAdmin,
    (req, res, next) => {
      const attachment = getContactAttachment(db, req.params.attachmentId)
      if (!attachment || String(attachment.request_id) !== String(req.params.requestId)) {
        return apiError(res, 404, 'Attachment not found.')
      }
      let filePath
      try {
        filePath = safeUploadPath(uploadsDir, attachment.stored_name)
        if (!fs.existsSync(filePath)) return apiError(res, 404, 'Attachment file is missing.')
      } catch {
        return apiError(res, 404, 'Attachment not found.')
      }
      const inline = req.query.inline === '1' && String(attachment.mime_type).startsWith('image/')
      attachmentHeaders(res, attachment, inline)
      res.sendFile(filePath, (error) => {
        if (error && !res.headersSent) next(error)
      })
    },
  )

  app.use('/api', (_req, res) => {
    apiError(res, 404, 'API route not found.')
  })

  // Legacy redirects from the static site are preserved when Express serves the build.
  const redirects = {
    '/os-masterclass': '/os-masterclass/',
    '/0s-masterclass': '/os-masterclass/',
    '/academy/os-masterclass': '/os-masterclass/',
    '/divisions': '/services',
    '/projects': '/portfolio',
    '/shop': '/products',
  }
  for (const [from, to] of Object.entries(redirects)) {
    app.get(from, (_req, res) => res.redirect(301, to))
  }
  app.get('/divisions/:slug', (_req, res) => res.redirect(301, '/services'))

  const distDir = path.join(rootDir, 'dist')
  const indexFile = path.join(distDir, 'index.html')
  if (serveStatic && fs.existsSync(indexFile)) {
    app.use(
      express.static(distDir, {
        index: false,
        maxAge: '1h',
        setHeaders(res, filePath) {
          if (filePath.endsWith('index.html')) res.setHeader('Cache-Control', 'no-cache')
          if (/\.(woff2|png|jpg|jpeg|svg|webp)$/i.test(filePath)) {
            res.setHeader('Cache-Control', 'public, max-age=604800, immutable')
          }
        },
      }),
    )
    app.use((req, res, next) => {
      if (req.method !== 'GET' && req.method !== 'HEAD') return next()
      if (!req.accepts('html')) return next()
      res.setHeader('Cache-Control', 'no-cache')
      res.sendFile(indexFile)
    })
  }

  app.use((req, res) => {
    if (req.path.startsWith('/api/')) return apiError(res, 404, 'API route not found.')
    res.status(404).type('text/plain').send('Not found')
  })

  // Multer and JSON parser errors must return JSON, not Express HTML.
  app.use((error, _req, res, _next) => {
    if (error instanceof multer.MulterError) {
      const message =
        error.code === 'LIMIT_FILE_SIZE'
          ? 'Each file must be 10 MB or smaller.'
          : error.code === 'LIMIT_FILE_COUNT'
            ? `Upload no more than ${catalog.attachments.maxFiles} files.`
            : 'The upload could not be processed.'
      return apiError(res, 400, message)
    }
    if (error?.type === 'entity.too.large') {
      return apiError(res, 413, 'The submitted data is too large.')
    }
    console.error('[api]', error instanceof Error ? error.message : error)
    if (res.headersSent) return
    apiError(res, 500, 'Something went wrong. Please try again.')
  })

  const orphanTimer = setInterval(() => {
    void cleanupOrphanAttachments(db, uploadsDir).catch(() => {})
    void cleanupOrphanContactAttachments(db, uploadsDir).catch(() => {})
    pruneSessions(db)
  }, 60 * 60 * 1000)
  orphanTimer.unref?.()

  return {
    app,
    db,
    store,
    close() {
      clearInterval(orphanTimer)
      store.close()
    },
  }
}
