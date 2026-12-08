import { Link } from 'react-router-dom'
import { faqs } from '../content/faq'
import { company } from '../content/company'
import { useStructuredData } from '../lib/seo'
import { PageShell } from '../components/layout/PageShell'

export default function FaqPage() {
  useStructuredData('faq-page', {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: { '@type': 'Answer', text: faq.answer },
    })),
    publisher: { '@id': `${company.website}/#organization` },
  })

  return (
    <PageShell
      eyebrow="FAQ"
      title="Common questions."
      intro="Practical answers about TechStuff, its services, products and Academy."
      metaDescription="Answers to common questions about TechStuff services, products, Academy training, enquiries, partnerships and how to get in touch with the team."
      actions={<Link to="/contact" className="btn-primary">[ ASK SOMETHING ELSE ]</Link>}
    >
      <div className="space-y-4">
        {faqs.map((faq) => (
          <details key={faq.question} className="panel group p-5 md:p-6">
            <summary className="cursor-pointer list-none font-display text-xl font-bold tracking-[-0.01em] text-[var(--frost)] transition-colors group-open:text-[var(--cryo)]">
              <span className="flex items-center justify-between gap-4">
                <span>{faq.question}</span>
                <span className="font-mono text-sm text-[var(--muted)] group-open:text-[var(--cryo)]" aria-hidden="true">
                  <span className="group-open:hidden">+</span>
                  <span className="hidden group-open:inline">-</span>
                </span>
              </span>
            </summary>
            <p className="mt-4 max-w-3xl text-sm leading-relaxed text-[var(--muted)] md:text-base">{faq.answer}</p>
          </details>
        ))}
      </div>
    </PageShell>
  )
}
