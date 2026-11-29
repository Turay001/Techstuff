import { PageShell } from '../components/layout/PageShell'

export default function AccessibilityPage() {
  return (
    <PageShell eyebrow="LEGAL" title="ACCESSIBILITY" intro="TechStuff aims to make this website usable and accessible. This statement reflects the current implementation and should be reviewed by the owner.">
      <div className="max-w-3xl space-y-6 text-sm leading-relaxed text-[var(--muted)]">
        <p>The site includes semantic structure, skip links, focus styles, keyboard-operable dialogs, reduced-motion handling, and a non-WebGL fallback/static content path.</p>
        <p>Known limitations may exist in 3D interactions, third-party/browser behavior, and unverified content areas. We welcome feedback to improve accessibility.</p>
        <p>Contact: use the email on the Contact page to report accessibility issues.</p>
      </div>
    </PageShell>
  )
}
