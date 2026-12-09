import crypto from 'node:crypto'
import fs from 'node:fs/promises'
import path from 'node:path'
import { catalog } from './validation.mjs'

const extensionMime = {
  pdf: 'application/pdf',
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  webp: 'image/webp',
  doc: 'application/msword',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  xls: 'application/vnd.ms-excel',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  csv: 'text/csv',
  txt: 'text/plain',
}

const imageExtensions = new Set(['png', 'jpg', 'jpeg', 'webp'])
const pdfExtensions = new Set(['pdf'])
const zipDocumentExtensions = new Set(['docx', 'xlsx'])
const oleDocumentExtensions = new Set(['doc', 'xls'])
const textExtensions = new Set(['csv', 'txt'])

function startsWith(buffer, bytes) {
  if (buffer.length < bytes.length) return false
  return bytes.every((byte, index) => buffer[index] === byte)
}

function looksLikeText(buffer) {
  const sample = buffer.subarray(0, Math.min(buffer.length, 4096))
  for (const byte of sample) {
    if (byte === 0) return false
    if (byte < 9 || (byte > 13 && byte < 32)) return false
  }
  return true
}

/**
 * Checks the file extension and the actual bytes, not just the browser MIME
 * type. This blocks renamed executables and obvious content-type spoofing.
 */
export function inspectUpload({ buffer, originalName }) {
  const extension = path.extname(String(originalName ?? '')).replace('.', '').toLowerCase()
  if (!catalog.attachments.allowedExtensions.includes(extension)) {
    return { ok: false, error: `Unsupported file type. Allowed: ${catalog.attachments.allowedExtensions.join(', ')}.` }
  }
  if (!buffer || buffer.length === 0) return { ok: false, error: 'The file is empty.' }
  if (buffer.length > catalog.attachments.maxFileSizeBytes) {
    return { ok: false, error: 'Each file must be 10 MB or smaller.' }
  }

  let matches = false
  if (pdfExtensions.has(extension)) matches = startsWith(buffer, [0x25, 0x50, 0x44, 0x46, 0x2d])
  else if (extension === 'png') matches = startsWith(buffer, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
  else if (extension === 'jpg' || extension === 'jpeg') matches = startsWith(buffer, [0xff, 0xd8, 0xff])
  else if (extension === 'webp') {
    matches =
      startsWith(buffer, [0x52, 0x49, 0x46, 0x46]) &&
      buffer.length > 12 &&
      buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  } else if (zipDocumentExtensions.has(extension)) {
    matches = startsWith(buffer, [0x50, 0x4b, 0x03, 0x04]) || startsWith(buffer, [0x50, 0x4b, 0x05, 0x06])
  } else if (oleDocumentExtensions.has(extension)) {
    matches = startsWith(buffer, [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1])
  } else if (textExtensions.has(extension)) {
    matches = looksLikeText(buffer)
  }

  if (!matches) {
    return { ok: false, error: `The file contents do not match a valid .${extension} file.` }
  }

  return {
    ok: true,
    extension,
    mimeType: extensionMime[extension],
    sizeBytes: buffer.length,
    checksum: crypto.createHash('sha256').update(buffer).digest('hex'),
    isImage: imageExtensions.has(extension),
    isPdf: pdfExtensions.has(extension),
    isText: textExtensions.has(extension),
  }
}

export async function storeUpload({ uploadsDir, buffer, originalName, inspection }) {
  const id = crypto.randomUUID()
  const storedName = `${id}.${inspection.extension}`
  const filePath = path.join(uploadsDir, storedName)
  await fs.writeFile(filePath, buffer, { mode: 0o600 })
  return {
    id,
    storedName,
    originalName: path.basename(String(originalName)).slice(0, 255),
    mimeType: inspection.mimeType,
    sizeBytes: inspection.sizeBytes,
    checksum: inspection.checksum,
  }
}

export function safeUploadPath(uploadsDir, storedName) {
  const resolved = path.resolve(uploadsDir, path.basename(storedName))
  const root = path.resolve(uploadsDir)
  if (!resolved.startsWith(root + path.sep)) throw new Error('Invalid attachment path.')
  return resolved
}

export async function removeStoredFile(uploadsDir, storedName) {
  try {
    await fs.unlink(safeUploadPath(uploadsDir, storedName))
  } catch {
    // A missing file is already effectively removed.
  }
}
