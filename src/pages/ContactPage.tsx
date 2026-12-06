import { Link } from 'react-router-dom'
import { company } from '../content/company'
import { contact } from '../content/contact'
import { PageShell } from '../components/layout/PageShell'
import { ContactForm } from '../components/forms/ContactForm'

export default function ContactPage() {
  const whatsapp = `https://wa.me/${company.phone.whatsapp}`

  return (
    <PageShell
      eyebrow={contact.eyebrow}
      title={contact.heading}
      intro={contact.intro}
      metaDescription="Contact TechStuff about software development, AI automation, IT support, networking, creative services, products, partnerships or TechStuff Academy."
    >
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <div className="panel p-6 md:p-8">
            <h2 className="font-display text-2xl font-bold tracking-[-0.025em] text-[var(--frost)] md:text-3xl">
              {contact.formHeading}
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[var(--muted)]">{contact.formIntro}</p>
            <div className="mt-7">
              <ContactForm />
            </div>
          </div>
        </div>

        <aside className="h-fit space-y-5 lg:col-span-5">
          <div className="panel p-6">
            <p className="font-mono text-[10px] tracking-[0.16em] text-[var(--frost)]">DIRECT CHANNELS</p>
            <dl className="mt-3">
              <div className="border-t border-[var(--ice-line)] py-4">
                <dt className="font-mono text-[9px] uppercase tracking-[0.14em] text-[var(--muted)]">WhatsApp</dt>
                <dd className="mt-1.5 text-sm text-[var(--frost)]">
                  <a href={whatsapp} target="_blank" rel="noreferrer noopener" className="transition-colors hover:text-[var(--cryo)]">
                    {company.phone.display}
                  </a>
                </dd>
              </div>
              <div className="border-t border-[var(--ice-line)] py-4">
                <dt className="font-mono text-[9px] uppercase tracking-[0.14em] text-[var(--muted)]">Email</dt>
                <dd className="mt-1.5 text-sm text-[var(--frost)]">
                  {company.email ? (
                    <a href={`mailto:${company.email}`} className="transition-colors hover:text-[var(--cryo)]">{company.email}</a>
                  ) : (
                    <span className="text-[var(--muted)]">Official email to be confirmed</span>
                  )}
                </dd>
              </div>
              <div className="border-t border-[var(--ice-line)] py-4">
                <dt className="font-mono text-[9px] uppercase tracking-[0.14em] text-[var(--muted)]">Location</dt>
                <dd className="mt-1.5 text-sm text-[var(--frost)]">{company.location.display}</dd>
              </div>
              <div className="border-t border-[var(--ice-line)] py-4">
                <dt className="font-mono text-[9px] uppercase tracking-[0.14em] text-[var(--muted)]">Office address</dt>
                <dd className="mt-1.5 text-sm text-[var(--muted)]">
                  {company.location.address ?? 'Office address to be confirmed'}
                </dd>
              </div>
              <div className="border-t border-[var(--ice-line)] py-4">
                <dt className="font-mono text-[9px] uppercase tracking-[0.14em] text-[var(--muted)]">Website</dt>
                <dd className="mt-1.5 text-sm text-[var(--frost)]">
                  {company.website ? (
                    <a href={company.website} className="transition-colors hover:text-[var(--cryo)]">{company.website}</a>
                  ) : (
                    <span className="text-[var(--muted)]">Website domain to be confirmed</span>
                  )}
                </dd>
              </div>
            </dl>
            {company.social.length > 0 && (
              <div className="border-t border-[var(--ice-line)] pt-4">
                <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-[var(--muted)]">Social</p>
                <div className="mt-2 flex flex-wrap gap-3">
                  {company.social.map((social) => (
                    <a key={social.url} href={social.url} target="_blank" rel="noreferrer noopener" className="text-sm text-[var(--cryo)] hover:text-[var(--frost)]">
                      {social.label}
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="panel p-6">
            <p className="font-mono text-[10px] tracking-[0.16em] text-[var(--frost)]">WHAT TO INCLUDE</p>
            <ul className="mt-4">
              {[
                'What you need built, fixed or learned.',
                'Your timeline or urgency.',
                'Any relevant context, systems or constraints.',
              ].map((item) => (
                <li key={item} className="border-t border-[var(--ice-line)] py-3 text-sm leading-relaxed text-[var(--muted)]">{item}</li>
              ))}
            </ul>
            <p className="mt-4 text-xs leading-relaxed text-[var(--muted)]">{contact.responseNote}</p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link to="/academy" className="btn-secondary">[ ACADEMY ENQUIRY ]</Link>
            <Link to="/partnerships" className="btn-secondary">[ PARTNERSHIPS ]</Link>
          </div>
        </aside>
      </div>
    </PageShell>
  )
}
