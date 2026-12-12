import crypto from 'node:crypto'
import { readEnv } from './env.mjs'

/**
 * Minimal S3-compatible object storage helper for Neon Object Storage.
 * Uses AWS env vars provisioned by Neon. No credentials exposed to frontend.
 * NOTE: This is a foundation module; app routes must enforce workspace ownership before use.
 */
export function getObjectStorageConfig() {
  const endpoint = readEnv('AWS_ENDPOINT_URL_S3')
  const region = readEnv('AWS_REGION', 'auto')
  const bucket = readEnv('OBJECT_STORAGE_BUCKET', 'uploads')
  const accessKeyId = readEnv('AWS_ACCESS_KEY_ID')
  const secretAccessKey = readEnv('AWS_SECRET_ACCESS_KEY')
  return {
    endpoint,
    region,
    bucket,
    accessKeyId,
    secretAccessKey,
    configured: Boolean(endpoint && accessKeyId && secretAccessKey && bucket),
  }
}

export function makeStorageKey({ workspaceId, purpose, filename }) {
  const safe = String(filename || 'file').replace(/[^a-zA-Z0-9._-]+/g, '_').slice(0, 120) || 'file'
  const id = crypto.randomUUID()
  return `workspaces/${workspaceId}/${purpose || 'knowledge'}/${id}-${safe}`
}

export async function putObject({ key, body, contentType }) {
  const cfg = getObjectStorageConfig()
  if (!cfg.configured) throw new Error('Object storage is not configured.')
  // Use dynamic import to avoid hard dependency issues in environments without SDK.
  const { S3Client, PutObjectCommand } = await import('@aws-sdk/client-s3')
  const client = new S3Client({
    region: cfg.region,
    endpoint: cfg.endpoint,
    credentials: { accessKeyId: cfg.accessKeyId, secretAccessKey: cfg.secretAccessKey },
    forcePathStyle: true,
  })
  await client.send(new PutObjectCommand({ Bucket: cfg.bucket, Key: key, Body: body, ContentType: contentType }))
  return { bucket: cfg.bucket, key }
}

export async function getSignedObjectUrl({ key, expiresIn = 300 }) {
  const cfg = getObjectStorageConfig()
  if (!cfg.configured) throw new Error('Object storage is not configured.')
  const { S3Client, GetObjectCommand } = await import('@aws-sdk/client-s3')
  const { getSignedUrl } = await import('@aws-sdk/s3-request-presigner')
  const client = new S3Client({
    region: cfg.region,
    endpoint: cfg.endpoint,
    credentials: { accessKeyId: cfg.accessKeyId, secretAccessKey: cfg.secretAccessKey },
    forcePathStyle: true,
  })
  return getSignedUrl(client, new GetObjectCommand({ Bucket: cfg.bucket, Key: key }), { expiresIn })
}

export async function deleteObject({ key }) {
  const cfg = getObjectStorageConfig()
  if (!cfg.configured) throw new Error('Object storage is not configured.')
  const { S3Client, DeleteObjectCommand } = await import('@aws-sdk/client-s3')
  const client = new S3Client({
    region: cfg.region,
    endpoint: cfg.endpoint,
    credentials: { accessKeyId: cfg.accessKeyId, secretAccessKey: cfg.secretAccessKey },
    forcePathStyle: true,
  })
  await client.send(new DeleteObjectCommand({ Bucket: cfg.bucket, Key: key }))
  return { bucket: cfg.bucket, key, deleted: true }
}
