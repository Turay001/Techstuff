import { Link } from 'react-router-dom'
import { company } from '../content/company'
import { contact } from '../content/contact'
import { PageShell } from '../components/layout/PageShell'

type ContactOption = {
  letter: string
  title: string
  description: string
  action: string
  to?: string
  href?: string
}

const options: ContactOption[] = [
  {
    letter: 'A',
    title: 'Product Enquiry',
    description:
      'Ask about a product, request a specific item, or tell us what you need and let us identify suitable options.',
    action: 'Request a product',
    to: '/request-product',
  },
  {
    letter: 'B',
    title: 'Service Request',
    description:
      'Website development, software, IT support, repairs, operating systems, networking, graphics, automation or AI.',
    action: 'Request a service',
    to: '/request-service',
  },
  {
    letter: 'C',
    title: 'Academy Enquiry',
    description:
      'Ask about the OS Installation MasterClass, AI programmes, web development training or another learning path.',
    action: 'Enquire about Academy',
    to: '/academy/enquiry',
  },
  {
    letter: 'D',
    title: 'Partnership Enquiry',
    description:
      'Explore a sponsorship, corporate, institutional, technology, project or investment partnership with TechStuff.',
    action: 'Propose a partnership',
    to: '/partnerships/enquiry',
  },
  {
    letter: 'E',
    title: 'WhatsApp Chat',
    description:
      'Prefer a quick conversation? Message the TechStuff team directly on WhatsApp and we will point you to the right place.',
    action: 'Open WhatsApp',
    href: `https://wa.me/${company.phone.whatsapp}?text=${encodeURIComponent(
      'Hello TechStuff, I would like to make an enquiry.',
    )}`,
  },
]

