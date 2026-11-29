import { PageShell } from '../components/layout/PageShell'

export default function ProjectsPage() {
  return (
    <PageShell eyebrow="PROJECTS" title="WHAT WE'VE BUILT" intro="Verified project case studies will be published here. We do not list placeholder or invented work.">
      <div className="panel p-6 md:p-8 text-sm text-[var(--muted)]">
        <p className="font-mono text-[11px] tracking-[0.14em] text-[var(--frost)]">PROJECTS PENDING VERIFICATION</p>
        <p className="mt-4 max-w-2xl leading-relaxed">Real project descriptions, screenshots, roles, technologies, and links will appear once owner-verified content is supplied. See <code className="font-mono text-[0.95em] text-[var(--frost)]">docs/CONTENT_GAPS.md</code> in the repository for the tracking list.</p>
      </div>
    </PageShell>
  )
}
