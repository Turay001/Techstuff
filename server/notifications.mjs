import { readEnv } from './env.mjs'
import { fieldValueLabel, journeyFields } from './journeyConfig.mjs'

function recipients(value) {
  return String(value ?? '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)
}

function requestSummary(request) {
  return [
    `Reference: ${request.referenceNumber}`,
    `Client: ${request.clientName}${request.organization ? ` (${request.organization})` : ''}`,
    `Email: ${request.email}`,
    `Phone: ${request.phone}`,
    `Location: ${request.location}`,
    `Categories: ${request.productCategories.join(', ')}`,
    request.productName ? `Product: ${request.productName}` : null,
    `Quantity: ${request.quantity}`,
    `Condition: ${request.productCondition}`,
    request.estimatedBudget
      ? `Budget: ${request.currency} ${request.estimatedBudget}`
      : 'Budget: not supplied',
    '',
    'Description:',
    request.productDescription,
  ]
    .filter(Boolean)
    .join('\n')
}

function logNotification(db, { requestId, channel, recipient, template, status, detail }) {
  const now = new Date().toISOString()
  db.prepare(
    `INSERT INTO notifications (request_id, channel, recipient, template, status, detail, created_at, sent_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
  ).run(
    requestId,
    channel,
    recipient || null,
    template,
    status,
    detail ? String(detail).slice(0, 1000) : null,
    now,
    status === 'sent' ? now : null,
  )
}

function logJourneyNotification(db, { requestId, channel, recipient, template, status, detail }) {
  const now = new Date().toISOString()
  db.prepare(
    `INSERT INTO contact_request_notifications
       (request_id, channel, recipient, template, status, detail, created_at, sent_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
  ).run(
    requestId,
    channel,
    recipient || null,
    template,
    status,
    detail ? String(detail).slice(0, 1000) : null,
    now,
    status === 'sent' ? now : null,
  )
}

async function postJson(url, { headers = {}, body, timeout = 8000 }) {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...headers },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(timeout),
  })
  if (!response.ok) {
    const text = await response.text().catch(() => '')
    throw new Error(`${response.status} ${text.slice(0, 300)}`.trim())
  }
  return response
}

async function sendEmail({ to, subject, text }) {
  const apiKey = readEnv('RESEND_API_KEY')
  const from = readEnv('NOTIFICATION_FROM_EMAIL')
  if (!apiKey || !from) throw new Error('Email delivery is not configured.')
  await postJson('https://api.resend.com/emails', {
    headers: { Authorization: `Bearer ${apiKey}` },
    body: { from, to: [to], subject, text },
  })
}

async function sendSms({ to, body }) {
  const sid = readEnv('TWILIO_ACCOUNT_SID')
  const token = readEnv('TWILIO_AUTH_TOKEN')
  const from = readEnv('TWILIO_FROM_NUMBER')
  if (!sid || !token || !from) throw new Error('SMS delivery is not configured.')
  const params = new URLSearchParams({ To: to, From: from, Body: body })
  const response = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${Buffer.from(`${sid}:${token}`).toString('base64')}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: params,
    signal: AbortSignal.timeout(8000),
  })
  if (!response.ok) throw new Error(`Twilio returned ${response.status}`)
}

async function sendWebhook(payload) {
  const url = readEnv('NOTIFICATION_WEBHOOK_URL')
  if (!url) throw new Error('Webhook delivery is not configured.')
  await postJson(url, { body: payload })
}

function emailConfigured() {
  return Boolean(readEnv('RESEND_API_KEY') && readEnv('NOTIFICATION_FROM_EMAIL'))
}

function smsConfigured() {
  return Boolean(
    readEnv('TWILIO_ACCOUNT_SID') && readEnv('TWILIO_AUTH_TOKEN') && readEnv('TWILIO_FROM_NUMBER'),
  )
}

async function attempt(db, { requestId, channel, recipient, template, deliver, detailOnSkip }) {
  if (!recipient) {
    logNotification(db, {
      requestId,
      channel,
      recipient,
      template,
      status: 'skipped',
      detail: detailOnSkip || 'No recipient address was available.',
    })
    return 'skipped'
  }
  try {
    await deliver()
    logNotification(db, { requestId, channel, recipient, template, status: 'sent' })
    return 'sent'
  } catch (error) {
    logNotification(db, {
      requestId,
      channel,
      recipient,
      template,
      status: 'failed',
      detail: error instanceof Error ? error.message : String(error),
    })
    return 'failed'
  }
}

