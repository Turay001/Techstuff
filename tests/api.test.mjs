import assert from 'node:assert/strict'
import crypto from 'node:crypto'
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { after, before, describe, it } from 'node:test'
import { createAdminUser } from '../server/auth.mjs'
import { createApp } from '../server/app.mjs'

const ADMIN_EMAIL = 'admin@techstuff.test'
const ADMIN_PASSWORD = 'test-admin-password'

let app
let server
let baseUrl
let tempDir
let adminCookie
let firstRequest
let firstReference
let multiRequest

function validPayload(overrides = {}) {
  return {
    clientName: 'Aminata Kamara',
    organization: 'Test Organisation',
    email: 'aminata@example.com',
    phone: '076123456',
    whatsapp: '',
    location: '12 Test Street, Freetown',
    productCategories: ['computers-laptops'],
    productName: 'Dell Latitude laptop',
    productDescription: 'I need a reliable laptop for school work and light design projects.',
    brandPreference: 'Dell',
    preferredBrand: '',
    specifications: '16GB RAM, 512GB SSD',
    productContext: { 'computers-laptops': { ram: '16GB' } },
    quantity: 1,
    productCondition: 'brand-new',
    estimatedBudget: 5000,
    currency: 'NLE',
    deliveryTimeline: 'within-two-weeks',
    additionalRequirements: '',
    contactPreference: 'whatsapp',
    attachmentIds: [],
    draftToken: '',
    submissionKey: crypto.randomUUID(),
    formStartedAt: new Date(Date.now() - 5000).toISOString(),
    privacyConsent: true,
    website: '',
    ...overrides,
  }
}

async function api(pathname, { method = 'GET', body, cookie, headers = {} } = {}, base = baseUrl) {
  const isForm = body instanceof FormData
  const response = await fetch(`${base}${pathname}`, {
    method,
    headers: {
      Accept: 'application/json',
      ...(body && !isForm ? { 'Content-Type': 'application/json' } : {}),
      ...(cookie ? { Cookie: cookie } : {}),
      ...headers,
    },
    body: body === undefined ? undefined : isForm ? body : JSON.stringify(body),
  })
  const text = await response.text()
  let data = null
  if (text) {
    try {
      data = JSON.parse(text)
    } catch {
      data = text
    }
  }
  return { response, data }
}

function cookieFrom(response) {
  const setCookies =
    typeof response.headers.getSetCookie === 'function'
      ? response.headers.getSetCookie()
      : [response.headers.get('set-cookie')].filter(Boolean)
  const match = setCookies.find((value) => value?.startsWith('ts_request_session='))
  return match ? match.split(';')[0] : ''
}

async function uploadFiles(draftToken, files) {
  const form = new FormData()
  form.append('draftToken', draftToken)
  for (const file of files) {
    form.append('files', new Blob([file.bytes], { type: file.type }), file.name)
  }
  return api('/api/product-requests/attachments', { method: 'POST', body: form })
}

async function waitFor(check, { timeout = 4000, interval = 50 } = {}) {
  const startedAt = Date.now()
  while (Date.now() - startedAt < timeout) {
    const value = await check()
    if (value) return value
    await new Promise((resolve) => setTimeout(resolve, interval))
  }
  throw new Error('Timed out waiting for the expected condition.')
}

const pngBytes = new Uint8Array([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44,
  0x52, 0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x01, 0x08, 0x02, 0x00, 0x00, 0x00,
])
const pdfBytes = new TextEncoder().encode('%PDF-1.4\n1 0 obj\n<<>>\nendobj\n')

