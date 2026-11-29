import { PageShell } from '../components/layout/PageShell'

export default function TermsPage() {
  return (
    <PageShell eyebrow="LEGAL" title="TERMS" intro="Draft terms for owner review. Replace with approved legal terms before public launch.">
      <div className="max-w-3xl space-y-6 text-sm leading-relaxed text-[var(--muted)]">
        <p>This website provides general information about TechStuff and its services. Service availability, pricing, timelines, and deliverables are agreed separately with clients or customers.</p>
        <p>Content on this site is provided for informational purposes and may be updated. Do not rely on unpublished or unverified details as final offers.</p>
        <p>Owner review required: confirm final terms, governing law, liability, and business registration details.</p>
      </div>
    </PageShell>
  )
}
