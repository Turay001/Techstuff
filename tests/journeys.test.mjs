import assert from 'node:assert/strict'
import crypto from 'node:crypto'
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { after, before, describe, it } from 'node:test'
import { createAdminUser } from '../server/auth.mjs'
import { createApp } from '../server/app.mjs'

const ADMIN_EMAIL = 'journey-admin@techstuff.test'
const ADMIN_PASSWORD = 'test-journey-admin-password'

let app
let server
let baseUrl
let tempDir
let adminCookie
let serviceRequest
let serviceReference
let serviceDraftToken

const pngBytes = new Uint8Array([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44,
  0x52, 0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x01, 0x08, 0x02, 0x00, 0x00, 0x00,
])
const pdfBytes = new TextEncoder().encode('%PDF-1.4\n1 0 obj\n<<>>\nendobj\n')

function serviceValues(overrides = {}) {
  return {
    serviceCategory: 'website-development',
    description: 'We need a new website for our school with a news section and contact form.',
    organisation: 'Test School',
    websiteType: 'institutional-website',
    fullName: 'Aminata Kamara',
    email: 'aminata@example.com',
    phone: '076123456',
    location: 'Freetown',
    contactPreference: 'email',
    attachmentIds: [],
    draftToken: '',
    ...overrides,
  }
}

function academyValues(overrides = {}) {
  return {
    course: 'os-installation-masterclass',
    fullName: 'Mohamed Sesay',
    email: 'mohamed@example.com',
    phone: '077123456',
    location: 'Bo',
    background: 'student',
    learningArrangement: 'in-person',
    topicsToLearn: 'Windows installation, dual-boot and recovery.',
    attachmentIds: [],
    draftToken: '',
    ...overrides,
  }
}

function partnershipValues(overrides = {}) {
  return {
    partnershipType: 'sponsorship',
    organizationName: 'Test Foundation',
    organizationWebsite: 'https://example.org',
    industry: 'education',
    organizationLocation: 'Freetown',
    fullName: 'Fatima Jalloh',
    position: 'Partnerships Lead',
    proposal: 'We propose sponsoring an Academy cohort for ten students in Freetown.',
    expectedOutcomes: 'Ten students complete the programme and receive certificates.',
    contactPreference: 'email',
    email: 'fatima@example.org',
    phone: '078123456',
    attachmentIds: [],
    draftToken: '',
    ...overrides,
  }
}

function submissionBody(journey, values, overrides = {}) {
  return {
    journey,
    values,
    submissionKey: crypto.randomUUID(),
    formStartedAt: new Date(Date.now() - 5000).toISOString(),
    privacyConsent: true,
    website: '',
    ...overrides,
  }
}

