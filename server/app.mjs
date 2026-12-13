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
import {
  AI_SESSION_COOKIE,
  applyCompletionCallback,
  applyFailureCallback,
  applyProgressCallback,
  authenticateWorkspace,
  clearAiSessionCookie,
  createAiSession,
  createBuildRequest,
  createWorkspace,
  destroyAiSession,
  getAgent,
  getBuild,
  getWorkspaceFromRequest,
  listBuilds,
  listBuildSteps,
  listMarketplaceAgents,
  listWorkspaceAgents,
  publicWorkspace,
  seedMarketplaceAgents,
  serializeAgent,
  serializeBuild,
  setAiSessionCookie,
  submitBuildToN8n,
  upsertWorkspaceFromNeonAuthUser,
  validateBuildRequest,
  verifySignature,
} from './aiFactory.mjs'
import { getNeonAuthUserFromRequest, verifyNeonAuthToken } from './neonAuth.mjs'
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
  app.use(express.json({
    limit: MAX_JSON_BODY,
    verify(req, _res, buf) {
      req.rawBody = buf.toString('utf8')
    },
  }))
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


  // ---------------------------------------------------------------------------
  // TechStuff AI (marketplace + agent builder + n8n integration)
  // ---------------------------------------------------------------------------
  seedMarketplaceAgents(db);

  function requireAiWorkspace(req, res, next) {
    const ws = getWorkspaceFromRequest(db, req);
    if (!ws) return apiError(res, 401, 'Sign in to continue.');
    req.aiWorkspace = ws;
    next();
  }

  // Public runtime auth config. The Neon Auth base URL is not secret and lets the
  // deployed frontend enable social sign-in even without a build-time VITE_ var.
  app.get('/api/v1/ai/auth/config', (_req, res) => {
    const neonAuthUrl = readEnv('NEON_AUTH_BASE_URL').replace(/\/+$/, '');
    res.json({ neonAuthUrl: neonAuthUrl || null });
  });

  app.post('/api/v1/ai/auth/register', loginLimiter, requireSameOrigin, async (req, res) => {
    try {
      const ws = await createWorkspace(db, req.body || {});
      const session = createAiSession(db, ws, { ip: clientIp(req), userAgent: req.get('user-agent') });
      setAiSessionCookie(res, session.token, { secure: secureCookies });
      res.status(201).json({ workspace: publicWorkspace(ws) });
    } catch (err) {
      return apiError(res, err.status || 500, err.message || 'Could not create account.');
    }
  });

  app.post('/api/v1/ai/auth/login', loginLimiter, requireSameOrigin, async (req, res) => {
    const ws = await authenticateWorkspace(db, req.body || {});
    if (!ws) return apiError(res, 401, 'Invalid email or password.');
    const session = createAiSession(db, ws, { ip: clientIp(req), userAgent: req.get('user-agent') });
    setAiSessionCookie(res, session.token, { secure: secureCookies });
    res.json({ workspace: publicWorkspace(ws) });
  });

  app.post('/api/v1/ai/auth/logout', requireSameOrigin, (req, res) => {
    destroyAiSession(db, req);
    clearAiSessionCookie(res, { secure: secureCookies });
    res.json({ signedOut: true });
  });

  app.get('/api/v1/ai/auth/me', (req, res) => {
    const ws = getWorkspaceFromRequest(db, req);
    if (!ws) return apiError(res, 401, 'Sign in to continue.');
    res.json({ workspace: ws });
  });

  // Neon Auth bridge: verifies Neon Auth JWT (Better Auth) and creates/links a
  // local TechStuff workspace session. Preserves existing accounts/sessions.
  app.post('/api/v1/ai/auth/neon/session', loginLimiter, requireSameOrigin, async (req, res) => {
    try {
      const bearer = String(req.headers.authorization || '').match(/^Bearer\s+(.+)$/i)?.[1]?.trim();
      const token = bearer || String(req.body?.accessToken || req.body?.token || '').trim();
      if (!token) return apiError(res, 401, 'Missing Neon Auth token.');

      const neonUser = await getNeonAuthUserFromRequest({ headers: { authorization: `Bearer ${token}` } });
      if (!neonUser) return apiError(res, 401, 'Invalid or expired Neon Auth session.');
      if (!neonUser.emailVerified) {
        return apiError(res, 403, 'Email verification is required before this account can access the workspace.');
      }

      const workspace = upsertWorkspaceFromNeonAuthUser(db, neonUser);
      const session = createAiSession(db, workspace, {
        ip: req.ip,
        userAgent: req.get('user-agent'),
        authProvider: 'neon_auth',
      });
      setAiSessionCookie(res, session.token, { secure: secureCookies });
      return res.json({ workspace: publicWorkspace(workspace), authProvider: 'neon_auth' });
    } catch (error) {
      const status = Number(error?.status) || 500;
      return apiError(res, status, status === 500 ? 'Could not establish a session.' : error.message);
    }
  });

  app.get('/api/v1/ai/marketplace', (_req, res) => {
    const items = listMarketplaceAgents(db).map(serializeAgent);
    res.json({ items });
  });

  app.get('/api/v1/ai/marketplace/:slug', (req, res) => {
    const row = db.prepare(`SELECT * FROM ai_agents WHERE slug = ? AND visibility = 'marketplace'`).get(req.params.slug);
    if (!row) return apiError(res, 404, 'Agent not found.');
    res.json({ agent: serializeAgent(row) });
  });

  app.get('/api/v1/ai/agents', requireAiWorkspace, (req, res) => {
    res.json({ items: listWorkspaceAgents(db, req.aiWorkspace.id).map(serializeAgent) });
  });

  app.get('/api/v1/ai/agents/:agentId', requireAiWorkspace, (req, res) => {
    const row = getAgent(db, req.aiWorkspace.id, req.params.agentId);
    if (!row || Number(row.workspace_id) !== Number(req.aiWorkspace.id)) return apiError(res, 404, 'Agent not found.');
    const versions = db.prepare('SELECT * FROM ai_agent_versions WHERE agent_id = ? ORDER BY created_at DESC LIMIT 20').all(row.id).map(v => ({
      id: v.id, version: v.version, status: v.status, evaluation: JSON.parse(v.evaluation_json || '{}'), createdAt: v.created_at, sourceBuildId: v.source_build_id
    }));
    res.json({ agent: serializeAgent(row), versions });
  });

  app.post('/api/v1/ai/agents/:agentId/publish', requireAiWorkspace, requireSameOrigin, (req, res) => {
    const row = getAgent(db, req.aiWorkspace.id, req.params.agentId);
    if (!row || Number(row.workspace_id) !== Number(req.aiWorkspace.id)) return apiError(res, 404, 'Agent not found.');
    db.prepare("UPDATE ai_agents SET status='published', updated_at=? WHERE id=?").run(new Date().toISOString(), row.id);
    const updated = getAgent(db, req.aiWorkspace.id, row.id);
    res.json({ agent: serializeAgent(updated) });
  });

  app.post('/api/v1/ai/agents/:agentId/pause', requireAiWorkspace, requireSameOrigin, (req, res) => {
    const row = getAgent(db, req.aiWorkspace.id, req.params.agentId);
    if (!row || Number(row.workspace_id) !== Number(req.aiWorkspace.id)) return apiError(res, 404, 'Agent not found.');
    db.prepare("UPDATE ai_agents SET status='paused', updated_at=? WHERE id=?").run(new Date().toISOString(), row.id);
    res.json({ agent: serializeAgent(getAgent(db, req.aiWorkspace.id, row.id)) });
  });

  app.post('/api/v1/agent-builds', requireAiWorkspace, requireSameOrigin, async (req, res) => {
    const idempotencyKey = sanitizeText(req.get('x-idempotency-key') || req.body?.idempotencyKey, 120);
    const { ok, errors, value } = validateBuildRequest(req.body || {});
    if (!ok) return apiError(res, 422, 'Please correct the highlighted fields.', errors);

    const { build, duplicate } = createBuildRequest(db, req.aiWorkspace.id, value, idempotencyKey);
    if (!duplicate) {
      // Fire-and-forget submission; status is persisted and callbacks update it.
      void submitBuildToN8n(db, build, {
        enabled: readBooleanEnv('N8N_FACTORY_ENABLED', false),
        webhookUrl: readEnv('N8N_AGENT_FACTORY_WEBHOOK_URL'),
        secret: readEnv('N8N_WEBHOOK_SECRET'),
        appOrigin: readEnv('APP_ORIGIN', `${req.protocol}://${req.get('host')}`),
      }).catch((err) => {
        db.prepare("UPDATE ai_agent_build_requests SET status='failed', error_code='SUBMIT_EXCEPTION', error_message=?, updated_at=? WHERE id=?")
          .run(sanitizeText(err?.message, 500), new Date().toISOString(), build.id);
      });
    }
    const fresh = getBuild(db, req.aiWorkspace.id, build.id);
    res.status(duplicate ? 200 : 201).json({ build: serializeBuild(fresh, listBuildSteps(db, fresh.id)), duplicate });
  });

  app.get('/api/v1/agent-builds', requireAiWorkspace, (req, res) => {
    const items = listBuilds(db, req.aiWorkspace.id).map((b) => serializeBuild(b, listBuildSteps(db, b.id)));
    res.json({ items });
  });

  app.get('/api/v1/agent-builds/:buildId', requireAiWorkspace, (req, res) => {
    const build = getBuild(db, req.aiWorkspace.id, req.params.buildId);
    if (!build) return apiError(res, 404, 'Build not found.');
    res.json({ build: serializeBuild(build, listBuildSteps(db, build.id)) });
  });

  // Polling-friendly status endpoint (also used by SSE fallback)
  app.get('/api/v1/agent-builds/:buildId/events', requireAiWorkspace, (req, res) => {
    const build = getBuild(db, req.aiWorkspace.id, req.params.buildId);
    if (!build) return apiError(res, 404, 'Build not found.');
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();
    let closed = false;
    req.on('close', () => { closed = true; });
    const send = () => {
      const b = getBuild(db, req.aiWorkspace.id, req.params.buildId);
      if (!b) return;
      res.write(`event: build\ndata: ${JSON.stringify(serializeBuild(b, listBuildSteps(db, b.id)))}\n\n`);
      if (['completed','failed','cancelled'].includes(b.status)) {
        res.write('event: done\ndata: {}\n\n');
        res.end();
        closed = true;
      }
    };
    send();
    const timer = setInterval(() => { if (closed) { clearInterval(timer); return; } send(); }, 2000);
    req.on('close', () => clearInterval(timer));
  });

  app.post('/api/v1/agent-builds/:buildId/retry', requireAiWorkspace, requireSameOrigin, async (req, res) => {
    const build = getBuild(db, req.aiWorkspace.id, req.params.buildId);
    if (!build) return apiError(res, 404, 'Build not found.');
    if (!['failed','cancelled'].includes(build.status)) return apiError(res, 409, 'Only failed or cancelled builds can be retried.');
    const payload = JSON.parse(build.request_payload_json || '{}');
    const { build: next } = createBuildRequest(db, req.aiWorkspace.id, {
      name: payload.name, description: payload.description, category: payload.category, requirements: payload.requirements,
      targetAudience: payload.target_audience, preferredChannels: payload.preferred_channels, capabilities: payload.capabilities,
      constraints: payload.constraints, knowledgeSources: payload.knowledge_sources,
    }, `retry:${build.id}:${Date.now()}`);
    void submitBuildToN8n(db, next, {
      enabled: readBooleanEnv('N8N_FACTORY_ENABLED', false),
      webhookUrl: readEnv('N8N_AGENT_FACTORY_WEBHOOK_URL'),
      secret: readEnv('N8N_WEBHOOK_SECRET'),
      appOrigin: readEnv('APP_ORIGIN', `${req.protocol}://${req.get('host')}`),
    }).catch(() => {});
    res.status(201).json({ build: serializeBuild(getBuild(db, req.aiWorkspace.id, next.id), listBuildSteps(db, next.id)) });
  });

  app.post('/api/v1/agent-builds/:buildId/cancel', requireAiWorkspace, requireSameOrigin, (req, res) => {
    const build = getBuild(db, req.aiWorkspace.id, req.params.buildId);
    if (!build) return apiError(res, 404, 'Build not found.');
    if (['completed','failed','cancelled'].includes(build.status)) return apiError(res, 409, 'This build can no longer be cancelled.');
    db.prepare("UPDATE ai_agent_build_requests SET status='cancelled', progress_message='Cancelled by user.', updated_at=?, completed_at=? WHERE id=?")
      .run(new Date().toISOString(), new Date().toISOString(), build.id);
    res.json({ build: serializeBuild(getBuild(db, req.aiWorkspace.id, build.id), listBuildSteps(db, build.id)) });
  });

  // n8n callbacks (server-to-server, signed)
  function verifyN8nCallback(req, res) {
    const secret = readEnv('N8N_CALLBACK_SECRET') || readEnv('N8N_WEBHOOK_SECRET');
    const configured = !!(readEnv('N8N_CALLBACK_SECRET') || readEnv('N8N_WEBHOOK_SECRET'));
    if (!configured) {
      // Allow only in explicit local dev mode.
      if (readEnv('NODE_ENV') === 'production') {
        apiError(res, 503, 'Callback secret is not configured.');
        return false;
      }
      return true;
    }
    const sig = req.get('x-techstuff-signature') || req.get('x-signature');
    const raw = req.rawBody || JSON.stringify(req.body || {});
    if (!verifySignature(secret, raw, sig)) {
      apiError(res, 401, 'Invalid callback signature.');
      return false;
    }
    return true;
  }

  app.post('/api/v1/webhooks/n8n/progress', (req, res) => {
    if (!verifyN8nCallback(req, res)) return;
    const result = applyProgressCallback(db, req.body || {});
    if (!result.ok) return apiError(res, 404, result.error || 'Not found');
    res.json({ received: true, duplicate: !!result.duplicate, ignored: !!result.ignored });
  });

  app.post('/api/v1/webhooks/n8n/completion', (req, res) => {
    if (!verifyN8nCallback(req, res)) return;
    const result = applyCompletionCallback(db, req.body || {});
    if (!result.ok) return apiError(res, 404, result.error || 'Not found');
    res.json({ received: true, duplicate: !!result.duplicate, agentId: result.agentId || null });
  });

  app.post('/api/v1/webhooks/n8n/failure', (req, res) => {
    if (!verifyN8nCallback(req, res)) return;
    const result = applyFailureCallback(db, req.body || {});
    if (!result.ok) return apiError(res, 404, result.error || 'Not found');
    res.json({ received: true, duplicate: !!result.duplicate });
  });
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