async function notifyAdmins(db, request) {
  const configuredAdminEmails = recipients(readEnv('ADMIN_NOTIFICATION_EMAILS'))
  const adminEmails =
    configuredAdminEmails.length > 0 ? configuredAdminEmails : ['kynxjones@gmail.com']
  const origin = readEnv('APP_ORIGIN', 'https://techstuff.tech')
  const subject = `[PRODUCT REQUEST] ${request.productName || request.productCategories.join(', ')} — ${request.referenceNumber}`
  const text = [
    'A new product request was submitted on the TechStuff website.',
    '',
    requestSummary(request),
    '',
    `Open the request desk: ${origin}/admin/requests/${request.id}`,
  ].join('\n')

  const emailTasks = []
  if (emailConfigured() && adminEmails.length > 0) {
    for (const recipient of adminEmails) {
      emailTasks.push(attempt(db, {
        requestId: request.id,
        channel: 'email',
        recipient,
        template: 'admin-new-request',
        deliver: () => sendEmail({ to: recipient, subject, text }),
        detailOnSkip: 'Admin notification email is not configured.',
      }))
    }
  } else {
    logNotification(db, {
      requestId: request.id,
      channel: 'email',
      template: 'admin-new-request',
      status: 'skipped',
      detail: 'Email delivery is not configured. The request is still stored in the request desk.',
    })
  }

  const webhookTasks = []
  if (readEnv('NOTIFICATION_WEBHOOK_URL')) {
    webhookTasks.push(attempt(db, {
      requestId: request.id,
      channel: 'webhook',
      recipient: readEnv('NOTIFICATION_WEBHOOK_URL'),
      template: 'admin-new-request',
      deliver: () =>
        sendWebhook({
          event: 'product_request.created',
          referenceNumber: request.referenceNumber,
          requestId: request.id,
          summary: requestSummary(request),
          adminUrl: `${origin}/admin/requests/${request.id}`,
        }),
    }))
  }

  const emailResults = await Promise.allSettled(emailTasks)
  await Promise.allSettled(webhookTasks)
  const emailDelivery =
    emailTasks.length === 0
      ? 'not-configured'
      : emailResults.some((result) => result.status === 'fulfilled' && result.value === 'sent')
        ? 'sent'
        : 'failed'
  return { emailDelivery }
}

async function notifyClient(db, request) {
  const origin = readEnv('APP_ORIGIN', 'https://techstuff.tech')
  const subject = `We received your product request ${request.referenceNumber}`
  const text = [
    `Hello ${request.clientName},`,
    '',
    'Thank you for contacting TechStuff. We have received your product request and our team will review it, check availability and prepare a response.',
    '',
    `Your request reference: ${request.referenceNumber}`,
    'Keep this reference for any follow-up.',
    '',
    'Request summary:',
    `- ${request.productCategories.join(', ')}`,
    `- ${request.productName || request.productDescription.slice(0, 160)}`,
    '',
    `TechStuff · ${origin}`,
  ].join('\n')

  if (emailConfigured()) {
    await attempt(db, {
      requestId: request.id,
      channel: 'email',
      recipient: request.email,
      template: 'client-acknowledgement',
      deliver: () => sendEmail({ to: request.email, subject, text }),
    })
  } else {
    logNotification(db, {
      requestId: request.id,
      channel: 'email',
      recipient: request.email,
      template: 'client-acknowledgement',
      status: 'skipped',
      detail: 'Email delivery is not configured. The request reference is shown on screen.',
    })
  }

  const smsNumber = request.whatsapp || request.phone
  if (smsConfigured() && smsNumber) {
    await attempt(db, {
      requestId: request.id,
      channel: 'sms',
      recipient: smsNumber,
      template: 'client-acknowledgement',
      deliver: () =>
        sendSms({
          to: smsNumber,
          body: `TechStuff received your product request. Reference: ${request.referenceNumber}. Our team will contact you with feedback and pricing.`,
        }),
    })
  }
}

export async function notifyNewRequest(db, request) {
  const [adminResult] = await Promise.allSettled([notifyAdmins(db, request), notifyClient(db, request)])
  return {
    emailDelivery:
      adminResult.status === 'fulfilled' ? adminResult.value.emailDelivery : 'failed',
  }
}

function statusLabel(status) {
  return String(status ?? '')
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')
}

