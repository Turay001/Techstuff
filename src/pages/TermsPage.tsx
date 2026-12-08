import { Link } from 'react-router-dom'
import { PageShell } from '../components/layout/PageShell'

export default function TermsPage() {
  return (
    <PageShell
      eyebrow="Legal"
      title="Terms"
      intro="The terms that apply when you use the TechStuff website and its content."
      metaDescription="Website terms for TechStuff, covering use of this site, service enquiries, product information, Academy registration and content."
    >
      <div className="panel max-w-3xl space-y-6 p-6 text-sm leading-relaxed text-[var(--muted)] md:p-8">
        <p>
          This website provides general information about TechStuff, its services, products and TechStuff Academy. Service availability, pricing, timelines and deliverables are agreed separately with clients or customers.
        </p>
        <p>
          Product pages may describe concepts, potential capabilities or work in progress. A product is not represented as publicly available unless its published status confirms that it is. Academy course details are valid only for the course record shown and may be updated or closed.
        </p>
        <p>
          Content on this site is provided for informational purposes and may change. Please do not rely on unpublished or unverified details as a final offer, quotation or commitment.
        </p>
        <p className="border-t border-[var(--ice-line)] pt-6 text-[var(--muted)]">
          For questions about these terms, use the <Link to="/contact" className="text-[var(--cryo)] hover:text-[var(--frost)]">contact page</Link>.
        </p>
      </div>
    </PageShell>
  )
}
