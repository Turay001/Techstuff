import { Link } from 'react-router-dom'
import { PageShell } from '../components/layout/PageShell'

export default function AccessibilityPage() {
  return (
    <PageShell
      eyebrow="Legal"
      title="Accessibility"
      intro="TechStuff aims to make this website welcoming, usable and accessible for everyone. This statement reflects the current implementation and we recommend owner review before public launch."
      metaDescription="Accessibility information for the TechStuff website, including keyboard support, reduced motion and the non-WebGL fallback."
    >
      <div className="panel max-w-3xl space-y-6 p-6 text-sm leading-relaxed text-[var(--muted)] md:p-8">
        <p>
          The site includes semantic structure, skip links, visible focus styles, keyboard-operable dialogs, form labels and error messages, reduced-motion handling, and a non-WebGL static version of the home experience.
        </p>
        <p>
          The immersive home page uses a 3D environment. When WebGL is unavailable, the same core content is presented in a static layout. A standard organisation page is reachable from the home screen if the experience is difficult to use.
        </p>
        <p>
          Known limitations may exist in 3D interactions, third-party/browser behaviour and content that is still being verified. We welcome feedback to improve accessibility.
        </p>
        <p className="border-t border-[var(--ice-line)] pt-6 text-[var(--muted)]">
          To report an accessibility issue, use the <Link to="/contact" className="text-[var(--cryo)] hover:text-[var(--frost)]">contact page</Link> or WhatsApp. Owner review required before public launch.
        </p>
      </div>
    </PageShell>
  )
}
