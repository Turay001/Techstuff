import type { Course } from '../../content/academy'
import { courseStatusLabels } from '../../content/academy'

/**
 * Registration/payment rows shared by the Academy landing page and the
 * programme detail page. Only rows with configured values are rendered.
 */
export function PaymentDetails({
  course,
  includeStatusAndFee = false,
}: {
  course: Course
  includeStatusAndFee?: boolean
}) {
  const open = course.registrationOpen && course.status === 'open'

  return (
    <dl className="mt-4">
      {includeStatusAndFee && (
        <div className="border-t border-[var(--ice-line)] py-3">
          <dt className="font-mono text-[9px] uppercase tracking-[0.14em] text-[var(--muted)]">Status</dt>
          <dd className="mt-1 text-sm text-[var(--frost)]">
            {open ? 'Registration open' : courseStatusLabels[course.status]}
          </dd>
        </div>
      )}
      {includeStatusAndFee && course.fee && (
        <div className="border-t border-[var(--ice-line)] py-3">
          <dt className="font-mono text-[9px] uppercase tracking-[0.14em] text-[var(--muted)]">Fee</dt>
          <dd className="mt-1 text-sm text-[var(--frost)]">{course.fee}</dd>
        </div>
      )}
      {course.payment.method && (
        <div className="border-t border-[var(--ice-line)] py-3">
          <dt className="font-mono text-[9px] uppercase tracking-[0.14em] text-[var(--muted)]">Method</dt>
          <dd className="mt-1 text-sm text-[var(--frost)]">{course.payment.method}</dd>
        </div>
      )}
      {course.payment.number && (
        <div className="border-t border-[var(--ice-line)] py-3">
          <dt className="font-mono text-[9px] uppercase tracking-[0.14em] text-[var(--muted)]">Payment number</dt>
          <dd className="mt-1 text-sm text-[var(--frost)]">{course.payment.number}</dd>
        </div>
      )}
      {course.payment.accountHolder && (
        <div className="border-t border-[var(--ice-line)] py-3">
          <dt className="font-mono text-[9px] uppercase tracking-[0.14em] text-[var(--muted)]">Account holder</dt>
          <dd className="mt-1 text-sm text-[var(--frost)]">{course.payment.accountHolder}</dd>
        </div>
      )}
      {course.supportPhone && (
        <div className="border-t border-[var(--ice-line)] py-3">
          <dt className="font-mono text-[9px] uppercase tracking-[0.14em] text-[var(--muted)]">Support</dt>
          <dd className="mt-1 text-sm text-[var(--frost)]">
            <a href={`tel:${course.supportPhone}`} className="text-[var(--cryo)] hover:text-[var(--frost)]">
              {course.supportPhone}
            </a>
          </dd>
        </div>
      )}
    </dl>
  )
}
