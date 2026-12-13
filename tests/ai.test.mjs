import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { after, before, describe, it } from 'node:test'
import { createApp } from '../server/app.mjs'

let app
let server
let baseUrl
let tempDir
let cookie

async function api(pathname, { method = 'GET', body, headers = {} } = {}) {
  const response = await fetch(`${baseUrl}${pathname}`, {
    method,
    headers: {
      Accept: 'application/json',
      ...(body ? { 'Content-Type': 'application/json' } : {}),
      ...(cookie ? { Cookie: cookie } : {}),
      ...headers,
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  const text = await response.text()
  let data = null
  if (text) {
    try { data = JSON.parse(text) } catch { data = text }
  }
  return { response, data }
}

async function waitForCompletedBuild(buildId, timeout = 8000) {
  const startedAt = Date.now()
  while (Date.now() - startedAt < timeout) {
    const { response, data } = await api(`/api/v1/agent-builds/${encodeURIComponent(buildId)}`)
    assert.equal(response.status, 200)
    if (['completed', 'failed'].includes(data.build.status)) return data.build
    await new Promise((resolve) => setTimeout(resolve, 100))
  }
  throw new Error('Timed out waiting for the local build to finish.')
}

describe('TechStuff AI agent builder', () => {
  before(async () => {
    for (const key of [
      'N8N_FACTORY_ENABLED',
      'N8N_AGENT_FACTORY_WEBHOOK_URL',
      'N8N_WEBHOOK_SECRET',
      'N8N_CALLBACK_SECRET',
      'APP_ORIGIN',
    ]) {
      delete process.env[key]
    }

    tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'techstuff-ai-test-'))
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

    server = await new Promise((resolve) => {
      const instance = app.app.listen(0, '127.0.0.1', () => resolve(instance))
    })
    baseUrl = `http://127.0.0.1:${server.address().port}`

    const registered = await api('/api/v1/ai/auth/register', {
      method: 'POST',
      body: {
        name: 'AI Test Workspace',
        ownerName: 'AI Test Owner',
        email: 'ai-owner@example.com',
        password: 'test-password-123',
      },
    })
    assert.equal(registered.response.status, 201)
    const setCookies = registered.response.headers.getSetCookie()
    const session = setCookies.find((value) => value.startsWith('ts_ai_session='))
    assert.ok(session)
    cookie = session.split(';')[0]
  })

  after(async () => {
    if (server) await new Promise((resolve) => server.close(resolve))
    app?.close()
    if (tempDir) await fs.rm(tempDir, { recursive: true, force: true })
  })

  it('creates an agent even when the external factory is not configured', async () => {
    const created = await api('/api/v1/agent-builds', {
      method: 'POST',
      body: {
        name: 'Store Support Assistant',
        category: 'customer_support',
        requirements: 'Answer customer questions about products, recommend suitable items, and hand off order or refund issues to a human.',
        targetAudience: 'Online store customers',
        preferredChannels: ['website_widget'],
        capabilities: [],
        constraints: ['Never promise a refund without human approval.'],
        knowledgeSources: ['Product catalogue'],
      },
      headers: { 'x-idempotency-key': 'ai-local-build-1' },
    })
    assert.equal(created.response.status, 201)
    const build = await waitForCompletedBuild(created.data.build.id)
    assert.equal(build.status, 'completed')
    assert.ok(build.resultAgentId)
    assert.equal(build.currentStage, 'completed')
    assert.ok(build.request.description.length > 0, 'description should be derived from requirements')
    assert.ok(build.steps.every((step) => step.status === 'completed'))

    const agents = await api('/api/v1/ai/agents')
    assert.equal(agents.response.status, 200)
    const agent = agents.data.items.find((item) => item.id === build.resultAgentId)
    assert.ok(agent)
    assert.equal(agent.category, 'customer_support')
    assert.match(agent.specification.instructions, /Store Support Assistant/)
    assert.match(agent.specification.instructions, /refund issues to a human/i)
    assert.ok(agent.capabilities.includes('answer_questions'))
    assert.ok(agent.tools.includes('knowledge_base'))
    assert.equal(agent.guardrails.protect_personal_data, true)
  })

  it('accepts legacy categories and normalises them to the factory contract', async () => {
    const created = await api('/api/v1/agent-builds', {
      method: 'POST',
      body: {
        name: 'Maths Tutor',
        category: 'education',
        requirements: 'Help students understand maths topics with step-by-step explanations and practice questions.',
      },
      headers: { 'x-idempotency-key': 'ai-local-build-2' },
    })
    assert.equal(created.response.status, 201)
    assert.equal(created.data.build.request.category, 'education_tutor')
    const build = await waitForCompletedBuild(created.data.build.id)
    assert.equal(build.status, 'completed')

    const agents = await api('/api/v1/ai/agents')
    const agent = agents.data.items.find((item) => item.id === build.resultAgentId)
    assert.ok(agent)
    assert.equal(agent.category, 'education_tutor')
  })

  it('rejects an unknown category', async () => {
    const created = await api('/api/v1/agent-builds', {
      method: 'POST',
      body: {
        name: 'Bad Category Agent',
        category: 'not_a_real_category',
        requirements: 'This request is long enough to pass the requirements validation rule.',
      },
    })
    assert.equal(created.response.status, 422)
    assert.equal(created.data.error.fields.category, 'Choose a valid category.')
  })
})
