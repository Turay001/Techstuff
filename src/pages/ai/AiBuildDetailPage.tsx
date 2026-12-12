import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { PageShell } from '../../components/layout/PageShell'
import { aiApi, CATEGORY_LABELS, type AiBuild } from '../../lib/aiApi'

export default function AiBuildDetailPage() {
  const { buildId = '' } = useParams()
  const [build, setBuild] = useState<AiBuild | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState('')

  async function load() {
    try { const d = await aiApi.build(buildId); setBuild(d.build); setError('') }
    catch (e: any) { setError(e.message) }
  }

  useEffect(() => { load() }, [buildId])

  useEffect(() => {
    if (!build || ['completed', 'failed', 'cancelled'].includes(build.status)) return
    const es = new EventSource(`/api/v1/agent-builds/${encodeURIComponent(buildId)}/events`)
    es.addEventListener('build', (ev: MessageEvent) => {
      try { setBuild(JSON.parse(ev.data)) } catch {}
    })
    es.addEventListener('done', () => es.close())
    es.onerror = () => { es.close() }
    const poll = setInterval(load, 5000)
    return () => { es.close(); clearInterval(poll) }
  }, [buildId, build?.status])

  async function retry() { setBusy('retry'); try { const r = await aiApi.retryBuild(buildId); setBuild(r.build) } finally { setBusy('') } }
  async function cancel() { setBusy('cancel'); try { const r = await aiApi.cancelBuild(buildId); setBuild(r.build) } finally { setBusy('') } }

  if (error) return <PageShell eyebrow="AI Agent" title="Build" intro={error}><Link to="/dashboard/ai/builds" className="btn-secondary">[ BACK TO BUILDS ]</Link></PageShell>
  if (!build) return <PageShell eyebrow="AI Agent" title="Loading build..." intro="Please wait."><p className="text-sm text-[var(--muted)]">Loading...</p></PageShell>

  return (
    <PageShell
      eyebrow="AI Agent"
      title={build.request?.name || 'Agent Build'}
      metaTitle={`Build ${build.request?.name || ''} | TechStuff AI`}
      intro={`Status: ${build.status}. ${build.progressMessage || ''}`}
      breadcrumbs={[{ label: 'Products', to: '/products' }, { label: 'AI Agent', to: '/ai' }, { label: 'Dashboard', to: '/dashboard/ai' }, { label: 'Builds', to: '/dashboard/ai/builds' }, { label: build.request?.name || build.id }]}
      actions={
        <>
          {build.status === 'failed' && <button className="btn-primary" onClick={retry} disabled={!!busy}>{busy === 'retry' ? '[ RETRYING... ]' : '[ RETRY BUILD ]'}</button>}
          {['queued', 'submitted', 'processing'].includes(build.status) && <button className="btn-secondary" onClick={cancel} disabled={!!busy}>{busy === 'cancel' ? '[ CANCELLING... ]' : '[ CANCEL ]'}</button>}
          {build.resultAgentId && <Link to="/dashboard/ai/agents" className="btn-primary">[ VIEW AGENTS ]</Link>}
        </>
      }
    >
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="panel p-6 lg:col-span-7">
          <p className="font-mono text-[10px] tracking-[0.16em] text-[var(--cryo)]">BUILD PROGRESS</p>
          <div className="mt-5 space-y-0">
            {build.steps.map((s) => (
              <div key={s.stage} className="flex gap-4 border-t border-[var(--ice-line)] py-3">
                <span className={`mt-1 inline-block h-2.5 w-2.5 shrink-0 rounded-full ${s.status === 'completed' ? 'bg-[var(--cryo)]' : s.status === 'processing' ? 'bg-amber-400' : s.status === 'failed' ? 'bg-[var(--danger)]' : 'bg-[rgba(232,238,242,0.2)]'}`} aria-hidden="true" />
                <div>
                  <p className={`text-sm ${s.status === 'pending' ? 'text-[var(--muted)]' : 'text-[var(--frost)]'}`}>{s.label}</p>
                  {s.message && <p className="mt-1 text-xs text-[var(--muted)]">{s.message}</p>}
                </div>
                <span className="ml-auto font-mono text-[9px] tracking-[0.12em] text-[var(--muted)]">{s.status}</span>
              </div>
            ))}
          </div>
          {build.errorMessage && <div className="mt-6 border border-[var(--danger-border)] p-4 text-sm text-[var(--danger)]">{build.errorMessage}</div>}
        </div>

        <aside className="panel p-6 lg:col-span-5 h-fit">
          <p className="font-mono text-[10px] tracking-[0.16em] text-[var(--muted)]">REQUEST SUMMARY</p>
          <dl className="mt-4 space-y-3 text-sm">
            <div><dt className="text-[var(--muted)]">Category</dt><dd className="text-[var(--frost)]">{CATEGORY_LABELS[build.request?.category] || build.request?.category}</dd></div>
            <div><dt className="text-[var(--muted)]">Audience</dt><dd className="text-[var(--frost)]">{build.request?.target_audience || '—'}</dd></div>
            <div><dt className="text-[var(--muted)]">Created</dt><dd className="text-[var(--frost)]">{new Date(build.createdAt).toLocaleString()}</dd></div>
            <div><dt className="text-[var(--muted)]">Build ID</dt><dd className="font-mono text-xs text-[var(--frost)] break-all">{build.id}</dd></div>
          </dl>
          <div className="mt-5 border-t border-[var(--ice-line)] pt-4">
            <p className="text-[var(--muted)] text-sm">Requirements</p>
            <p className="mt-2 text-sm leading-relaxed text-[var(--frost)] whitespace-pre-wrap">{build.request?.requirements}</p>
          </div>
        </aside>
      </div>
    </PageShell>
  )
}
