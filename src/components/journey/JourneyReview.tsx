import type { ReactNode } from 'react'
import {
  fieldValueLabel,
  isFieldVisible,
  type Journey,
  type JourneyField,
} from '../../content/journeys'
import { formatFileSize, formatJourneyBudget } from '../../lib/journeyApi'
import type { JourneyAttachment, JourneyValues } from '../../lib/journeyTypes'

function displayValue(field: JourneyField, values: JourneyValues): string {
  const value = values[field.id]

  if (field.id === 'estimatedBudget') {
    const amount =
      typeof value === 'string' && value.trim() ? Number(value.replace(/,/g, '')) : null
    if (amount !== null && Number.isFinite(amount)) {
      return formatJourneyBudget(amount, String(values.currency ?? 'NLE'))
    }
  }

  return fieldValueLabel(field, value)
}

function SummaryRow({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="grid gap-1 border-t border-[var(--ice-line)] py-2.5 first:border-t-0 first:pt-0 sm:grid-cols-[190px_1fr] sm:gap-4">
      <dt className="font-mono text-[9px] uppercase tracking-[0.12em] text-[var(--muted)]">
        {label}
      </dt>
      <dd className="whitespace-pre-wrap break-words text-sm leading-relaxed text-[var(--frost)]">
        {value || '—'}
      </dd>
    </div>
  )
}

export function JourneyReview({
  journey,
  values,
  attachments,
  onEdit,
}: {
  journey: Journey
  values: JourneyValues
  attachments: JourneyAttachment[]
  onEdit: (step: number) => void
}) {
  const readyAttachments = attachments.filter((attachment) => attachment.status === 'ready')

  return (
    <div className="border border-[var(--ice-line)] bg-[rgba(8,10,12,0.32)] p-5 md:p-6">
      {journey.steps.map((step, index) => {
        if (step.review) return null
        const rows = step.fields
          .filter((field) => isFieldVisible(field, values))
          .map((field) => ({ field, value: displayValue(field, values) }))
          .filter((row) => row.value)

        return (
          <section
            key={step.id}
            className="border-t border-[var(--ice-line)] py-6 first:border-t-0 first:pt-0"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--cryo)]">
                {step.label}
              </h3>
              <button
                type="button"
                onClick={() => onEdit(index)}
                className="min-h-[32px] font-mono text-[9px] uppercase tracking-[0.12em] text-[var(--muted)] transition-colors hover:text-[var(--cryo)]"
              >
                [ EDIT ]
              </button>
            </div>

            <div className="mt-4">
              {step.upload && (
                <div className="mb-4">
                  {readyAttachments.length === 0 ? (
                    <p className="text-sm text-[var(--muted)]">
                      No files attached. You can still submit the {journey.label.toLowerCase()}.
                    </p>
                  ) : (
                    <ul className="space-y-1.5" aria-label="Attached files">
                      {readyAttachments.map((attachment) => (
                        <li
                          key={attachment.localId}
                          className="flex flex-wrap items-baseline justify-between gap-2 text-sm"
                        >
                          <span className="break-all text-[var(--frost)]">{attachment.fileName}</span>
                          <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-[var(--muted)]">
                            {formatFileSize(attachment.sizeBytes)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}

              {rows.length > 0 ? (
                <dl>
                  {rows.map(({ field, value }) => (
                    <SummaryRow key={field.id} label={field.label} value={value} />
                  ))}
                </dl>
              ) : (
                !step.upload && (
                  <p className="text-sm text-[var(--muted)]">No details were added for this section.</p>
                )
              )}
            </div>
          </section>
        )
      })}
    </div>
  )
}
