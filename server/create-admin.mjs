import path from 'node:path'
import { createAdminUser } from './auth.mjs'
import { openDatabase } from './db.mjs'
import { loadEnvironment, readEnv } from './env.mjs'

loadEnvironment()

const [emailArg, nameArg, passwordArg] = process.argv.slice(2)
const email = emailArg || readEnv('ADMIN_EMAIL')
const name = nameArg || readEnv('ADMIN_NAME', 'TechStuff Admin')
const password = passwordArg || readEnv('ADMIN_PASSWORD')
const role = readEnv('ADMIN_ROLE', 'admin')

if (!email || !name || !password) {
  console.error(
    'Usage: npm run admin:create -- <email> <name> <password>\n' +
      'Or set ADMIN_EMAIL, ADMIN_NAME and ADMIN_PASSWORD in the environment.',
  )
  process.exit(1)
}

if (passwordArg) {
  console.warn('[admin] Passing a password as an argument leaves it in shell history. Prefer ADMIN_PASSWORD.')
}

const dataDir = path.resolve(readEnv('DATA_DIR', path.join(process.cwd(), 'data')))
const databaseFile = path.resolve(readEnv('DB_FILE', path.join(dataDir, 'techstuff.sqlite')))
const store = openDatabase({ dataDir, databaseFile })
try {
  const user = await createAdminUser(store.db, { email, name, password, role })
  console.log(`[admin] ${user.role} account ready: ${user.email} (${user.name})`)
} catch (error) {
  console.error(`[admin] ${error.message}`)
  process.exitCode = 1
} finally {
  store.close()
}