describe('TechStuff product request API', () => {
  before(async () => {
    // Tests must never send real email, SMS, webhooks or AI requests.
    for (const key of [
      'RESEND_API_KEY',
      'NOTIFICATION_FROM_EMAIL',
      'TWILIO_ACCOUNT_SID',
      'TWILIO_AUTH_TOKEN',
      'TWILIO_FROM_NUMBER',
      'NOTIFICATION_WEBHOOK_URL',
      'ADMIN_NOTIFICATION_EMAILS',
      'OPENAI_API_KEY',
      'OPENAI_MODEL',
      'APP_ORIGIN',
    ]) {
      delete process.env[key]
    }

    tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'techstuff-request-test-'))
    app = await createApp({
      dataDir: tempDir,
      databaseFile: path.join(tempDir, 'test.sqlite'),
      serveStatic: false,
      secureCookies: false,
      rateLimits: {
        upload: { max: 1000 },
        submit: { max: 1000 },
        extract: { max: 1000 },
        login: { max: 1000 },
      },
    })
    await createAdminUser(app.db, {
      email: ADMIN_EMAIL,
      name: 'Test Admin',
      password: ADMIN_PASSWORD,
      role: 'admin',
    })

    server = await new Promise((resolve) => {
      const instance = app.app.listen(0, '127.0.0.1', () => resolve(instance))
    })
    const address = server.address()
    baseUrl = `http://127.0.0.1:${address.port}`
  })

  after(async () => {
    if (server) await new Promise((resolve) => server.close(resolve))
    app?.close()
    if (tempDir) await fs.rm(tempDir, { recursive: true, force: true })
  })

  it('reports a healthy API', async () => {
    const { response, data } = await api('/api/health')
    assert.equal(response.status, 200)
    assert.equal(data.status, 'ok')
  })

  it('rejects invalid, too-fast, honeypot and unconsented submissions', async () => {
    const noConsent = await api('/api/product-requests', {
      method: 'POST',
      body: validPayload({ privacyConsent: false }),
    })
    assert.equal(noConsent.response.status, 422)
    assert.equal(noConsent.data.error.fields.privacyConsent, 'Consent is required.')

    const honeypot = await api('/api/product-requests', {
      method: 'POST',
      body: validPayload({ website: 'https://spam.example' }),
    })
    assert.equal(honeypot.response.status, 400)

    const tooFast = await api('/api/product-requests', {
      method: 'POST',
      body: validPayload({ formStartedAt: new Date().toISOString() }),
    })
    assert.equal(tooFast.response.status, 400)
    assert.match(tooFast.data.error.message, /too quickly/i)

    const invalid = await api('/api/product-requests', {
      method: 'POST',
      body: validPayload({
        clientName: '',
        email: 'not-an-email',
        phone: '123',
        location: '',
        productCategories: [],
        productDescription: 'short',
        quantity: 0,
        contactPreference: 'carrier-pigeon',
        estimatedBudget: -5,
      }),
    })
    assert.equal(invalid.response.status, 422)
    for (const field of [
      'clientName',
      'email',
      'phone',
      'location',
      'productCategories',
      'productDescription',
      'quantity',
      'contactPreference',
      'estimatedBudget',
    ]) {
      assert.ok(invalid.data.error.fields[field], `expected an error for ${field}`)
    }
  })

  it('accepts a request without attachments and de-duplicates the same submission key', async () => {
    const payload = validPayload()
    const created = await api('/api/product-requests', { method: 'POST', body: payload })
    assert.equal(created.response.status, 201)
    assert.equal(created.data.duplicate, false)
    assert.match(created.data.request.referenceNumber, /^TS-PR-\d{8}-[A-F0-9]{6}$/)
    assert.deepEqual(Object.keys(created.data.request).sort(), [
      'createdAt',
      'id',
      'referenceNumber',
      'status',
    ])
    assert.equal(created.data.request.status, 'new')

    firstRequest = created.data.request
    firstReference = created.data.request.referenceNumber

    const duplicate = await api('/api/product-requests', { method: 'POST', body: payload })
    assert.equal(duplicate.response.status, 200)
    assert.equal(duplicate.data.duplicate, true)
    assert.equal(duplicate.data.request.id, firstRequest.id)
    assert.equal(duplicate.data.request.referenceNumber, firstReference)
  })

  it('protects admin routes and rejects invalid credentials and foreign origins', async () => {
    const unauthenticated = await api('/api/admin/requests')
    assert.equal(unauthenticated.response.status, 401)

    const badLogin = await api('/api/admin/login', {
      method: 'POST',
      body: { email: ADMIN_EMAIL, password: 'wrong-password' },
    })
    assert.equal(badLogin.response.status, 401)

    const foreignOrigin = await api('/api/admin/login', {
      method: 'POST',
      headers: { Origin: 'https://evil.example' },
      body: { email: ADMIN_EMAIL, password: ADMIN_PASSWORD },
    })
    assert.equal(foreignOrigin.response.status, 403)

    const login = await api('/api/admin/login', {
      method: 'POST',
      body: { email: ADMIN_EMAIL, password: ADMIN_PASSWORD },
    })
    assert.equal(login.response.status, 200)
    assert.equal(login.data.admin.email, ADMIN_EMAIL)
    adminCookie = cookieFrom(login.response)
    assert.match(adminCookie, /^ts_request_session=/)

    const me = await api('/api/admin/me', { cookie: adminCookie })
    assert.equal(me.response.status, 200)
    assert.equal(me.data.admin.role, 'admin')
  })

  it('lists, searches and reports statistics for submitted requests', async () => {
    const search = await api(
      `/api/admin/requests?search=${encodeURIComponent(firstReference)}&page=1&pageSize=20`,
      { cookie: adminCookie },
    )
    assert.equal(search.response.status, 200)
    assert.equal(search.data.pagination.total, 1)
    assert.equal(search.data.items[0].referenceNumber, firstReference)
    assert.equal(search.data.items[0].attachmentCount, 0)

    const stats = await api('/api/admin/stats', { cookie: adminCookie })
    assert.equal(stats.response.status, 200)
    assert.ok(stats.data.total >= 1)
    assert.ok(stats.data.new >= 1)

    const filtered = await api('/api/admin/requests?status=does-not-exist', {
      cookie: adminCookie,
    })
    assert.equal(filtered.data.pagination.total, 0)
  })

  it('records status changes, sourcing, quotations and internal notes', async () => {
    const detail = await api(`/api/admin/requests/${firstRequest.id}`, { cookie: adminCookie })
    assert.equal(detail.response.status, 200)
    assert.equal(detail.data.request.referenceNumber, firstReference)
    assert.equal(detail.data.attachments.length, 0)
    assert.equal(detail.data.notes.length, 0)

    const update = await api(`/api/admin/requests/${firstRequest.id}`, {
      method: 'PATCH',
      cookie: adminCookie,
      body: {
        status: 'under-review',
        statusNote: 'Checking supplier availability.',
        sourcingDetails: 'Two suppliers can supply the requested specification.',
        quotationAmount: 12500,
        quotationCurrency: 'NLE',
        quotationNotes: 'Quotation valid for seven days.',
      },
    })
    assert.equal(update.response.status, 200)
    assert.equal(update.data.statusChanged, true)
    assert.equal(update.data.request.status, 'under-review')
    assert.equal(update.data.request.quotationAmount, 12500)

    const afterUpdate = await api(`/api/admin/requests/${firstRequest.id}`, {
      cookie: adminCookie,
    })
    assert.equal(afterUpdate.data.request.sourcingDetails, 'Two suppliers can supply the requested specification.')
    assert.equal(afterUpdate.data.request.quotationCurrency, 'NLE')
    assert.equal(afterUpdate.data.statusHistory[0].fromStatus, 'new')
    assert.equal(afterUpdate.data.statusHistory[0].toStatus, 'under-review')
    assert.equal(afterUpdate.data.statusHistory[0].note, 'Checking supplier availability.')

    const notifications = await waitFor(async () => {
      const current = await api(`/api/admin/requests/${firstRequest.id}`, { cookie: adminCookie })
      return current.data.notifications.length > 0 ? current.data.notifications : null
    })
    assert.ok(notifications.some((item) => item.status === 'skipped'))

    const note = await api(`/api/admin/requests/${firstRequest.id}/notes`, {
      method: 'POST',
      cookie: adminCookie,
      body: { body: 'Called the client; she confirmed the delivery address.' },
    })
    assert.equal(note.response.status, 201)
    assert.equal(note.data.note.authorName, 'Test Admin')

    const afterNote = await api(`/api/admin/requests/${firstRequest.id}`, { cookie: adminCookie })
    assert.equal(afterNote.data.notes[0].body, 'Called the client; she confirmed the delivery address.')

    const invalidStatus = await api(`/api/admin/requests/${firstRequest.id}`, {
      method: 'PATCH',
      cookie: adminCookie,
      body: { status: 'not-a-status' },
    })
    assert.equal(invalidStatus.response.status, 422)
    assert.ok(invalidStatus.data.error.fields.status)

    const missing = await api('/api/admin/requests/999999', { cookie: adminCookie })
    assert.equal(missing.response.status, 404)
  })

  it('uploads multiple attachments, submits them and serves them privately', async () => {
    const draftToken = crypto.randomUUID()
    const upload = await uploadFiles(draftToken, [
      { name: 'reference.png', type: 'image/png', bytes: pngBytes },
      { name: 'specification.pdf', type: 'application/pdf', bytes: pdfBytes },
    ])
    assert.equal(upload.response.status, 201)
    assert.equal(upload.data.attachments.length, 2)
    for (const attachment of upload.data.attachments) {
      assert.match(attachment.id, /^[a-f0-9-]{36}$/i)
      assert.equal('storedName' in attachment, false)
      assert.equal(typeof attachment.aiReviewable, 'boolean')
    }

    const submissionKey = crypto.randomUUID()
    const submitted = await api('/api/product-requests', {
      method: 'POST',
      body: validPayload({
        submissionKey,
        draftToken,
        attachmentIds: upload.data.attachments.map((attachment) => attachment.id),
      }),
    })
    assert.equal(submitted.response.status, 201)
    multiRequest = submitted.data.request

    const detail = await api(`/api/admin/requests/${multiRequest.id}`, { cookie: adminCookie })
    assert.equal(detail.response.status, 200)
    assert.equal(detail.data.attachments.length, 2)
    assert.deepEqual(
      detail.data.attachments.map((attachment) => attachment.fileName).sort(),
      ['reference.png', 'specification.pdf'],
    )

    const firstAttachment = detail.data.attachments.find((item) => item.fileName === 'specification.pdf')
    const privateDownload = await fetch(
      `${baseUrl}/api/admin/requests/${multiRequest.id}/attachments/${firstAttachment.id}`,
    )
    assert.equal(privateDownload.status, 401)

    const download = await fetch(
      `${baseUrl}/api/admin/requests/${multiRequest.id}/attachments/${firstAttachment.id}`,
      { headers: { Cookie: adminCookie } },
    )
    assert.equal(download.status, 200)
    assert.equal(download.headers.get('content-type'), 'application/pdf')
    assert.match(download.headers.get('content-disposition') ?? '', /^attachment;/)
    const body = new Uint8Array(await download.arrayBuffer())
    assert.equal(Buffer.from(body.subarray(0, 5)).toString('ascii'), '%PDF-')

    const imageAttachment = detail.data.attachments.find((item) => item.fileName === 'reference.png')
    const inline = await fetch(
      `${baseUrl}/api/admin/requests/${multiRequest.id}/attachments/${imageAttachment.id}?inline=1`,
      { headers: { Cookie: adminCookie } },
    )
    assert.equal(inline.status, 200)
    assert.match(inline.headers.get('content-disposition') ?? '', /^inline;/)

    const wrongRequest = await fetch(
      `${baseUrl}/api/admin/requests/${firstRequest.id}/attachments/${imageAttachment.id}`,
      { headers: { Cookie: adminCookie } },
    )
    assert.equal(wrongRequest.status, 404)

    const reusedDraft = await api('/api/product-requests', {
      method: 'POST',
      body: validPayload({
        draftToken: crypto.randomUUID(),
        attachmentIds: upload.data.attachments.map((attachment) => attachment.id),
      }),
    })
    assert.equal(reusedDraft.response.status, 422)
    assert.ok(reusedDraft.data.error.fields.attachmentIds)
  })

  it('rejects unsupported, mismatched and oversized uploads', async () => {
    const draftToken = crypto.randomUUID()
    const executable = await uploadFiles(draftToken, [
      {
        name: 'installer.exe',
        type: 'application/octet-stream',
        bytes: new Uint8Array([0x4d, 0x5a, 0x90, 0x00]),
      },
    ])
    assert.equal(executable.response.status, 400)
    assert.match(executable.data.error.message, /Unsupported file type/i)

    const mismatched = await uploadFiles(draftToken, [
      {
        name: 'not-really.png',
        type: 'image/png',
        bytes: new TextEncoder().encode('This is plain text, not a PNG image.'),
      },
    ])
    assert.equal(mismatched.response.status, 400)
    assert.match(mismatched.data.error.message, /contents do not match/i)

    const oversized = await uploadFiles(draftToken, [
      {
        name: 'huge.pdf',
        type: 'application/pdf',
        bytes: new Uint8Array(10 * 1024 * 1024 + 1),
      },
    ])
    assert.equal(oversized.response.status, 400)
    assert.match(oversized.data.error.message, /10 MB or smaller/i)

    const tooMany = await uploadFiles(
      crypto.randomUUID(),
      Array.from({ length: 6 }, (_, index) => ({
        name: `image-${index}.png`,
        type: 'image/png',
        bytes: pngBytes,
      })),
    )
    assert.equal(tooMany.response.status, 400)
  })

  it('keeps uploads and manual submission working when AI review is unavailable', async () => {
    const draftToken = crypto.randomUUID()
    const upload = await uploadFiles(draftToken, [
      { name: 'screenshot.png', type: 'image/png', bytes: pngBytes },
    ])
    assert.equal(upload.response.status, 201)
    const attachment = upload.data.attachments[0]

    const extraction = await api('/api/product-requests/extract', {
      method: 'POST',
      body: { attachmentId: attachment.id, draftToken },
    })
    assert.equal(extraction.response.status, 503)
    assert.equal(extraction.data.configured, false)
    assert.equal(extraction.data.error.code, 'AI_NOT_CONFIGURED')

    const submitted = await api('/api/product-requests', {
      method: 'POST',
      body: validPayload({ draftToken, attachmentIds: [attachment.id] }),
    })
    assert.equal(submitted.response.status, 201)

    const detail = await api(`/api/admin/requests/${submitted.data.request.id}`, {
      cookie: adminCookie,
    })
    assert.equal(detail.data.attachments.length, 1)
    assert.equal(detail.data.attachments[0].fileName, 'screenshot.png')
  })

  it('blocks admin mutations sent from another origin', async () => {
    const logout = await api('/api/admin/logout', {
      method: 'POST',
      cookie: adminCookie,
      headers: { Origin: 'https://evil.example' },
    })
    assert.equal(logout.response.status, 403)

    const stillSignedIn = await api('/api/admin/me', { cookie: adminCookie })
    assert.equal(stillSignedIn.response.status, 200)
  })
})

