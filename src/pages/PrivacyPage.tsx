import { PageShell } from '../components/layout/PageShell'

export default function PrivacyPage() {
  return (
    <PageShell eyebrow="LEGAL" title="PRIVACY" intro="This draft describes how this website currently behaves. It should be reviewed by the owner before public launch.">
      <div className="panel max-w-3xl space-y-6 p-6 text-sm leading-relaxed text-[var(--muted)] md:p-8">
        <p>This site currently does not include a configured contact form or analytics integration in the repository. If you contact TechStuff by email, your message is handled through your email provider and TechStuff’s inbox.</p>
        <p>Audio preference may be stored in your browser local storage. No advertising trackers are intentionally added by this codebase.</p>
        <p className="border-t border-[var(--ice-line)] pt-6 text-[var(--muted)]">Owner review required: confirm final privacy policy, data processors, retention, and legal contact details before publishing.</p>
      </div>
    </PageShell>
  )
}
