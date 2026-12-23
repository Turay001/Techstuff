import { chromium } from 'playwright'

const BASE = process.env.BASE_URL || 'http://127.0.0.1:4173'
const browser = await chromium.launch()

const results = { base: BASE, checks: [], issues: [] }
const check = (name, ok, detail) => {
  results.checks.push({ name, ok: Boolean(ok), detail })
  if (!ok) results.issues.push({ name, detail })
}

function relativeLuminance([r, g, b]) {
  const channel = (v) => {
    const c = v / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  }
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b)
}

function parseRgb(value = '') {
  const m = value.match(/rgba?\(([^)]+)\)/)
  if (!m) return null
  return m[1].split(',').map((n) => Number(n.trim())).slice(0, 3)
}

function contrast(a, b) {
  if (!a || !b) return null
  const l1 = relativeLuminance(a)
  const l2 = relativeLuminance(b)
  const hi = Math.max(l1, l2)
  const lo = Math.min(l1, l2)
  return Math.round(((hi + 0.05) / (lo + 0.05)) * 100) / 100
}

const workspace = { id: 1, name: 'Test Workspace', ownerName: 'Test User', ownerEmail: 'user@example.com', plan: 'free' }
const mockUser = { id: 'mock-user', name: 'Test User', email: 'user@example.com' }

async function makeContext(viewport = { width: 1366, height: 900 }) {
  const context = await browser.newContext({ viewport })
  const state = { signedIn: false, loginStatus: 200, registerStatus: 200, registerHits: 0, loginHits: 0 }

  const session = () => ({
    id: 'mock-session',
    token: 'mock-jwt-token',
    expiresAt: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
  })
  const authData = () => ({ session: session(), user: mockUser })

  await context.route('**/api/v1/ai/auth/config', (route) =>
    route.fulfill({ status: 404, contentType: 'application/json', body: '{}' }))

  await context.route('**/api/v1/ai/auth/me', (route) =>
    route.fulfill({
      status: state.signedIn ? 200 : 401,
      contentType: 'application/json',
      body: JSON.stringify(state.signedIn ? { workspace } : { error: { message: 'Not signed in' } }),
    }))

  await context.route('**/api/v1/ai/auth/neon/session', (route) => {
    state.signedIn = true
    route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ workspace }) })
  })

  // Better Auth-compatible Neon client mocks. Support both the local mock URL
  // used by test builds and a real Neon Auth URL in a production build.
  const handleAuthMock = (route) => {
    const request = route.request()
    const path = new URL(request.url()).pathname
    const headers = { 'content-type': 'application/json' }

    if (path.endsWith('/get-jwt-token')) {
      return route.fulfill({
        status: 200,
        headers,
        body: JSON.stringify({ token: state.signedIn ? 'mock-jwt-token' : null }),
      })
    }

    if (path.endsWith('/get-session')) {
      const data = state.signedIn ? authData() : { session: null, user: null }
      if (state.signedIn) headers['set-auth-jwt'] = 'mock-jwt-token'
      return route.fulfill({ status: 200, headers, body: JSON.stringify(data) })
    }

    if (path.endsWith('/sign-in/email')) {
      state.loginHits += 1
      if (state.loginStatus === 200) {
        state.signedIn = true
        headers['set-auth-jwt'] = 'mock-jwt-token'
        return route.fulfill({ status: 200, headers, body: JSON.stringify(authData()) })
      }
      return route.fulfill({
        status: state.loginStatus,
        headers,
        body: JSON.stringify({ message: 'Invalid email or password.' }),
      })
    }

    if (path.endsWith('/sign-up/email')) {
      state.registerHits += 1
      if (state.registerStatus === 200) {
        state.signedIn = true
        headers['set-auth-jwt'] = 'mock-jwt-token'
        return route.fulfill({ status: 200, headers, body: JSON.stringify(authData()) })
      }
      return route.fulfill({
        status: state.registerStatus,
        headers,
        body: JSON.stringify({ message: 'An account with this email already exists.' }),
      })
    }

    return route.fulfill({ status: 200, headers, body: JSON.stringify({ ok: true }) })
  }

  await context.route('**/__auth_mock__/**', handleAuthMock)
  await context.route('**/*neonauth*/**', handleAuthMock)
  await context.route('**/*.neon.tech/**', handleAuthMock)

  const page = await context.newPage()
  const errors = []
  page.on('pageerror', (e) => errors.push(String(e)))
  page.on('console', (m) => {
    // Expected 401/404 resource responses are part of the unauthenticated flow.
    if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errors.push(m.text())
  })
  return { context, page, state, errors }
}