async function api(pathname, { method = 'GET', body, cookie, headers = {} } = {}) {
  const isForm = body instanceof FormData
  const response = await fetch(`${baseUrl}${pathname}`, {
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

async function uploadJourneyFiles(draftToken, journey, files) {
  const form = new FormData()
  form.append('draftToken', draftToken)
  form.append('journey', journey)
  for (const file of files) {
    form.append('files', new Blob([file.bytes], { type: file.type }), file.name)
  }
  return api('/api/contact-requests/attachments', { method: 'POST', body: form })
}

describe('TechStuff journey request API', () => {
  before(async () => {
    // Tests must never send real email, SMS, webhooks or AI requests.
    for (const key of [
      'RESEND_API_KEY',
      'NOTIFICATION_FROM_EMAIL',
      'JOURNEY_NOTIFICATION_EMAIL',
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

    tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'techstuff-journey-test-'))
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
      name: 'Journey Admin',
      password: ADMIN_PASSWORD,
      role: 'admin',
    })

    server = await new Promise((resolve) => {
      const instance = app.app.listen(0, '127.0.0.1', () => resolve(instance))
    })
    baseUrl = `http://127.0.0.1:${server.address().port}`
  })

  after(async () => {
    if (server) await new Promise((resolve) => server.close(resolve))
    app?.close()
    if (tempDir) await fs.rm(tempDir, { recursive: true, force: true })
  })

  it('rejects invalid journeys and anti-spam failures', async () => {
    const unknownJourney = await api('/api/contact-requests', {
      method: 'POST',
      body: submissionBody('nonsense', serviceValues()),
    })
    assert.equal(unknownJourney.response.status, 400)

    const noConsent = await api('/api/contact-requests', {
      method: 'POST',
      body: submissionBody('service', serviceValues(), { privacyConsent: false }),
    })
    assert.equal(noConsent.response.status, 422)
    assert.equal(noConsent.data.error.fields.privacyConsent, 'Consent is required.')

    const honeypot = await api('/api/contact-requests', {
      method: 'POST',
      body: submissionBody('service', serviceValues(), { website: 'https://spam.example' }),
    })
    assert.equal(honeypot.response.status, 400)

    const tooFast = await api('/api/contact-requests', {
      method: 'POST',
      body: submissionBody('service', serviceValues(), {
        formStartedAt: new Date().toISOString(),
      }),
    })
    assert.equal(tooFast.response.status, 400)
    assert.match(tooFast.data.error.message, /too quickly/i)
  })

  it('validates journey-specific required fields and conditional questions', async () => {
    const invalidService = await api('/api/contact-requests', {
      method: 'POST',
      body: submissionBody(
        'service',
        serviceValues({
          serviceCategory: '',
          description: 'short',
          fullName: '',
          email: 'not-an-email',
          phone: '123',
          contactPreference: '',
        }),
      ),
    })
    assert.equal(invalidService.response.status, 422)
    for (const field of ['serviceCategory', 'description', 'fullName', 'email', 'phone']) {
      assert.ok(invalidService.data.error.fields[field], `expected an error for ${field}`)
    }

    const invalidAcademy = await api('/api/contact-requests', {
      method: 'POST',
      body: submissionBody('academy', academyValues({ course: '', fullName: '' })),
    })
    assert.equal(invalidAcademy.response.status, 422)
    assert.ok(invalidAcademy.data.error.fields.course)
    assert.ok(invalidAcademy.data.error.fields.fullName)

    const invalidPartnership = await api('/api/contact-requests', {
      method: 'POST',
      body: submissionBody(
        'partnership',
        partnershipValues({ partnershipType: '', organizationName: '', proposal: 'too short' }),
      ),
    })
    assert.equal(invalidPartnership.response.status, 422)
    assert.ok(invalidPartnership.data.error.fields.partnershipType)
    assert.ok(invalidPartnership.data.error.fields.organizationName)
    assert.ok(invalidPartnership.data.error.fields.proposal)
  })

  it('accepts service, academy and partnership journeys with correct references', async () => {
    const service = await api('/api/contact-requests', {
      method: 'POST',
      body: submissionBody('service', serviceValues()),
    })
    assert.equal(service.response.status, 201)
    assert.equal(service.data.duplicate, false)
    assert.equal(service.data.emailDelivery, 'not-configured')
    assert.match(service.data.request.referenceNumber, /^TS-SR-\d{8}-[A-F0-9]{6}$/)
    assert.equal(service.data.request.journey, 'service')
    assert.equal(service.data.request.subject, 'Website Development')
    assert.equal(service.data.request.status, 'new')
    serviceRequest = service.data.request
    serviceReference = service.data.request.referenceNumber

    const academy = await api('/api/contact-requests', {
      method: 'POST',
      body: submissionBody('academy', academyValues()),
    })
    assert.equal(academy.response.status, 201)
    assert.match(academy.data.request.referenceNumber, /^TS-AE-\d{8}-[A-F0-9]{6}$/)
    assert.equal(academy.data.request.subject, 'OS Installation MasterClass')

    const partnership = await api('/api/contact-requests', {
      method: 'POST',
      body: submissionBody('partnership', partnershipValues()),
    })
    assert.equal(partnership.response.status, 201)
    assert.match(partnership.data.request.referenceNumber, /^TS-PN-\d{8}-[A-F0-9]{6}$/)
    assert.equal(partnership.data.request.subject, 'Sponsorship')
  })

  it('de-duplicates repeated submissions with the same submission key', async () => {
    const body = submissionBody('service', serviceValues())
    const first = await api('/api/contact-requests', { method: 'POST', body })
    assert.equal(first.response.status, 201)

    const duplicate = await api('/api/contact-requests', { method: 'POST', body })
    assert.equal(duplicate.response.status, 200)
    assert.equal(duplicate.data.duplicate, true)
    assert.equal(duplicate.data.emailDelivery, 'duplicate')
    assert.equal(duplicate.data.request.id, first.data.request.id)
  })

  it('uploads, lists and privately serves journey attachments', async () => {
    serviceDraftToken = crypto.randomUUID()
    const upload = await uploadJourneyFiles(serviceDraftToken, 'service', [
      { name: 'reference.png', type: 'image/png', bytes: pngBytes },
      { name: 'brief.pdf', type: 'application/pdf', bytes: pdfBytes },
    ])
    assert.equal(upload.response.status, 201)
    assert.equal(upload.data.attachments.length, 2)
    for (const attachment of upload.data.attachments) {
      assert.match(attachment.id, /^[a-f0-9-]{36}$/i)
      assert.equal('storedName' in attachment, false)
    }

    const submitted = await api('/api/contact-requests', {
      method: 'POST',
      body: submissionBody(
        'service',
        serviceValues({
          draftToken: serviceDraftToken,
          attachmentIds: upload.data.attachments.map((attachment) => attachment.id),
        }),
      ),
    })
    assert.equal(submitted.response.status, 201)

    const login = await api('/api/admin/login', {
      method: 'POST',
      body: { email: ADMIN_EMAIL, password: ADMIN_PASSWORD },
    })
    assert.equal(login.response.status, 200)
    adminCookie = cookieFrom(login.response)
    assert.match(adminCookie, /^ts_request_session=/)

    const detail = await api(`/api/admin/enquiries/${submitted.data.request.id}`, {
      cookie: adminCookie,
    })
    assert.equal(detail.response.status, 200)
    assert.equal(detail.data.attachments.length, 2)
    assert.deepEqual(
      detail.data.attachments.map((attachment) => attachment.fileName).sort(),
      ['brief.pdf', 'reference.png'],
    )
    assert.equal(detail.data.request.journey, 'service')
    assert.equal(detail.data.request.fields.serviceCategory, 'website-development')
    assert.equal(detail.data.notifications[0].status, 'skipped')

    const pdf = detail.data.attachments.find((attachment) => attachment.fileName === 'brief.pdf')
    const unauthorized = await fetch(
      `${baseUrl}/api/admin/enquiries/${submitted.data.request.id}/attachments/${pdf.id}`,
    )
    assert.equal(unauthorized.status, 401)

    const download = await fetch(
      `${baseUrl}/api/admin/enquiries/${submitted.data.request.id}/attachments/${pdf.id}`,
      { headers: { Cookie: adminCookie } },
    )
    assert.equal(download.status, 200)
    assert.equal(download.headers.get('content-type'), 'application/pdf')
    assert.match(download.headers.get('content-disposition') ?? '', /^attachment;/)

    const wrongRequest = await fetch(
      `${baseUrl}/api/admin/enquiries/${serviceRequest.id}/attachments/${pdf.id}`,
      { headers: { Cookie: adminCookie } },
    )
    assert.equal(wrongRequest.status, 404)
  })

  it('deletes draft attachments only for the matching draft and journey', async () => {
    const draftToken = crypto.randomUUID()
    const upload = await uploadJourneyFiles(draftToken, 'academy', [
      { name: 'certificate.pdf', type: 'application/pdf', bytes: pdfBytes },
    ])
    assert.equal(upload.response.status, 201)
    const attachment = upload.data.attachments[0]

    const wrongJourney = await api(`/api/contact-requests/attachments/${attachment.id}`, {
      method: 'DELETE',
      headers: { 'X-Draft-Token': draftToken, 'X-Journey': 'service' },
    })
    assert.equal(wrongJourney.response.status, 404)

    const wrongToken = await api(`/api/contact-requests/attachments/${attachment.id}`, {
      method: 'DELETE',
      headers: { 'X-Draft-Token': crypto.randomUUID(), 'X-Journey': 'academy' },
    })
    assert.equal(wrongToken.response.status, 404)

    const removed = await api(`/api/contact-requests/attachments/${attachment.id}`, {
      method: 'DELETE',
      headers: { 'X-Draft-Token': draftToken, 'X-Journey': 'academy' },
    })
    assert.equal(removed.response.status, 200)
    assert.equal(removed.data.removed, true)

    const missing = await api(`/api/contact-requests/attachments/${attachment.id}`, {
      method: 'DELETE',
      headers: { 'X-Draft-Token': draftToken, 'X-Journey': 'academy' },
    })
    assert.equal(missing.response.status, 404)
  })

  it('rejects attachments from another journey and unsupported or oversized files', async () => {
    const draftToken = crypto.randomUUID()
    const upload = await uploadJourneyFiles(draftToken, 'service', [
      { name: 'notes.txt', type: 'text/plain', bytes: new TextEncoder().encode('hello') },
    ])
    assert.equal(upload.response.status, 201)

    const mismatch = await api('/api/contact-requests', {
      method: 'POST',
      body: submissionBody(
        'academy',
        academyValues({
          draftToken,
          attachmentIds: [upload.data.attachments[0].id],
        }),
      ),
    })
    assert.equal(mismatch.response.status, 422)
    assert.ok(mismatch.data.error.fields.attachmentIds)

    const executable = await uploadJourneyFiles(crypto.randomUUID(), 'service', [
      {
        name: 'installer.exe',
        type: 'application/octet-stream',
        bytes: new Uint8Array([0x4d, 0x5a, 0x90, 0x00]),
      },
    ])
    assert.equal(executable.response.status, 400)
    assert.match(executable.data.error.message, /Unsupported file type/i)

    const mismatchedContents = await uploadJourneyFiles(crypto.randomUUID(), 'service', [
      {
        name: 'not-really.png',
        type: 'image/png',
        bytes: new TextEncoder().encode('This is plain text, not a PNG image.'),
      },
    ])
    assert.equal(mismatchedContents.response.status, 400)
    assert.match(mismatchedContents.data.error.message, /contents do not match/i)

    const oversized = await uploadJourneyFiles(crypto.randomUUID(), 'service', [
      {
        name: 'huge.pdf',
        type: 'application/pdf',
        bytes: new Uint8Array(10 * 1024 * 1024 + 1),
      },
    ])
    assert.equal(oversized.response.status, 400)
    assert.match(oversized.data.error.message, /10 MB or smaller/i)

    const tooMany = await uploadJourneyFiles(
      crypto.randomUUID(),
      'service',
      Array.from({ length: 6 }, (_, index) => ({
        name: `image-${index}.png`,
        type: 'image/png',
        bytes: pngBytes,
      })),
    )
    assert.equal(tooMany.response.status, 400)

    const badToken = await uploadJourneyFiles('short', 'service', [
      { name: 'notes.txt', type: 'text/plain', bytes: new TextEncoder().encode('hello') },
    ])
    assert.equal(badToken.response.status, 400)
  })

  it('lists, filters, searches and reports enquiry statistics', async () => {
    const search = await api(
      `/api/admin/enquiries?search=${encodeURIComponent(serviceReference)}`,
      { cookie: adminCookie },
    )
    assert.equal(search.response.status, 200)
    assert.equal(search.data.pagination.total, 1)
    assert.equal(search.data.items[0].referenceNumber, serviceReference)

    const journeyFilter = await api('/api/admin/enquiries?journey=academy', {
      cookie: adminCookie,
    })
    assert.equal(journeyFilter.response.status, 200)
    assert.ok(journeyFilter.data.items.every((item) => item.journey === 'academy'))
    assert.ok(journeyFilter.data.pagination.total >= 1)

    const statusFilter = await api('/api/admin/enquiries?status=does-not-exist', {
      cookie: adminCookie,
    })
    assert.equal(statusFilter.data.pagination.total, 0)

    const stats = await api('/api/admin/enquiries/stats', { cookie: adminCookie })
    assert.equal(stats.response.status, 200)
    assert.ok(stats.data.total >= 4)
    assert.ok(stats.data.lastSevenDays >= 4)
    assert.ok(stats.data.new >= 4)
    assert.ok(stats.data.byJourney.service >= 2)
    assert.ok(stats.data.byJourney.academy >= 1)
    assert.ok(stats.data.byJourney.partnership >= 1)
  })

  it('updates status, records history and keeps internal notes', async () => {
    const update = await api(`/api/admin/enquiries/${serviceRequest.id}`, {
      method: 'PATCH',
      cookie: adminCookie,
      body: {
        status: 'in-review',
        note: 'Reviewing the requirement with the delivery team.',
      },
    })
    assert.equal(update.response.status, 200)
    assert.equal(update.data.statusChanged, true)
    assert.equal(update.data.request.status, 'in-review')

    const note = await api(`/api/admin/enquiries/${serviceRequest.id}/notes`, {
      method: 'POST',
      cookie: adminCookie,
      body: { body: 'Called the client; confirmed the school term deadline.' },
    })
    assert.equal(note.response.status, 201)
    assert.equal(note.data.note.authorName, 'Journey Admin')

    const detail = await api(`/api/admin/enquiries/${serviceRequest.id}`, {
      cookie: adminCookie,
    })
    assert.equal(detail.response.status, 200)
    assert.equal(detail.data.request.status, 'in-review')
    assert.equal(detail.data.notes[0].body, 'Called the client; confirmed the school term deadline.')
    assert.equal(detail.data.statusHistory[0].fromStatus, 'new')
    assert.equal(detail.data.statusHistory[0].toStatus, 'in-review')
    assert.equal(
      detail.data.statusHistory[0].note,
      'Reviewing the requirement with the delivery team.',
    )

    const invalidStatus = await api(`/api/admin/enquiries/${serviceRequest.id}`, {
      method: 'PATCH',
      cookie: adminCookie,
      body: { status: 'not-a-status' },
    })
    assert.equal(invalidStatus.response.status, 422)
    assert.ok(invalidStatus.data.error.fields.status)

    const missing = await api('/api/admin/enquiries/999999', { cookie: adminCookie })
    assert.equal(missing.response.status, 404)

    const unauthenticated = await api('/api/admin/enquiries')
    assert.equal(unauthenticated.response.status, 401)
  })
})
