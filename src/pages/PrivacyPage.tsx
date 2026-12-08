import { Link } from 'react-router-dom'
import { PageShell } from '../components/layout/PageShell'

export default function PrivacyPage() {
  return (
    <PageShell
      eyebrow="Legal"
      title="Privacy"
      intro="How TechStuff handles information you share through this website and when you contact us."
      metaDescription="Privacy information for the TechStuff website, including how contact and partnership enquiries are handled and what choices you have."
    >
      <div className="panel max-w-3xl space-y-6 p-6 text-sm leading-relaxed text-[var(--muted)] md:p-8">
        <p>
          This website does not include third-party analytics or advertising trackers by default. A browser local-storage preference may be used to remember whether sound is enabled on the immersive home experience.
        </p>
        <p>
          The contact and partnership forms are configured to either submit to an operator-provided endpoint or prepare a message in your email app or WhatsApp. When no endpoint is configured, the website does not receive or store the content of your message; it is sent only when you choose to send it from your own email or WhatsApp account.
        </p>
        <p>
          If you contact TechStuff directly, your message is handled through the relevant email, WhatsApp or form provider. Please do not send sensitive personal, financial or identity documents unless TechStuff has confirmed a secure channel for them.
        </p>
        <p>
          Academy payment details are shown for the specific course listed. Payment verification is handled by TechStuff Academy. Please confirm current registration and payment instructions on the Academy page before making a payment.
        </p>
        <p className="border-t border-[var(--ice-line)] pt-6 text-[var(--muted)]">
          For privacy questions, use the <Link to="/contact" className="text-[var(--cryo)] hover:text-[var(--frost)]">contact page</Link>.
        </p>
      </div>
    </PageShell>
  )
}