// 1. Sign-in page structure.
{
  const { context, page, errors } = await makeContext()
  await page.goto(`${BASE}/auth?mode=login`, { waitUntil: 'networkidle' })
  await page.waitForSelector('h1')

  const view = await page.evaluate(() => {
    const q = (s) => document.querySelector(s)
    const rect = (s) => { const r = q(s)?.getBoundingClientRect(); return r ? { w: Math.round(r.width), h: Math.round(r.height) } : null }
    return {
      heading: q('h1')?.textContent?.trim(),
      tabs: [...document.querySelectorAll('button[type="button"]')].map((b) => b.textContent.trim()).filter((t) => /SIGN IN|CREATE ACCOUNT/.test(t)),
      emailLabel: Boolean([...document.querySelectorAll('label')].find((l) => l.textContent.includes('EMAIL'))),
      passwordType: q('input[type="password"]')?.type ?? null,
      toggleLabel: q('button[aria-label*="password" i]')?.getAttribute('aria-label') ?? null,
      socialButtons: [...document.querySelectorAll('button')].filter((b) => /GOOGLE|GITHUB|MICROSOFT/.test(b.textContent)).length,
      tabHeight: rect('button[type="button"]'),
      submitText: q('button[type="submit"]')?.textContent?.trim(),
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
    }
  })

  check('login heading', view.heading === 'Sign in to TechStuff', view.heading)
  check('login mode tabs', view.tabs.length === 2, view.tabs)
  check('login email label', view.emailLabel, view.emailLabel)
  check('login password masked', view.passwordType === 'password', view.passwordType)
  check('password toggle labelled', /show password/i.test(view.toggleLabel || ''), view.toggleLabel)
  check('social options rendered', view.socialButtons === 3, view.socialButtons)
  check('login primary action', /SIGN IN/.test(view.submitText || ''), view.submitText)
  check('login no horizontal overflow', view.scrollWidth <= view.clientWidth, view)
  check('login no runtime errors', errors.length === 0, errors)
  await context.close()
}

// 2. Empty sign-in uses native validation and focuses the email field.
{
  const { context, page } = await makeContext()
  await page.goto(`${BASE}/auth?mode=login`, { waitUntil: 'networkidle' })
  await page.locator('button[type="submit"]').click()
  await page.waitForTimeout(150)
  const view = await page.evaluate(() => ({
    activeTag: document.activeElement?.tagName,
    activeType: document.activeElement?.getAttribute('type'),
    validationMessage: document.activeElement?.validationMessage ?? '',
    required: document.querySelector('input[type="email"]')?.required,
    appAlert: Boolean(document.querySelector('[role="alert"]')),
  }))
  check('empty login focuses email', view.activeTag === 'INPUT' && view.activeType === 'email', view)
  check('empty login native message', Boolean(view.validationMessage), view.validationMessage)
  check('email required', view.required === true, view.required)
  check('empty login no duplicate app error', view.appAlert === false, view.appAlert)
  await context.close()
}

// 3. Failed sign-in shows an announced, readable error and recovers.
{
  const { context, page, state } = await makeContext()
  state.loginStatus = 401
  await page.goto(`${BASE}/auth?mode=login`, { waitUntil: 'networkidle' })
  await page.getByLabel('EMAIL').fill('user@example.com')
  await page.getByLabel('PASSWORD', { exact: true }).fill('wrongpass1')
  await page.locator('button[type="submit"]').click()
  await page.waitForSelector('[role="alert"]')
  const view = await page.evaluate(() => {
    const alert = document.querySelector('[role="alert"]')
    const button = document.querySelector('button[type="submit"]')
    let bg = document.body
    let bgColor = ''
    while (bg) {
      const c = getComputedStyle(bg).backgroundColor
      if (c && c !== 'rgba(0, 0, 0, 0)' && c !== 'transparent') { bgColor = c; break }
      bg = bg.parentElement
    }
    return {
      text: alert?.textContent?.trim(),
      color: alert ? getComputedStyle(alert).color : null,
      bgColor,
      buttonText: button?.textContent?.trim(),
      buttonDisabled: button?.disabled,
    }
  })
  check('failed login alert text', /Invalid email or password/.test(view.text || ''), view.text)
  check('failed login button recovers', !view.buttonDisabled && /SIGN IN/.test(view.buttonText || ''), view)
  check('error contrast >= 4.5', (contrast(parseRgb(view.color), parseRgb(view.bgColor)) ?? 0) >= 4.5, {
    color: view.color, bg: view.bgColor, ratio: contrast(parseRgb(view.color), parseRgb(view.bgColor)),
  })
  await context.close()
}

