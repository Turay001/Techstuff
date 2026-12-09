import type { ReactNode } from 'react'
import type { AttachmentItem } from './FileUploader'
import {
  categoryLabel,
  contextualGroups,
  optionLabel,
  requestConditions,
  requestContactPreferences,
  requestTimelines,
} from '../../content/productRequest'
import { formatBudget, formatFileSize } from '../../lib/productRequestApi'
import type { RequestFormValues } from '../../lib/productRequestTypes'

function SummarySection({
  title,
  step,
  onEdit,
  children,
}: {
  title: string
  step: number
  onEdit: (step: number) => void
  children: ReactNode
}) {
  return (
    <section className="border-t border-[var(--ice-line)] py-6 first:border-t-0 first:pt-0">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--cryo)]">{title}</h3>
        <button
          type="button"
          onClick={() => onEdit(step)}
          className="min-h-[32px] font-mono text-[9px] uppercase tracking-[0.12em] text-[var(--muted)] transition-colors hover:text-[var(--cryo)]"
        >
          [ EDIT ]
        </button>
      </div>
      <div className="mt-4">{children}</div>
    </section>
  )
}

function SummaryRow({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="grid gap-1 border-t border-[var(--ice-line)] py-2.5 first:border-t-0 first:pt-0 sm:grid-cols-[180px_1fr] sm:gap-4">
      <dt className="font-mono text-[9px] uppercase tracking-[0.12em] text-[var(--muted)]">{label}</dt>
      <dd className="text-sm leading-relaxed text-[var(--frost)]">{value || '—'}</dd>
    </div>
  )
}

export function ReviewSummary({
  values,
  attachments,
  onEdit,
}: {
  values: RequestFormValues
  attachments: AttachmentItem[]
  onEdit: (step: number) => void
}) {
  const readyAttachments = attachments.filter((attachment) => attachment.status === 'ready')
  const budget =
    values.estimatedBudget.trim() && Number.isFinite(Number(values.estimatedBudget.replace(/,/g, '')))
      ? Number(values.estimatedBudget.replace(/,/g, ''))
      : null

  const contextEntries = values.productCategories.flatMap((categoryId) => {
    const group = contextualGroups[categoryId]
    const entries = values.productContext[categoryId] ?? {}
    if (!group) return []
    return Object.entries(entries)
      .filter(([, value]) => value.trim())
      .map(([fieldId, value]) => ({
        key: `${categoryId}-${fieldId}`,
        label: group.fields.find((field) => field.id === fieldId)?.label ?? fieldId,
        value,
      }))
  })

  return (
    <div className="border border-[var(--ice-line)] bg-[rgba(8,10,12,0.32)] p-5 md:p-6">
      <SummarySection title="Product request" step={0} onEdit={onEdit}>
        <dl>
          <SummaryRow
            label="Categories"
            value={values.productCategories.map((id) => categoryLabel(id)).join(' · ')}
          />
          {values.productName.trim() && <SummaryRow label="Product name" value={values.productName} />}
          <SummaryRow
            label="Description"
            value={<span className="whitespace-pre-wrap">{values.productDescription}</span>}
          />
          {values.brandPreference.trim() && (
            <SummaryRow label="Brand preference" value={values.brandPreference} />
          )}
          {values.preferredBrand.trim() && (
            <SummaryRow label="Preferred brand" value={values.preferredBrand} />
          )}
          {values.specifications.trim() && (
            <SummaryRow
              label="Specifications"
              value={<span className="whitespace-pre-wrap">{values.specifications}</span>}
            />
          )}
          {contextEntries.length > 0 && (
            <SummaryRow
              label="Additional details"
              value={
                <dl className="space-y-1">
                  {contextEntries.map((entry) => (
                    <div key={entry.key}>
                      <dt className="inline text-xs text-[var(--muted)]">{entry.label}: </dt>
                      <dd className="inline text-sm text-[var(--frost)]">{entry.value}</dd>
                    </div>
                  ))}
                </dl>
              }
            />
          )}
          <SummaryRow
            label="Condition"
            value={optionLabel(requestConditions, values.productCondition)}
          />
          <SummaryRow label="Quantity" value={values.quantity} />
        </dl>
      </SummarySection>

      <SummarySection title="Supporting files" step={1} onEdit={onEdit}>
        {readyAttachments.length === 0 ? (
          <p className="text-sm text-[var(--muted)]">No files attached. You can still submit the request.</p>
        ) : (
          <ul className="space-y-1.5">
            {readyAttachments.map((attachment) => (
              <li key={attachment.localId} className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
                <span className="break-all text-[var(--frost)]">{attachment.fileName}</span>
                <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-[var(--muted)]">
                  {formatFileSize(attachment.sizeBytes)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </SummarySection>

      <SummarySection title="Budget and delivery" step={2} onEdit={onEdit}>
        <dl>
          <SummaryRow label="Estimated budget" value={formatBudget(budget, values.currency)} />
          <SummaryRow
            label="Delivery timeline"
            value={
              values.deliveryTimeline
                ? optionLabel(requestTimelines, values.deliveryTimeline)
                : 'Not specified'
            }
          />
          {values.additionalRequirements.trim() && (
            <SummaryRow
              label="Additional requirements"
              value={<span className="whitespace-pre-wrap">{values.additionalRequirements}</span>}
            />
          )}
        </dl>
      </SummarySection>

      <SummarySection title="Contact information" step={3} onEdit={onEdit}>
        <dl>
          <SummaryRow label="Full name" value={values.clientName} />
          {values.organization.trim() && <SummaryRow label="Organization" value={values.organization} />}
          <SummaryRow label="Email" value={values.email} />
          <SummaryRow label="Phone" value={values.phone} />
          {values.whatsapp.trim() && <SummaryRow label="WhatsApp" value={values.whatsapp} />}
          <SummaryRow label="Location" value={values.location} />
          <SummaryRow
            label="Preferred contact"
            value={optionLabel(requestContactPreferences, values.contactPreference)}
          />
        </dl>
      </SummarySection>
    </div>
  )
}
