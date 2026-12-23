import path from 'node:path'
import { createApp } from './app.mjs'
import { loadEnvironment, readEnv } from './env.mjs'

loadEnvironment()

const dbProvider = readEnv('DB_PROVIDER', 'sqlite').toLowerCase()
if (dbProvider !== 'sqlite') {
  console.error(
    `[api] DB_PROVIDER=${dbProvider} is not supported by the runtime yet. SQLite remains the active runtime until the async Postgres adapter/cutover is completed. See docs/TECHSTUFF_DATABASE_CUTOVER.md.`,
  )
  process.exit(1)
}

const rootDir = process.cwd()
const dataDir = path.resolve(readEnv('DATA_DIR', path.join(rootDir, 'data')))
const databaseFile = path.resolve(readEnv('DB_FILE', path.join(dataDir, 'techstuff.sqlite')))
const port = Number.parseInt(readEnv('PORT', '8787'), 10)
const origin = readEnv('APP_ORIGIN', `http://localhost:${port}`)
const secureCookies = readEnv('NODE_ENV') === 'production' || origin.startsWith('https://')

const bootstrapAdmin =
  readEnv('ADMIN_EMAIL') && readEnv('ADMIN_PASSWORD')
    ? {
        email: readEnv('ADMIN_EMAIL'),
        name: readEnv('ADMIN_NAME', 'TechStuff Admin'),
        password: readEnv('ADMIN_PASSWORD'),
        role: readEnv('ADMIN_ROLE', 'admin'),
      }
    : null

const { app, db, close } = await createApp({
  dataDir,
  databaseFile,
  rootDir,
  secureCookies,
  bootstrapAdmin,
})

const adminCount = Number(db.prepare('SELECT COUNT(*) AS count FROM admin_users').get().count)
if (adminCount === 0) {
  console.warn(
    '[api] No admin account exists. Run `npm run admin:create -- <email> <name>` or set ADMIN_EMAIL and ADMIN_PASSWORD before first start.',
  )
}

const server = app.listen(port, () => {
  console.log(`[api] TechStuff request desk listening on http://localhost:${port}`)
  console.log(`[api] Data directory: ${dataDir}`)
})

function shutdown(signal) {
  console.log(`[api] ${signal} received, shutting down.`)
  server.close(() => {
    close()
    process.exit(0)
  })
  setTimeout(() => process.exit(1), 10_000).unref()
}

process.on('SIGTERM', () => shutdown('SIGTERM'))
process.on('SIGINT', () => shutdown('SIGINT'))