export default function ContactPage() {
  const whatsapp = `https://wa.me/${company.phone.whatsapp}?text=${encodeURIComponent(
    'Hello TechStuff, I would like to make an enquiry.',
  )}`

  return (
    <PageShell
      eyebrow={contact.eyebrow}
      title={contact.heading}
      intro={contact.intro}
      metaTitle="Contact TechStuff | How Can We Help You?"
      metaDescription="Contact TechStuff about a product, a technical service, TechStuff Academy, a partnership or a quick WhatsApp conversation."
    >
      <section aria-labelledby="contact-options-heading">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2
            id="contact-options-heading"
            className="font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--muted)]"
          >
            Choose a request journey
          </h2>
          <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-[var(--muted)]">
            Five ways to start
          </p>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {options.map((option) => {
            const content = (
              <>
                <div className="flex items-start justify-between gap-4">
                  <span
                    className="inline-flex h-10 w-10 shrink-0 items-center justify-center border border-[rgba(124,232,255,0.4)] font-mono text-sm text-[var(--cryo)]"
                    aria-hidden="true"
                  >
                    {option.letter}
                  </span>
                  <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-[var(--muted)]">
                    {option.href ? 'Direct channel' : 'Request journey'}
                  </span>
                </div>
                <h3 className="mt-5 font-display text-xl font-bold tracking-[-0.02em] text-[var(--frost)] md:text-2xl">
                  {option.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
                  {option.description}
                </p>
                <span className="mt-auto inline-flex items-center gap-2 pt-5 font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--cryo)] transition-colors group-hover:text-[var(--frost)]">
                  {option.action} <span aria-hidden="true">→</span>
                </span>
              </>
            )

            return option.href ? (
              <a
                key={option.letter}
                href={option.href}
                target="_blank"
                rel="noreferrer noopener"
                className="group panel flex h-full flex-col p-6 transition duration-300 ease-out hover:-translate-y-1 md:p-7"
              >
                {content}
              </a>
            ) : (
              <Link
                key={option.letter}
                to={option.to ?? '/contact'}
                className="group panel flex h-full flex-col p-6 transition duration-300 ease-out hover:-translate-y-1 md:p-7"
              >
                {content}
              </Link>
            )
          })}

          <div className="panel flex h-full flex-col p-6 md:p-7">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--cryo)]">
              Not sure where to start?
            </p>
            <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">
              Choose the service request and describe the situation in your own words. If another
              team should handle it, we will route it internally and tell you who is responding.
            </p>
            <Link
              to="/request-service"
              className="mt-5 inline-flex min-h-[44px] items-center font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--cryo)] transition-colors hover:text-[var(--frost)]"
            >
              [ START A SERVICE REQUEST ]
            </Link>
          </div>
        </div>
      </section>

      <div className="mt-12 grid gap-6 lg:grid-cols-12">
        <div className="panel p-6 md:p-8 lg:col-span-7">
          <h2 className="font-display text-2xl font-bold tracking-[-0.025em] text-[var(--frost)]">
            What to expect
          </h2>
          <ol className="mt-5 space-y-4">
            {[
              'Choose the journey that fits your request and answer the questions in the wizard.',
              'Add supporting files if they help. Uploads are optional, private and limited to 5 files of 10 MB each.',
              'Review everything, then submit. You receive a reference number you can quote in follow-up.',
              'The relevant TechStuff team reviews the request and responds with a practical next step.',
            ].map((item, index) => (
              <li key={item} className="flex gap-3 text-sm leading-relaxed text-[var(--muted)]">
                <span className="font-mono text-[10px] text-[var(--cryo)]">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ol>
          <p className="mt-6 border-l border-[rgba(124,232,255,0.3)] pl-4 text-xs leading-relaxed text-[var(--muted)]">
            Your details and files are stored privately and used only to review and respond to your
            request. They are never published on the website. Read the{' '}
            <Link to="/privacy" className="text-[var(--cryo)] underline underline-offset-2">
              privacy notice
            </Link>
            .
          </p>
        </div>

        <aside className="panel h-fit p-6 lg:col-span-5">
          <p className="font-mono text-[10px] tracking-[0.16em] text-[var(--frost)]">
            DIRECT CHANNELS
          </p>
          <dl className="mt-3">
            <div className="border-t border-[var(--ice-line)] py-4">
              <dt className="font-mono text-[9px] uppercase tracking-[0.14em] text-[var(--muted)]">
                WhatsApp
              </dt>
              <dd className="mt-1.5 text-sm text-[var(--frost)]">
                <a
                  href={whatsapp}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="transition-colors hover:text-[var(--cryo)]"
                >
                  {company.phone.display}
                </a>
              </dd>
            </div>
            <div className="border-t border-[var(--ice-line)] py-4">
              <dt className="font-mono text-[9px] uppercase tracking-[0.14em] text-[var(--muted)]">
                Email
              </dt>
              <dd className="mt-1.5 text-sm text-[var(--frost)]">
                <a
                  href={`mailto:${company.emailHref}`}
                  className="transition-colors hover:text-[var(--cryo)]"
                >
                  {company.email}
                </a>
              </dd>
            </div>
            <div className="border-t border-[var(--ice-line)] py-4">
              <dt className="font-mono text-[9px] uppercase tracking-[0.14em] text-[var(--muted)]">
                Location
              </dt>
              <dd className="mt-1.5 text-sm text-[var(--frost)]">{company.location.display}</dd>
            </div>
            {company.location.address && (
              <div className="border-t border-[var(--ice-line)] py-4">
                <dt className="font-mono text-[9px] uppercase tracking-[0.14em] text-[var(--muted)]">
                  Office address
                </dt>
                <dd className="mt-1.5 text-sm text-[var(--frost)]">{company.location.address}</dd>
              </div>
            )}
            <div className="border-t border-[var(--ice-line)] py-4">
              <dt className="font-mono text-[9px] uppercase tracking-[0.14em] text-[var(--muted)]">
                Website
              </dt>
              <dd className="mt-1.5 text-sm text-[var(--frost)]">
                <a href={company.website} className="transition-colors hover:text-[var(--cryo)]">
                  {company.website}
                </a>
              </dd>
            </div>
          </dl>
          {company.social.length > 0 && (
            <div className="border-t border-[var(--ice-line)] pt-4">
              <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-[var(--muted)]">
                Social
              </p>
              <div className="mt-2 flex flex-wrap gap-3">
                {company.social.map((social) => (
                  <a
                    key={social.url}
                    href={social.url}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="text-sm text-[var(--cryo)] hover:text-[var(--frost)]"
                  >
                    {social.label}
                  </a>
                ))}
              </div>
            </div>
          )}
          <p className="mt-4 border-t border-[var(--ice-line)] pt-4 text-xs leading-relaxed text-[var(--muted)]">
            {contact.responseNote}
          </p>
        </aside>
      </div>
    </PageShell>
  )
}
