import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { PageShell } from '../../components/layout/PageShell'
import { aiApi, CATEGORY_LABELS, CATEGORY_OPTIONS, type AiWorkspace } from '../../lib/aiApi'

const EXAMPLES = [
  'Create an AI assistant for my clothing store. It should answer questions about products, recommend clothing, collect customer enquiries and notify me when customers want to place an order.',
  'Build a customer support agent for a software company that answers FAQs, troubleshoots common issues, and escalates complex cases to a human.',
  'Create an education tutor that helps students understand math topics, gives practice questions, and explains answers step by step.',
]

export default function AiCreatePage() {
  const nav = useNavigate()
  const [workspace, setWorkspace] = useState<AiWorkspace | null>(null)
  const [authChecked, setAuthChecked] = useState(false)
  const [name, setName] = useState('')
  const [category, setCategory] = useState('customer_support')
  const [requirements, setRequirements] = useState('')
  const [targetAudience, setTargetAudience] = useState('')
  const [description, setDescription] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [confirmed, setConfirmed] = useState(false)

  useEffect(() => { aiApi.me().then((d) => setWorkspace(d.workspace)).catch(() => {}).finally(() => setAuthChecked(true)) }, [])

  const canReview = name.trim().length >= 2 && requirements.trim().length >= 20

  async function submit() {
    setSubmitting(true); setError(''); setFieldErrors({})
    try {
      const idempotencyKey = (crypto?.randomUUID?.() || `idem_${Date.now()}_${Math.random().toString(16).slice(2)}`)
      const res = await aiApi.createBuild({
        name, category, requirements, targetAudience, description,
        preferredChannels: ['website_widget'], capabilities: [], constraints: [], knowledgeSources: [],
      }, idempotencyKey)
      nav(`/dashboard/ai/builds/${res.build.id}`)
    } catch (e: any) {
      setError(e.message || 'Could not start build.')
      setFieldErrors(e.fields || {})
    } finally { setSubmitting(false) }
  }

  return (
    <PageShell
      eyebrow="TechStuff Products"
      title="Create a custom AI agent"
      metaTitle="Create an AI Agent | TechStuff AI Agent"
      intro="Describe the agent you need in plain language. TechStuff will build and validate an agent specification, track progress, and save the generated agent to your workspace."
      breadcrumbs={[{ label: 'Products', to: '/products' }, { label: 'AI Agent', to: '/ai' }, { label: 'Create' }]}
    >
      {!authChecked && <p className="text-sm text-[var(--muted)]">Checking your workspace...</p>}
      {authChecked && !workspace && (
        <div className="panel p-6 max-w-2xl">
          <h2 className="font-display text-xl font-bold text-[var(--frost)]">Sign in to build an agent</h2>
          <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">You need a TechStuff AI Agent account to create, track, and manage agent builds.</p>
          <div className="mt-5 flex gap-3 flex-wrap">
            <Link to="/auth?next=/ai/create" className="btn-primary">[ SIGN IN / CREATE ACCOUNT ]</Link>
            <Link to="/ai/marketplace" className="btn-secondary">[ BROWSE MARKETPLACE ]</Link>
          </div>
        </div>
      )}

      {workspace && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="panel p-6 md:p-8">
              <p className="font-mono text-[10px] tracking-[0.18em] text-[var(--cryo)]">AGENT BUILDER</p>
              <h2 className="mt-3 font-display text-2xl font-bold text-[var(--frost)]">What should your agent do?</h2>
              <p className="mt-2 text-sm text-[var(--muted)]">Use plain language. Be specific about the task, audience, and actions the agent should take.</p>

              <label className="mt-6 block">
                <span className="font-mono text-[10px] tracking-[0.14em] text-[var(--muted)]">AGENT NAME *</span>
                <input value={name} onChange={(e) => setName(e.target.value)} className="mt-2 w-full border border-[var(--ice-line)] bg-transparent px-4 py-3 text-sm text-[var(--frost)] outline-none focus:border-[var(--cryo)]" placeholder="e.g. Fashion Store Assistant" />
                {fieldErrors.name && <span className="mt-2 block text-xs text-[var(--danger)]">{fieldErrors.name}</span>}
              </label>

              <label className="mt-5 block">
                <span className="font-mono text-[10px] tracking-[0.14em] text-[var(--muted)]">CATEGORY</span>
                <select value={category} onChange={(e) => setCategory(e.target.value)} className="mt-2 w-full border border-[var(--ice-line)] bg-[var(--obsidian)] px-4 py-3 text-sm text-[var(--frost)] outline-none focus:border-[var(--cryo)]">
                  {Object.entries(CATEGORY_OPTIONS).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
                </select>
              </label>

              <label className="mt-5 block">
                <span className="font-mono text-[10px] tracking-[0.14em] text-[var(--muted)]">WHAT SHOULD THIS AGENT DO? *</span>
                <textarea value={requirements} onChange={(e) => setRequirements(e.target.value)} rows={7} className="mt-2 w-full border border-[var(--ice-line)] bg-transparent px-4 py-3 text-sm text-[var(--frost)] outline-none focus:border-[var(--cryo)]" placeholder="Describe the agent's goal, users, tasks, tone, and any rules..." />
                {fieldErrors.requirements && <span className="mt-2 block text-xs text-[var(--danger)]">{fieldErrors.requirements}</span>}
              </label>

              <label className="mt-5 block">
                <span className="font-mono text-[10px] tracking-[0.14em] text-[var(--muted)]">TARGET AUDIENCE (OPTIONAL)</span>
                <input value={targetAudience} onChange={(e) => setTargetAudience(e.target.value)} className="mt-2 w-full border border-[var(--ice-line)] bg-transparent px-4 py-3 text-sm text-[var(--frost)] outline-none focus:border-[var(--cryo)]" placeholder="e.g. Online clothing customers" />
              </label>

              <label className="mt-5 block">
                <span className="font-mono text-[10px] tracking-[0.14em] text-[var(--muted)]">SHORT DESCRIPTION (OPTIONAL)</span>
                <input value={description} onChange={(e) => setDescription(e.target.value)} className="mt-2 w-full border border-[var(--ice-line)] bg-transparent px-4 py-3 text-sm text-[var(--frost)] outline-none focus:border-[var(--cryo)]" placeholder="One-line summary" />
              </label>

              {error && <p className="mt-4 text-sm text-[var(--danger)]">{error}</p>}

              {!confirmed ? (
                <div className="mt-7">
                  <button type="button" className="btn-primary" disabled={!canReview} onClick={() => setConfirmed(true)}>[ REVIEW BUILD REQUEST ]</button>
                </div>
              ) : (
                <div className="mt-7 border border-[rgba(124,232,255,0.25)] p-5">
                  <p className="font-mono text-[10px] tracking-[0.16em] text-[var(--cryo)]">REVIEW BEFORE SUBMIT</p>
                  <dl className="mt-4 space-y-3 text-sm">
                    <div><dt className="text-[var(--muted)]">Name</dt><dd className="text-[var(--frost)]">{name}</dd></div>
                    <div><dt className="text-[var(--muted)]">Category</dt><dd className="text-[var(--frost)]">{CATEGORY_LABELS[category]}</dd></div>
                    <div><dt className="text-[var(--muted)]">Requirements</dt><dd className="text-[var(--frost)] whitespace-pre-wrap">{requirements}</dd></div>
                    {targetAudience && <div><dt className="text-[var(--muted)]">Audience</dt><dd className="text-[var(--frost)]">{targetAudience}</dd></div>}
                  </dl>
                  <p className="mt-4 text-xs leading-relaxed text-[var(--muted)]">This will create a build request, generate and validate the agent specification, and save the result to your workspace. You can track progress from your dashboard.</p>
                  <div className="mt-5 flex gap-3 flex-wrap">
                    <button type="button" className="btn-primary" disabled={submitting} onClick={submit}>{submitting ? '[ SUBMITTING... ]' : '[ CONFIRM & BUILD AGENT ]'}</button>
                    <button type="button" className="btn-secondary" disabled={submitting} onClick={() => setConfirmed(false)}>[ EDIT ]</button>
                  </div>
                </div>
              )}
            </div>
          </div>

          <aside className="lg:col-span-5">
            <div className="panel p-6">
              <p className="font-mono text-[10px] tracking-[0.16em] text-[var(--muted)]">EXAMPLE IDEAS</p>
              <div className="mt-4 space-y-3">
                {EXAMPLES.map((ex) => (
                  <button key={ex} type="button" onClick={() => { setRequirements(ex); setConfirmed(false); }} className="block w-full border border-[var(--ice-line)] p-4 text-left text-sm leading-relaxed text-[var(--muted)] hover:border-[rgba(124,232,255,0.3)] hover:text-[var(--frost)]">
                    {ex}
                  </button>
                ))}
              </div>
            </div>
            <div className="panel p-6 mt-5">
              <p className="font-mono text-[10px] tracking-[0.16em] text-[var(--muted)]">WORKSPACE</p>
              <p className="mt-2 text-sm text-[var(--frost)]">{workspace.name}</p>
              <p className="mt-1 text-xs text-[var(--muted)]">{workspace.ownerEmail}</p>
            </div>
          </aside>
        </div>
      )}
    </PageShell>
  )
}
