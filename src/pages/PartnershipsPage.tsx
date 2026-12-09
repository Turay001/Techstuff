import { Link } from 'react-router-dom'
import { partnership } from '../content/partnerships'
import { company } from '../content/company'
import { PageShell } from '../components/layout/PageShell'
import { SectionHeading } from '../components/ui/SectionHeading'

export default function PartnershipsPage() {
  return (
    <PageShell
      eyebrow={partnership.eyebrow}
      title={partnership.heading}
      intro={partnership.description}
      metaDescription="Explore corporate, sponsorship, institutional, training and strategic partnership opportunities with TechStuff and our partners."
      actions={
        <Link to="/partnerships/enquiry" className="btn-primary">[ PARTNER WITH TECHSTUFF ]</Link>
      }
    >
      <section aria-labelledby="partnership-opportunities-heading">
        <SectionHeading id="partnership-opportunities-heading" eyebrow="Opportunities" heading="Ways to work together." />
        <div className="mt-8 grid gap-px border border-[var(--ice-line)] bg-[var(--ice-line)] sm:grid-cols-2 lg:grid-cols-4">
          {partnership.opportunities.map((opportunity, index) => (
            <article key={opportunity.name} className="bg-[rgba(8,10,12,0.74)] p-5">
              <p className="font-mono text-[9px] tracking-[0.16em] text-[var(--cryo)]">{String(index + 1).padStart(2, '0')}</p>
              <h3 className="mt-3 font-display text-lg font-bold leading-[1.1] text-[var(--frost)]">{opportunity.name}</h3>
              <p className="mt-2 text-xs leading-relaxed text-[var(--muted)]">{opportunity.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="mt-16" aria-labelledby="partnership-process-heading">
        <SectionHeading
          id="partnership-process-heading"
          eyebrow="Process"
          heading="A practical way to start."
          intro="We begin with a conversation, not a commitment. The aim is to understand whether there is a useful fit for both sides."
        />
        <div className="mt-8 grid gap-px border border-[var(--ice-line)] bg-[var(--ice-line)] md:grid-cols-3">
          {partnership.process.map((step) => (
            <article key={step.index} className="bg-[rgba(8,10,12,0.74)] p-6">
              <p className="font-mono text-[10px] tracking-[0.18em] text-[var(--cryo)]">{step.index}</p>
              <h3 className="mt-4 font-display text-xl font-bold text-[var(--frost)]">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">{step.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="partnership-form" className="mt-20 scroll-mt-28">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="panel p-6 md:p-8">
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--cryo)]">
                Start a conversation
              </p>
              <h2 className="mt-3 font-display text-2xl font-bold tracking-[-0.025em] text-[var(--frost)] md:text-3xl">
                {partnership.form.heading}
              </h2>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[var(--muted)]">{partnership.form.intro}</p>
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[var(--muted)]">
                Our partnership enquiry form collects the essentials first — the type of collaboration,
                your organisation, and an outline of the proposal — so we can respond with a considered
                next step rather than a generic reply.
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link to="/partnerships/enquiry" className="btn-primary">
                  [ OPEN PARTNERSHIP ENQUIRY ]
                </Link>
                <a
                  href={`https://wa.me/${company.phone.whatsapp}?text=${encodeURIComponent('Hello TechStuff, I would like to discuss a partnership opportunity.')}`}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="btn-secondary"
                >
                  [ WHATSAPP US ]
                </a>
              </div>
              <p className="mt-5 border-t border-[var(--ice-line)] pt-4 text-xs leading-relaxed text-[var(--muted)]">
                The enquiry takes a few minutes. You can review every answer before submitting, and you
                will receive a reference number by email. Your information is used only to respond to
                your partnership enquiry.
              </p>
            </div>
          </div>
          <aside className="h-fit space-y-5 lg:col-span-5">
            <div className="panel p-6">
              <p className="font-mono text-[10px] tracking-[0.16em] text-[var(--frost)]">DIRECT CONTACT</p>
              <div className="mt-4 flex flex-col gap-3 text-sm text-[var(--muted)]">
                <a href={`https://wa.me/${company.phone.whatsapp}`} target="_blank" rel="noreferrer noopener" className="transition-colors hover:text-[var(--frost)]">
                  WhatsApp {company.phone.display}
                </a>
                {company.email && (
                  <a href={`mailto:${company.emailHref}`} className="break-all transition-colors hover:text-[var(--frost)]">{company.email}</a>
                )}
                <span>{company.location.display}</span>
              </div>
            </div>
            <p className="border-l border-[rgba(124,232,255,0.3)] pl-4 text-xs leading-relaxed text-[var(--muted)]">
              Partnership enquiries are reviewed by the TechStuff team. If email delivery is unavailable,
              the form gives you a clearly labelled option to send the same details from your own mail app.
            </p>
          </aside>
        </div>
      </section>
    </PageShell>
  )
}
