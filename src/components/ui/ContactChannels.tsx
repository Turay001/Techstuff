import { company } from '../../content/company'

/**
 * Shared direct-contact block. Used wherever the page needs the same
 * WhatsApp / email / location details so the content is defined once.
 */
export function ContactChannels({
  title = 'DIRECT CHANNELS',
  note,
  showWebsite = true,
  className = '',
}: {
  title?: string
  note?: string
  showWebsite?: boolean
  className?: string
}) {
  const whatsapp = `https://wa.me/${company.phone.whatsapp}`

  return (
    <aside className={`panel h-fit p-6 ${className}`}>
      <p className="font-mono text-[10px] tracking-[0.16em] text-[var(--frost)]">{title}</p>
      <dl className="mt-3">
        <div className="border-t border-[var(--ice-line)] py-4">
          <dt className="font-mono text-[9px] uppercase tracking-[0.14em] text-[var(--muted)]">WhatsApp</dt>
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

        {company.email && (
          <div className="border-t border-[var(--ice-line)] py-4">
            <dt className="font-mono text-[9px] uppercase tracking-[0.14em] text-[var(--muted)]">Email</dt>
            <dd className="mt-1.5 text-sm text-[var(--frost)]">
              <a
                href={`mailto:${company.emailHref}`}
                className="break-all transition-colors hover:text-[var(--cryo)]"
              >
                {company.email}
              </a>
            </dd>
          </div>
        )}

        <div className="border-t border-[var(--ice-line)] py-4">
          <dt className="font-mono text-[9px] uppercase tracking-[0.14em] text-[var(--muted)]">Location</dt>
          <dd className="mt-1.5 text-sm text-[var(--frost)]">{company.location.display}</dd>
        </div>

        {company.location.address && (
          <div className="border-t border-[var(--ice-line)] py-4">
            <dt className="font-mono text-[9px] uppercase tracking-[0.14em] text-[var(--muted)]">Office address</dt>
            <dd className="mt-1.5 text-sm text-[var(--frost)]">{company.location.address}</dd>
          </div>
        )}

        {showWebsite && (
          <div className="border-t border-[var(--ice-line)] py-4">
            <dt className="font-mono text-[9px] uppercase tracking-[0.14em] text-[var(--muted)]">Website</dt>
            <dd className="mt-1.5 text-sm text-[var(--frost)]">
              <a href={company.website} className="transition-colors hover:text-[var(--cryo)]">
                {company.website}
              </a>
            </dd>
          </div>
        )}
      </dl>

      {company.social.length > 0 && (
        <div className="border-t border-[var(--ice-line)] pt-4">
          <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-[var(--muted)]">Social</p>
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

      {note && (
        <p className="mt-4 border-t border-[var(--ice-line)] pt-4 text-xs leading-relaxed text-[var(--muted)]">
          {note}
        </p>
      )}
    </aside>
  )
}