export async function notifyStatusChange(db, request, newStatus) {
  const origin = readEnv('APP_ORIGIN', 'https://techstuff.tech')
  const subject = `Update on your product request ${request.referenceNumber}`
  const text = [
    `Hello ${request.clientName},`,
    '',
    `The status of your product request ${request.referenceNumber} has changed to: ${statusLabel(newStatus)}.`,
    '',
    'Our team will contact you if anything further is needed.',
    '',
    `TechStuff · ${origin}`,
  ].join('\n')

  if (emailConfigured()) {
    await attempt(db, {
      requestId: request.id,
      channel: 'email',
      recipient: request.email,
      template: 'client-status-update',
      deliver: () => sendEmail({ to: request.email, subject, text }),
    })
  } else {
    logNotification(db, {
      requestId: request.id,
      channel: 'email',
      recipient: request.email,
      template: 'client-status-update',
      status: 'skipped',
      detail: 'Email delivery is not configured. The status change is still recorded.',
    })
  }

  const smsNumber = request.whatsapp || request.phone
  if (smsConfigured() && smsNumber) {
    await attempt(db, {
      requestId: request.id,
      channel: 'sms',
      recipient: smsNumber,
      template: 'client-status-update',
      deliver: () =>
        sendSms({
          to: smsNumber,
          body: `TechStuff request ${request.referenceNumber} is now ${statusLabel(newStatus)}.`,
        }),
    })
  }
}

function journeySummary(journey, request, attachmentCount) {
  const lines = [
    `Journey: ${journey.label}`,
    `Reference: ${request.referenceNumber}`,
    `Name: ${request.fullName}`,
    request.organization ? `Organisation: ${request.organization}` : null,
    `Email: ${request.email}`,
    `Phone: ${request.phone}`,
    `Preferred contact: ${request.contactPreference || 'email'}`,
    request.location ? `Location: ${request.location}` : null,
    `Subject: ${request.subject}`,
    '',
    'Submitted answers:',
  ].filter(Boolean)

  for (const field of journeyFields(journey)) {
    const value = request.fields?.[field.id]
    if (
      value === undefined ||
      value === null ||
      value === '' ||
      (Array.isArray(value) && value.length === 0)
    ) {
      continue
    }
    lines.push(`${field.label}: ${fieldValueLabel(field, value)}`)
  }

  if (request.estimatedBudget !== null && request.estimatedBudget !== undefined) {
    lines.push(`Estimated budget: ${request.currency || 'NLE'} ${request.estimatedBudget}`)
  }
  if (request.timeline) lines.push(`Timeline: ${request.timeline}`)
  if (request.priority) lines.push(`Priority: ${request.priority}`)

  lines.push('', `Attachments: ${attachmentCount} file${attachmentCount === 1 ? '' : 's'}`)
  return lines.join('\n')
}

/**
 * Sends the structured team notification for a service, academy or
 * partnership request. Returns the delivery state so the page can tell the
 * visitor the truth and offer a mailto fallback when email is unavailable.
 */
export async function notifyJourneyRequest(db, journey, request, { attachmentCount = 0 } = {}) {
  const configuredRecipients = recipients(
    readEnv('JOURNEY_NOTIFICATION_EMAIL', 'kynxjones@gmail.com'),
  )
  const recipient = configuredRecipients[0] || 'kynxjones@gmail.com'
  const origin = readEnv('APP_ORIGIN', 'https://techstuff.tech')
  const subject = `${journey.subjectPrefix} ${request.subject} — ${request.referenceNumber}`
  const text = [
    `A new ${journey.label.toLowerCase()} was submitted on the TechStuff website.`,
    '',
    journeySummary(journey, request, attachmentCount),
    '',
    `Open the request desk: ${origin}/admin/enquiries/${request.id}`,
  ].join('\n')

  if (!emailConfigured() || configuredRecipients.length === 0) {
    logJourneyNotification(db, {
      requestId: request.id,
      channel: 'email',
      recipient,
      template: `journey-${journey.id}`,
      status: 'skipped',
      detail: 'Email delivery is not configured. The request is still stored.',
    })
    return 'not-configured'
  }

  const results = await Promise.allSettled(
    configuredRecipients.map((to) =>
      attemptJourney(db, {
        requestId: request.id,
        channel: 'email',
        recipient: to,
        template: `journey-${journey.id}`,
        deliver: () => sendEmail({ to, subject, text }),
      }),
    ),
  )

  return results.some((result) => result.status === 'fulfilled' && result.value === 'sent')
    ? 'sent'
    : 'failed'
}

async function attemptJourney(db, { requestId, channel, recipient, template, deliver }) {
  try {
    await deliver()
    logJourneyNotification(db, { requestId, channel, recipient, template, status: 'sent' })
    return 'sent'
  } catch (error) {
    logJourneyNotification(db, {
      requestId,
      channel,
      recipient,
      template,
      status: 'failed',
      detail: error instanceof Error ? error.message : String(error),
    })
    return 'failed'
  }
}