describe('product request rate limiting', () => {
  let limitedApp
  let limitedServer
  let limitedUrl
  let limitedDir

  before(async () => {
    limitedDir = await fs.mkdtemp(path.join(os.tmpdir(), 'techstuff-request-limit-test-'))
    limitedApp = await createApp({
      dataDir: limitedDir,
      databaseFile: path.join(limitedDir, 'test.sqlite'),
      serveStatic: false,
      secureCookies: false,
      rateLimits: {
        submit: { windowMs: 60_000, max: 2 },
        login: { windowMs: 60_000, max: 1 },
      },
    })
    limitedServer = await new Promise((resolve) => {
      const instance = limitedApp.app.listen(0, '127.0.0.1', () => resolve(instance))
    })
    limitedUrl = `http://127.0.0.1:${limitedServer.address().port}`
  })

  after(async () => {
    if (limitedServer) await new Promise((resolve) => limitedServer.close(resolve))
    limitedApp?.close()
    if (limitedDir) await fs.rm(limitedDir, { recursive: true, force: true })
  })

  it('returns 429 with Retry-After once the submission limit is reached', async () => {
    for (let index = 0; index < 2; index += 1) {
      const accepted = await api(
        '/api/product-requests',
        { method: 'POST', body: validPayload() },
        limitedUrl,
      )
      assert.equal(accepted.response.status, 201)
    }

    const limited = await api(
      '/api/product-requests',
      { method: 'POST', body: validPayload() },
      limitedUrl,
    )
    assert.equal(limited.response.status, 429)
    assert.match(limited.response.headers.get('retry-after') ?? '', /^\d+$/)
    assert.match(limited.data.error.message, /too many attempts/i)
  })

  it('rate-limits repeated sign-in failures per client', async () => {
    const first = await api(
      '/api/admin/login',
      { method: 'POST', body: { email: ADMIN_EMAIL, password: 'wrong-password' } },
      limitedUrl,
    )
    assert.equal(first.response.status, 401)

    const second = await api(
      '/api/admin/login',
      { method: 'POST', body: { email: ADMIN_EMAIL, password: 'wrong-password' } },
      limitedUrl,
    )
    assert.equal(second.response.status, 429)
  })
})