// 4. Successful sign-in routes to the requested destination.
{
  const { context, page, state } = await makeContext()
  await page.goto(`${BASE}/auth?mode=login&next=%2Faccount`, { waitUntil: 'networkidle' })
  await page.getByLabel('EMAIL').fill('user@example.com')
  await page.getByLabel('PASSWORD', { exact: true }).fill('Password123')
  await page.locator('button[type="submit"]').click()
  await page.waitForURL('**/account', { timeout: 10000 })
  check('successful login navigates', new URL(page.url()).pathname === '/account', page.url())
  check('successful login used one request', state.loginHits === 1, state.loginHits)
  await context.close()
}

// 5. Sign-up page structure.
{
  const { context, page, errors } = await makeContext()
  await page.goto(`${BASE}/auth?mode=register`, { waitUntil: 'networkidle' })
  const view = await page.evaluate(() => ({
    heading: document.querySelector('h1')?.textContent?.trim(),
    fields: [...document.querySelectorAll('label')].map((l) => l.textContent.trim()).filter((t) => /YOUR NAME|EMAIL|PASSWORD/.test(t)),
    guidance: document.body.innerText.includes('Use at least 8 characters'),
    submitText: document.querySelector('button[type="submit"]')?.textContent?.trim(),
  }))
  check('register heading', view.heading === 'Create your TechStuff account', view.heading)
  check('register has name field', view.fields.some((f) => f.includes('YOUR NAME')), view.fields)
  check('register has confirm field', view.fields.some((f) => f.includes('CONFIRM PASSWORD')), view.fields)
  check('register password guidance', view.guidance, view.guidance)
  check('register primary action', /CREATE ACCOUNT/.test(view.submitText || ''), view.submitText)
  check('register no runtime errors', errors.length === 0, errors)
  await context.close()
}

// 6. Password mismatch is caught before any network request.
{
  const { context, page, state } = await makeContext()
  await page.goto(`${BASE}/auth?mode=register`, { waitUntil: 'networkidle' })
  await page.getByLabel('YOUR NAME').fill('Test User')
  await page.getByLabel('EMAIL').fill('new@example.com')
  await page.getByLabel('PASSWORD', { exact: true }).fill('Password123')
  await page.getByLabel('CONFIRM PASSWORD').fill('Different123')
  await page.locator('button[type="submit"]').click()
  await page.waitForSelector('[role="alert"]')
  const text = await page.locator('[role="alert"]').textContent()
  check('password mismatch message', /Passwords do not match/.test(text || ''), text)
  check('password mismatch blocks request', state.registerHits === 0, state.registerHits)
  await context.close()
}

// 7. Password visibility toggle covers both password fields.
{
  const { context, page } = await makeContext()
  await page.goto(`${BASE}/auth?mode=register`, { waitUntil: 'networkidle' })
  await page.getByLabel('PASSWORD', { exact: true }).fill('Password123')
  await page.getByLabel('CONFIRM PASSWORD').fill('Password123')
  const toggle = page.locator('button[aria-label*="password" i]')
  await toggle.click()
  const shown = await page.evaluate(() => ({
    types: [...document.querySelectorAll('input[autocomplete="new-password"]')].map((i) => i.type),
    pressed: document.querySelector('button[aria-label*="password" i]')?.getAttribute('aria-pressed'),
    label: document.querySelector('button[aria-label*="password" i]')?.getAttribute('aria-label'),
  }))
  await toggle.click()
  const hidden = await page.evaluate(() => document.querySelector('input[type="password"]')?.type ?? null)
  check('toggle reveals both passwords', shown.types.length === 2 && shown.types.every((t) => t === 'text'), shown)
  check('toggle aria state', shown.pressed === 'true' && /hide password/i.test(shown.label || ''), shown)
  check('toggle re-masks passwords', hidden === 'password', hidden)
  await context.close()
}

// 8. Successful sign-up routes to the account area.
{
  const { context, page, state } = await makeContext()
  await page.goto(`${BASE}/auth?mode=register&next=%2Faccount`, { waitUntil: 'networkidle' })
  await page.getByLabel('YOUR NAME').fill('Test User')
  await page.getByLabel('EMAIL').fill('new@example.com')
  await page.getByLabel('PASSWORD', { exact: true }).fill('Password123')
  await page.getByLabel('CONFIRM PASSWORD').fill('Password123')
  await page.locator('button[type="submit"]').click()
  await page.waitForURL('**/account', { timeout: 10000 })
  check('successful register navigates', new URL(page.url()).pathname === '/account', page.url())
  check('successful register used one request', state.registerHits === 1, state.registerHits)
  await context.close()
}

