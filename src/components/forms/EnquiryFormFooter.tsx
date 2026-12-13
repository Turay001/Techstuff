import { company } from '../../content/company'
import type { SubmissionOutcome } from '../../lib/enquiry'

/**
 * Submit button, delivery note and result message shared by the enquiry forms.
 */
export function EnquiryFormFooter({
  submitting,
  outcome,
  submitLabel,
}: {
  submitting: boolean
  outcome: SubmissionOutcome | null
  submitLabel: string
}) {
  return (
    <div className="sm:col-span-2">
      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" className="btn-primary" disabled={submitting} aria-busy={submitting}>
          {submitting ? '[ PREPARING… ]' : submitLabel}
        </button>
        <p className="max-w-md text-xs leading-relaxed text-[var(--muted)]">
          {outcome?.status === 'submitted'
            ? 'This form is connected to a submission endpoint.'
            : company.email
              ? 'This form opens your email app. Nothing is sent automatically.'
              : 'This form opens WhatsApp. Nothing is sent automatically.'}
        </p>
      </div>
      {outcome && (
        <p
          role={outcome.status === 'error' ? 'alert' : 'status'}
          aria-live="polite"
          className={`mt-4 border px-4 py-3 text-sm leading-relaxed ${
            outcome.status === 'error'
              ? 'border-[var(--danger-border)] bg-[rgba(255,180,180,0.08)] text-[var(--danger)]'
              : 'border-[rgba(124,232,255,0.35)] bg-[rgba(124,232,255,0.06)] text-[var(--frost)]'
          }`}
        >
          {outcome.message}
        </p>
      )}
    </div>
  )
}
