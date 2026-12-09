import fs from 'node:fs/promises'
import { readEnv } from './env.mjs'
import { safeUploadPath } from './uploads.mjs'
import { catalog } from './validation.mjs'

const MAX_AI_FILE_BYTES = 10 * 1024 * 1024

const schema = {
  type: 'object',
  additionalProperties: false,
  required: [
    'productName',
    'categories',
    'brandPreference',
    'specifications',
    'intendedUse',
    'keyRequirements',
    'documentSummary',
    'confidence',
    'uncertaintyNotes',
  ],
  properties: {
    productName: { type: ['string', 'null'] },
    categories: {
      type: 'array',
      items: { type: 'string', enum: catalog.categories.map((item) => item.id) },
    },
    brandPreference: { type: ['string', 'null'] },
    specifications: { type: ['string', 'null'] },
    intendedUse: { type: ['string', 'null'] },
    keyRequirements: { type: 'array', items: { type: 'string' } },
    documentSummary: { type: ['string', 'null'] },
    confidence: { type: 'string', enum: ['low', 'medium', 'high'] },
    uncertaintyNotes: { type: ['string', 'null'] },
  },
}

function promptText() {
  return [
    'You are helping a Sierra Leonean technology retailer understand a product request.',
    'Read the attached reference document or image and extract only product information that is explicitly visible or strongly supported by the document.',
    'Rules:',
    '- Never invent a brand, model, specification, price or category.',
    '- If something is not visible or is ambiguous, return null for that field and explain the ambiguity in uncertaintyNotes.',
    '- Preserve model numbers exactly as written.',
    '- Choose up to three categories only from this list:',
    catalog.categories.map((item) => `  ${item.id}: ${item.label}`).join('\n'),
    '- keyRequirements should contain only requirements stated in the document.',
    '- confidence must reflect how certain the identification is.',
    '- documentSummary is a short factual summary of what the document contains.',
    'Return JSON that matches the provided schema.',
  ].join('\n')
}

function extractOutputText(response) {
  if (typeof response?.output_text === 'string') return response.output_text
  for (const item of response?.output ?? []) {
    if (item.type !== 'message') continue
    for (const content of item.content ?? []) {
      if (content.type === 'output_text' && typeof content.text === 'string') return content.text
    }
  }
  return ''
}

function cleanString(value, max) {
  if (typeof value !== 'string') return null
  const trimmed = value.replace(/[\u0000-\u001f]/g, ' ').trim()
  return trimmed ? trimmed.slice(0, max) : null
}

function normaliseSuggestions(raw) {
  const categoryIds = new Set(catalog.categories.map((item) => item.id))
  const categories = Array.isArray(raw?.categories)
    ? [...new Set(raw.categories.filter((id) => categoryIds.has(id)))].slice(0, 3)
    : []
  return {
    productName: cleanString(raw?.productName, 200),
    categories,
    brandPreference: cleanString(raw?.brandPreference, 200),
    specifications: cleanString(raw?.specifications, 3000),
    intendedUse: cleanString(raw?.intendedUse, 1000),
    keyRequirements: Array.isArray(raw?.keyRequirements)
      ? raw.keyRequirements.map((item) => cleanString(item, 300)).filter(Boolean).slice(0, 12)
      : [],
    documentSummary: cleanString(raw?.documentSummary, 1000),
    confidence: ['low', 'medium', 'high'].includes(raw?.confidence) ? raw.confidence : 'low',
    uncertaintyNotes: cleanString(raw?.uncertaintyNotes, 1000),
  }
}

export function aiConfigured() {
  return Boolean(readEnv('OPENAI_API_KEY'))
}

/**
 * Optional document-assisted extraction. It is deliberately isolated: if the
 * provider is not configured or fails, the upload and manual request continue
 * to work unchanged.
 */
export async function extractProductDetails({ uploadsDir, attachment }) {
  if (!aiConfigured()) {
    const error = new Error('Document review is not configured on this deployment. Your upload is still attached and you can describe the product manually.')
    error.code = 'AI_NOT_CONFIGURED'
    throw error
  }

  const filePath = safeUploadPath(uploadsDir, attachment.stored_name)
  const buffer = await fs.readFile(filePath)
  if (buffer.length > MAX_AI_FILE_BYTES) {
    const error = new Error('This file is too large for document review.')
    error.code = 'AI_UNSUPPORTED'
    throw error
  }

  const dataUrl = `data:${attachment.mime_type};base64,${buffer.toString('base64')}`
  const content = [{ type: 'input_text', text: promptText() }]

  if (attachment.mime_type === 'application/pdf') {
    content.push({ type: 'input_file', filename: attachment.original_name, file_data: dataUrl })
  } else if (attachment.mime_type.startsWith('image/')) {
    content.push({ type: 'input_image', image_url: dataUrl })
  } else if (attachment.mime_type === 'text/plain' || attachment.mime_type === 'text/csv') {
    const text = buffer.toString('utf8').slice(0, 20000)
    content.push({ type: 'input_text', text: `Reference document contents:\n\n${text}` })
  } else {
    const error = new Error('Automatic review supports images, PDFs, CSV and text files. Other document types remain attached for the team to review manually.')
    error.code = 'AI_UNSUPPORTED'
    throw error
  }

  const model = readEnv('OPENAI_MODEL', 'gpt-4.1-mini')
  let response
  try {
    response = await fetch('https://api.openai.com/v1/responses', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${readEnv('OPENAI_API_KEY')}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model,
        input: [{ role: 'user', content }],
        text: {
          format: {
            type: 'json_schema',
            name: 'product_request_extraction',
            strict: true,
            schema,
          },
        },
        max_output_tokens: 1200,
      }),
      signal: AbortSignal.timeout(45000),
    })
  } catch {
    const error = new Error('Document review could not reach the AI service. Your upload is still attached; please continue manually or try again later.')
    error.code = 'AI_FAILED'
    throw error
  }

  if (!response.ok) {
    const error = new Error('Document review is temporarily unavailable. Your upload is still attached; please continue manually or try again later.')
    error.code = 'AI_FAILED'
    throw error
  }

  const payload = await response.json().catch(() => null)
  const text = extractOutputText(payload)
  let parsed
  try {
    parsed = JSON.parse(text)
  } catch {
    const error = new Error('The document review service returned an unreadable result. Your upload is still attached; please continue manually.')
    error.code = 'AI_FAILED'
    throw error
  }

  return normaliseSuggestions(parsed)
}