// 9. Duplicate email error during sign-up.
{
  const { context, page, state } = await makeContext()
  state.registerStatus = 409
  await page.goto(`${BASE}/auth?mode=register`, { waitUntil: 'networkidle' })
  await page.getByLabel('YOUR NAME').fill('Test User')
  await page.getByLabel('EMAIL').fill('existing@example.com')
  await page.getByLabel('PASSWORD', { exact: true }).fill('Password123')
  await page.getByLabel('CONFIRM PASSWORD').fill('Password123')
  await page.locator('button[type="submit"]').click()
  await page.waitForSelector('[role="alert"]')
  const text = await page.locator('[role="alert"]').textContent()
  check('duplicate email alert', /already exists/.test(text || ''), text)
  await context.close()
}

// 10. Mode switching keeps URL and form in sync, and clears stale messages.
{
  const { context, page, state } = await makeContext()
  state.loginStatus = 401
  await page.goto(`${BASE}/auth?mode=login`, { waitUntil: 'networkidle' })
  await page.getByLabel('EMAIL').fill('user@example.com')
  await page.getByLabel('PASSWORD', { exact: true }).fill('wrongpass1')
  await page.locator('button[type="submit"]').click()
  await page.waitForSelector('[role="alert"]')

  await page.getByRole('button', { name: 'CREATE ACCOUNT' }).click()
  await page.waitForTimeout(150)
  const switched = await page.evaluate(() => ({
    path: location.search,
    heading: document.querySelector('h1')?.textContent?.trim(),
    alert: Boolean(document.querySelector('[role="alert"]')),
    nameField: Boolean([...document.querySelectorAll('label')].find((l) => l.textContent.includes('YOUR NAME'))),
  }))
  check('mode switch updates URL', /mode=register/.test(switched.path), switched.path)
  check('mode switch updates heading', switched.heading === 'Create your TechStuff account', switched.heading)
  check('mode switch clears error', switched.alert === false, switched.alert)
  check('mode switch reveals name field', switched.nameField, switched.nameField)

  await page.getByRole('button', { name: 'Sign in', exact: true }).click()
  await page.waitForTimeout(150)
  const back = await page.evaluate(() => ({ path: location.search, heading: document.querySelector('h1')?.textContent?.trim() }))
  check('mode switch back to login', /mode=login/.test(back.path) && back.heading === 'Sign in to TechStuff', back)
  await context.close()
}

// 11. Mobile 390x844 layout: tap targets, overflow, focusability.
{
  const { context, page, errors } = await makeContext({ width: 390, height: 844 })
  await page.goto(`${BASE}/auth?mode=register`, { waitUntil: 'networkidle' })
  const view = await page.evaluate(() => {
    const controls = [...document.querySelectorAll('button, input')].filter((el) => el.getBoundingClientRect().height > 0)
    const small = controls
      .map((el) => ({ tag: el.tagName, text: (el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 24), h: Math.round(el.getBoundingClientRect().height) }))
      .filter((c) => c.h < 44)
    return {
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
      controlCount: controls.length,
      small,
    }
  })
  check('mobile auth no overflow', view.scrollWidth <= view.clientWidth, view)
  check('mobile tap targets >= 44px', view.small.length === 0, view.small)
  check('mobile auth no runtime errors', errors.length === 0, errors)
  await context.close()
}

// 12. Keyboard reachability and active tab semantics.
{
  const { context, page } = await makeContext()
  await page.goto(`${BASE}/auth?mode=login`, { waitUntil: 'networkidle' })
  const tabs = await page.evaluate(() => [...document.querySelectorAll('button[type="button"]')]
    .filter((b) => /SIGN IN|CREATE ACCOUNT/.test(b.textContent || ''))
    .map((b) => ({ text: b.textContent.trim(), pressed: b.getAttribute('aria-pressed'), current: b.getAttribute('aria-current') })))
  check('mode tabs expose active state', tabs.some((t) => t.pressed === 'true' || t.current === 'true'), tabs)

  const focusOrder = []
  await page.keyboard.press('Tab')
  for (let i = 0; i < 30; i += 1) {
    focusOrder.push(await page.evaluate(() => {
      const el = document.activeElement
      return el ? `${el.tagName}:${(el.textContent || el.getAttribute('aria-label') || el.getAttribute('type') || '').trim().slice(0, 22)}` : 'NONE'
    }))
    await page.keyboard.press('Tab')
  }
  check('keyboard can reach auth tabs', focusOrder.some((f) => /BUTTON:SIGN IN/.test(f)), focusOrder)
  check('keyboard can reach email', focusOrder.some((f) => /INPUT:email/.test(f)), focusOrder)
  await context.close()
}

console.log(JSON.stringify(results, null, 2))
await browser.close()
