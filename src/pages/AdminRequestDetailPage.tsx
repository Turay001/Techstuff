import { useCallback, useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useAdminAuth } from '../components/admin/AdminAuth'
import { FormField } from '../components/forms/FormField'
import { fieldClass } from '../components/forms/fieldStyles'
import { StatusBadge, type StatusTone } from '../components/ui/StatusBadge'
import { company } from '../content/company'
import {
  categoryLabel,
  contextualGroups,
  optionLabel,
  requestConditions,
  requestContactPreferences,
  requestCurrencies,
  requestStatuses,
  requestTimelines,
  statusLabel,
} from '../content/productRequest'
import {
  addNote,
  ApiError,
  attachmentUrl,
  formatDate,
  formatDateTime,
  getRequest,
  updateRequest,
  type RequestDetail,
} from '../lib/adminApi'
import { formatBudget, formatFileSize } from '../lib/productRequestApi'
import { usePageMeta } from '../lib/seo'

const statusTone = (status: string): StatusTone => {
  if (['quotation-prepared', 'quotation-sent', 'approved', 'fulfilled'].includes(status)) return 'positive'
  if (['new', 'awaiting-clarification'].includes(status)) return 'warning'
  if (['under-review', 'sourcing'].includes(status)) return 'pending'
  return 'neutral'
}

type EditForm = {
  status: string
  statusNote: string
  sourcingDetails: string
  quotationAmount: string
  quotationCurrency: string
  quotationNotes: string
}

function toForm(detail: RequestDetail): EditForm {
  return {
    status: detail.request.status,
    statusNote: '',
    sourcingDetails: detail.request.sourcingDetails ?? '',
    quotationAmount:
      detail.request.quotationAmount === null ? '' : String(detail.request.quotationAmount),
    quotationCurrency: detail.request.quotationCurrency ?? detail.request.currency,
    quotationNotes: detail.request.quotationNotes ?? '',
  }
}

const emptyForm: EditForm = {
  status: 'new',
  statusNote: '',
  sourcingDetails: '',
  quotationAmount: '',
  quotationCurrency: 'NLE',
  quotationNotes: '',
}

function waLink(number: string | null | undefined) {
  const digits = String(number ?? '').replace(/[^\d]/g, '')
  return digits ? `https://wa.me/${digits}` : null
}

export default function AdminRequestDetailPage() {
  const { id = '' } = useParams()
  const { clearSession } = useAdminAuth()
  const [detail, setDetail] = useState<RequestDetail | null>(null)
  const [form, setForm] = useState<EditForm>(emptyForm)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [saveFields, setSaveFields] = useState<Record<string, string>>({})
  const [saveNotice, setSaveNotice] = useState<string | null>(null)
  const [noteBody, setNoteBody] = useState('')
  const [savingNote, setSavingNote] = useState(false)
  const [noteError, setNoteError] = useState<string | null>(null)

  const handleError = useCallback(
    (caught: unknown, fallback: string) => {
      if (caught instanceof ApiError && caught.status === 401) {
        clearSession()
        return null
      }
      return caught instanceof ApiError ? caught.message : fallback
    },
    [clearSession],
  )

  const loadDetail = useCallback(
    async (showSpinner = true) => {
      if (showSpinner) setLoading(true)
      setLoadError(null)
      try {
        const result = await getRequest(id)
        setDetail(result)
        setForm(toForm(result))
      } catch (caught) {
        const message = handleError(
          caught,
          'This request could not be loaded. Check your connection and try again.',
        )
        if (message !== null) setLoadError(message)
      } finally {
        if (showSpinner) setLoading(false)
      }
    },
    [id, handleError],
  )

  useEffect(() => {
    void loadDetail()
  }, [loadDetail])

  usePageMeta({
    title: detail
      ? `${detail.request.referenceNumber} | TechStuff request desk`
      : 'Request detail | TechStuff request desk',
    description: 'Private product request record for the TechStuff team.',
    path: `/admin/requests/${id}`,
    noindex: true,
  })

  const contextEntries = useMemo(() => {
    if (!detail) return []
    return Object.entries(detail.request.productContext).flatMap(([categoryId, entries]) => {
      const group = contextualGroups[categoryId]
      if (!group) return []
      return Object.entries(entries).map(([fieldId, value]) => ({
        key: `${categoryId}-${fieldId}`,
        group: group.label,
        label: group.fields.find((field) => field.id === fieldId)?.label ?? fieldId,
        value,
      }))
    })
  }, [detail])

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 md:px-8">
        <p role="status" className="panel p-6 text-sm text-[var(--muted)]">
          Loading request…
        </p>
      </div>
    )
  }

  if (loadError || !detail) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 md:px-8">
        <div
          role="alert"
          className="border border-[var(--danger-border)] bg-[rgba(255,180,180,0.08)] px-4 py-3 text-sm leading-relaxed text-[var(--danger)]"
        >
          {loadError ?? 'Request not found.'}
        </div>
        <div className="mt-5 flex flex-wrap gap-3">
          <button type="button" onClick={() => void loadDetail()} className="btn-secondary">
            [ TRY AGAIN ]
          </button>
          <Link to="/admin/requests" className="btn-secondary">
            [ BACK TO REQUESTS ]
          </Link>
        </div>
      </div>
    )
  }

  const request = detail.request
  const whatsapp = waLink(request.whatsapp || request.phone)
  const quotationCurrency = requestCurrencies.find((currency) => currency.id === request.quotationCurrency)

  const submitUpdate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSaving(true)
    setSaveError(null)
    setSaveFields({})
    setSaveNotice(null)
    try {
      const amount = form.quotationAmount.trim().replace(/,/g, '')
      const result = await updateRequest(request.id, {
        status: form.status,
        statusNote: form.statusNote.trim() || undefined,
        sourcingDetails: form.sourcingDetails,
        quotationAmount: amount === '' ? null : Number(amount),
        quotationCurrency: form.quotationCurrency || null,
        quotationNotes: form.quotationNotes,
      })
      setSaveNotice(
        result.statusChanged
          ? `Status changed to ${statusLabel(result.request.status)}. Any configured client notification has been queued.`
          : 'Sourcing and quotation details saved.',
      )
      await loadDetail(false)
    } catch (caught) {
      if (caught instanceof ApiError && caught.status === 401) {
        clearSession()
        return
      }
      if (caught instanceof ApiError) {
        setSaveFields(caught.fields)
        setSaveError(caught.message)
      } else {
        setSaveError('The request could not be updated. Check your connection and try again.')
      }
    } finally {
      setSaving(false)
    }
  }

  const submitNote = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const body = noteBody.trim()
    if (body.length < 2) {
      setNoteError('Write an internal note first.')
      return
    }
    setSavingNote(true)
    setNoteError(null)
    try {
      const note = await addNote(request.id, body)
      setDetail((current) =>
        current ? { ...current, notes: [note, ...current.notes] } : current,
      )
      setNoteBody('')
    } catch (caught) {
      if (caught instanceof ApiError && caught.status === 401) {
        clearSession()
        return
      }
      setNoteError(
        caught instanceof ApiError
          ? caught.message
          : 'The note could not be saved. Check your connection and try again.',
      )
    } finally {
      setSavingNote(false)
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 md:px-8 md:py-14">
      <Link
        to="/admin/requests"
        className="inline-flex min-h-[36px] items-center font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--muted)] transition-colors hover:text-[var(--cryo)]"
      >
        ← All requests
      </Link>

      <header className="mt-5 flex flex-wrap items-start justify-between gap-5">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--cryo)]">
              {request.referenceNumber}
            </p>
            <StatusBadge tone={statusTone(request.status)}>{statusLabel(request.status)}</StatusBadge>
          </div>
          <h1 className="mt-3 font-display text-3xl font-bold tracking-[-0.03em] text-[var(--frost)] md:text-5xl">
            {request.clientName}
          </h1>
          {request.organization && (
            <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--muted)]">
              {request.organization}
            </p>
          )}
          <p className="mt-3 text-xs text-[var(--muted)]">
            Received {formatDateTime(request.createdAt)} · Updated {formatDateTime(request.updatedAt)}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <a
            href={`mailto:${request.email}?subject=${encodeURIComponent(`Product request ${request.referenceNumber}`)}`}
            className="btn-secondary !min-h-[40px] !px-3 !py-2 text-[10px]"
          >
            [ EMAIL CLIENT ]
          </a>
          <a href={`tel:${request.phone}`} className="btn-secondary !min-h-[40px] !px-3 !py-2 text-[10px]">
            [ CALL ]
          </a>
          {whatsapp && (
            <a
              href={whatsapp}
              target="_blank"
              rel="noreferrer noopener"
              className="btn-secondary !min-h-[40px] !px-3 !py-2 text-[10px]"
            >
              [ WHATSAPP ]
            </a>
          )}
        </div>
      </header>

      {saveNotice && (
        <p
          role="status"
          className="mt-6 border border-[rgba(124,232,255,0.35)] bg-[rgba(124,232,255,0.06)] px-4 py-3 text-sm leading-relaxed text-[var(--frost)]"
        >
          {saveNotice}
        </p>
      )}

      <div className="mt-8 grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          <Panel title="Request details">
            <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
              <Field label="Categories">
                {request.productCategories.map((category) => categoryLabel(category)).join(' · ')}
              </Field>
              <Field label="Product name">{request.productName}</Field>
              <Field label="Brand preference">{request.brandPreference}</Field>
              <Field label="Preferred brand">{request.preferredBrand}</Field>
              <Field label="Condition" wide>
                {optionLabel(requestConditions, request.productCondition)}
              </Field>
              <Field label="Quantity">{request.quantity.toLocaleString('en-US')}</Field>
              <Field label="Estimated budget">
                {formatBudget(request.estimatedBudget, request.currency)}
              </Field>
              <Field label="Delivery timeline">
                {request.deliveryTimeline
                  ? optionLabel(requestTimelines, request.deliveryTimeline)
                  : 'Not specified'}
              </Field>
              <Field label="Preferred contact">
                {optionLabel(requestContactPreferences, request.contactPreference)}
              </Field>
              <Field label="Product description" wide>
                <span className="whitespace-pre-wrap">{request.productDescription}</span>
              </Field>
              {request.specifications && (
                <Field label="Specifications" wide>
                  <span className="whitespace-pre-wrap">{request.specifications}</span>
                </Field>
              )}
              {request.additionalRequirements && (
                <Field label="Additional requirements" wide>
                  <span className="whitespace-pre-wrap">{request.additionalRequirements}</span>
                </Field>
              )}
            </dl>

            {contextEntries.length > 0 && (
              <div className="mt-6 border-t border-[var(--ice-line)] pt-5">
                <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-[var(--cryo)]">
                  Category details
                </p>
                <dl className="mt-3 grid gap-x-6 gap-y-4 sm:grid-cols-2">
                  {contextEntries.map((entry) => (
                    <Field key={entry.key} label={`${entry.group} · ${entry.label}`}>
                      {entry.value}
                    </Field>
                  ))}
                </dl>
              </div>
            )}
          </Panel>

          <Panel title="Client and delivery details">
            <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
              <Field label="Client name">{request.clientName}</Field>
              <Field label="Organization">{request.organization}</Field>
              <Field label="Email">
                <a
                  href={`mailto:${request.email}`}
                  className="underline decoration-[var(--ice-line)] underline-offset-2 hover:text-[var(--cryo)]"
                >
                  {request.email}
                </a>
              </Field>
              <Field label="Phone">
                <a
                  href={`tel:${request.phone}`}
                  className="underline decoration-[var(--ice-line)] underline-offset-2 hover:text-[var(--cryo)]"
                >
                  {request.phone}
                </a>
              </Field>
              <Field label="WhatsApp">{request.whatsapp}</Field>
              <Field label="Location / delivery" wide>
                <span className="whitespace-pre-wrap">{request.location}</span>
              </Field>
            </dl>
          </Panel>

          <Panel
            title="Attachments"
            aside={
              <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-[var(--muted)]">
                {detail.attachments.length} file{detail.attachments.length === 1 ? '' : 's'}
              </p>
            }
          >
            {detail.attachments.length === 0 ? (
              <p className="text-sm text-[var(--muted)]">
                No files were attached to this request. The client may still have submitted useful
                details in the description above.
              </p>
            ) : (
              <ul className="divide-y divide-[var(--ice-line)]">
                {detail.attachments.map((attachment) => (
                  <li
                    key={attachment.id}
                    className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                  >
                    <div className="min-w-0">
                      <p className="break-all text-sm text-[var(--frost)]">{attachment.fileName}</p>
                      <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.1em] text-[var(--muted)]">
                        {formatFileSize(attachment.sizeBytes)} · Uploaded {formatDate(attachment.createdAt)}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {attachment.mimeType.startsWith('image/') && (
                        <a
                          href={attachmentUrl(request.id, attachment.id, true)}
                          target="_blank"
                          rel="noreferrer noopener"
                          className="btn-secondary !min-h-[34px] !px-2.5 !py-1.5 text-[9px]"
                        >
                          [ VIEW ]
                        </a>
                      )}
                      <a
                        href={attachmentUrl(request.id, attachment.id)}
                        download
                        className="btn-secondary !min-h-[34px] !px-2.5 !py-1.5 text-[9px]"
                      >
                        [ DOWNLOAD ]
                      </a>
                    </div>
                  </li>
                ))}
              </ul>
            )}
            <p className="mt-4 border-l border-[rgba(124,232,255,0.3)] pl-3 text-xs leading-relaxed text-[var(--muted)]">
              Attachments are private. Only signed-in staff can open these links.
            </p>
          </Panel>

          <Panel
            title="Internal notes"
            aside={
              <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-[var(--muted)]">
                {detail.notes.length} note{detail.notes.length === 1 ? '' : 's'}
              </p>
            }
          >
            <p className="text-xs leading-relaxed text-[var(--muted)]">
              Internal notes are visible only to staff. They are never shown on the public site or
              included in client emails.
            </p>

            <form onSubmit={submitNote} className="mt-4">
              {noteError && (
                <p role="alert" className="mb-3 text-xs text-[var(--danger)]">
                  {noteError}
                </p>
              )}
              <label
                htmlFor="internalNote"
                className="font-mono text-[9px] uppercase tracking-[0.14em] text-[var(--muted)]"
              >
                Add a note
              </label>
              <textarea
                id="internalNote"
                rows={3}
                value={noteBody}
                onChange={(event) => setNoteBody(event.target.value)}
                className={`mt-2 ${fieldClass(false)}`}
                placeholder="Record a supplier check, a call summary or a follow-up action."
              />
              <button
                type="submit"
                disabled={savingNote}
                aria-busy={savingNote}
                className="btn-primary mt-3 !min-h-[40px] !px-3 !py-2 text-[10px]"
              >
                {savingNote ? '[ SAVING NOTE… ]' : '[ SAVE NOTE ]'}
              </button>
            </form>

            {detail.notes.length > 0 && (
              <ol className="mt-5 space-y-3 border-t border-[var(--ice-line)] pt-5">
                {detail.notes.map((note) => (
                  <li key={note.id} className="border border-[var(--ice-line)] bg-[rgba(8,10,12,0.3)] p-4">
                    <p className="whitespace-pre-wrap text-sm leading-relaxed text-[var(--frost)]">
                      {note.body}
                    </p>
                    <p className="mt-2 font-mono text-[9px] uppercase tracking-[0.1em] text-[var(--muted)]">
                      {note.authorName} · {formatDateTime(note.createdAt)}
                    </p>
                  </li>
                ))}
              </ol>
            )}
          </Panel>
        </div>

        <div className="space-y-6 lg:col-span-4">
          <Panel title="Sourcing and quotation">
            <form onSubmit={submitUpdate} className="space-y-5">
              {saveError && (
                <div
                  role="alert"
                  className="border border-[var(--danger-border)] bg-[rgba(255,180,180,0.08)] px-3 py-2 text-xs leading-relaxed text-[var(--danger)]"
                >
                  {saveError}
                </div>
              )}

              <FormField id="requestStatusUpdate" label="Status" required error={saveFields.status}>
                <select
                  id="requestStatusUpdate"
                  value={form.status}
                  onChange={(event) => setForm((current) => ({ ...current, status: event.target.value }))}
                  className={fieldClass(Boolean(saveFields.status))}
                >
                  {requestStatuses.map((status) => (
                    <option key={status.id} value={status.id}>
                      {status.label}
                    </option>
                  ))}
                </select>
              </FormField>

              <FormField
                id="statusNote"
                label="Status note"
                hint="Optional. Recorded in the request history."
                error={saveFields.statusNote}
              >
                <textarea
                  id="statusNote"
                  rows={2}
                  value={form.statusNote}
                  onChange={(event) => setForm((current) => ({ ...current, statusNote: event.target.value }))}
                  className={fieldClass(Boolean(saveFields.statusNote))}
                  placeholder="e.g. Awaiting supplier confirmation"
                />
              </FormField>

              <FormField id="sourcingDetails" label="Sourcing details">
                <textarea
                  id="sourcingDetails"
                  rows={5}
                  value={form.sourcingDetails}
                  onChange={(event) =>
                    setForm((current) => ({ ...current, sourcingDetails: event.target.value }))
                  }
                  className={fieldClass(false)}
                  placeholder="Suppliers checked, availability, alternatives offered, expected lead time…"
                />
              </FormField>

              <div>
                <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-[var(--muted)]">
                  Quotation
                </p>
                <div className="mt-2 grid grid-cols-[1fr_110px] gap-2">
                  <input
                    id="quotationAmount"
                    inputMode="decimal"
                    value={form.quotationAmount}
                    onChange={(event) =>
                      setForm((current) => ({ ...current, quotationAmount: event.target.value }))
                    }
                    className={fieldClass(Boolean(saveFields.quotationAmount))}
                    aria-label="Quotation amount"
                    placeholder="e.g. 12500"
                    aria-invalid={Boolean(saveFields.quotationAmount)}
                  />
                  <select
                    id="quotationCurrency"
                    aria-label="Quotation currency"
                    value={form.quotationCurrency}
                    onChange={(event) =>
                      setForm((current) => ({ ...current, quotationCurrency: event.target.value }))
                    }
                    className={fieldClass(Boolean(saveFields.quotationCurrency))}
                    aria-invalid={Boolean(saveFields.quotationCurrency)}
                  >
                    {requestCurrencies.map((currency) => (
                      <option key={currency.id} value={currency.id}>
                        {currency.label}
                      </option>
                    ))}
                  </select>
                </div>
                {saveFields.quotationAmount && (
                  <p className="field-error mt-1.5 text-xs">{saveFields.quotationAmount}</p>
                )}
                {saveFields.quotationCurrency && (
                  <p className="field-error mt-1.5 text-xs">{saveFields.quotationCurrency}</p>
                )}
              </div>

              <FormField id="quotationNotes" label="Quotation notes">
                <textarea
                  id="quotationNotes"
                  rows={3}
                  value={form.quotationNotes}
                  onChange={(event) =>
                    setForm((current) => ({ ...current, quotationNotes: event.target.value }))
                  }
                  className={fieldClass(false)}
                  placeholder="What the quotation covers, validity period, payment terms…"
                />
              </FormField>

              <button
                type="submit"
                disabled={saving}
                aria-busy={saving}
                className="btn-primary w-full"
              >
                {saving ? '[ SAVING… ]' : '[ SAVE CHANGES ]'}
              </button>
            </form>

            {quotationCurrency && request.quotationAmount !== null && (
              <p className="mt-4 border-t border-[var(--ice-line)] pt-4 text-xs leading-relaxed text-[var(--muted)]">
                Current quotation:{' '}
                <span className="text-[var(--frost)]">
                  {formatBudget(request.quotationAmount, quotationCurrency.id)}
                </span>
              </p>
            )}
          </Panel>

          <Panel title="Quick contact">
            <div className="flex flex-col gap-3 text-sm">
              <a
                href={`mailto:${request.email}?subject=${encodeURIComponent(`Product request ${request.referenceNumber}`)}`}
                className="break-all text-[var(--muted)] transition-colors hover:text-[var(--frost)]"
              >
                {request.email}
              </a>
              <a href={`tel:${request.phone}`} className="text-[var(--muted)] transition-colors hover:text-[var(--frost)]">
                {request.phone}
              </a>
              {request.whatsapp && (
                <span className="text-[var(--muted)]">WhatsApp: {request.whatsapp}</span>
              )}
              {whatsapp && (
                <a
                  href={whatsapp}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="text-[var(--cryo)] underline underline-offset-2"
                >
                  Message on WhatsApp
                </a>
              )}
              <p className="border-t border-[var(--ice-line)] pt-3 text-xs leading-relaxed text-[var(--muted)]">
                {company.name} · Request desk
              </p>
            </div>
          </Panel>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Panel title="Status history">
          {detail.statusHistory.length === 0 ? (
            <p className="text-sm text-[var(--muted)]">No status changes recorded yet.</p>
          ) : (
            <ol className="space-y-4">
              {detail.statusHistory.map((event, index) => (
                <li key={`${event.createdAt}-${index}`} className="border-l border-[var(--ice-line)] pl-4">
                  <p className="text-sm text-[var(--frost)]">
                    {event.fromStatus ? (
                      <>
                        {statusLabel(event.fromStatus)} →{' '}
                        <span className="text-[var(--cryo)]">{statusLabel(event.toStatus)}</span>
                      </>
                    ) : (
                      <span className="text-[var(--cryo)]">{statusLabel(event.toStatus)}</span>
                    )}
                  </p>
                  {event.note && (
                    <p className="mt-1 whitespace-pre-wrap text-xs leading-relaxed text-[var(--muted)]">
                      {event.note}
                    </p>
                  )}
                  <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.1em] text-[var(--muted)]">
                    {event.changedByName} · {formatDateTime(event.createdAt)}
                  </p>
                </li>
              ))}
            </ol>
          )}
        </Panel>

        <Panel title="Notification log">
          {detail.notifications.length === 0 ? (
            <p className="text-sm text-[var(--muted)]">
              No notification attempts have been recorded for this request.
            </p>
          ) : (
            <ul className="divide-y divide-[var(--ice-line)]">
              {detail.notifications.map((notification, index) => (
                <li key={`${notification.createdAt}-${index}`} className="py-3 first:pt-0 last:pb-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-mono text-[9px] uppercase tracking-[0.1em] text-[var(--frost)]">
                      {notification.channel} · {notification.template}
                    </p>
                    <StatusBadge
                      tone={
                        notification.status === 'sent'
                          ? 'positive'
                          : notification.status === 'failed'
                            ? 'warning'
                            : 'neutral'
                      }
                    >
                      {notification.status}
                    </StatusBadge>
                  </div>
                  <p className="mt-1 break-all text-xs text-[var(--muted)]">
                    {notification.recipient || 'No recipient'} · {formatDateTime(notification.createdAt)}
                  </p>
                  {notification.detail && (
                    <p className="mt-1 text-xs leading-relaxed text-[var(--muted)]">{notification.detail}</p>
                  )}
                </li>
              ))}
            </ul>
          )}
          <p className="mt-4 border-t border-[var(--ice-line)] pt-4 text-xs leading-relaxed text-[var(--muted)]">
            Failed or skipped notifications never block a request. They are recorded here so the team
            can follow up manually.
          </p>
        </Panel>
      </div>
    </div>
  )
}

function Panel({
  title,
  aside,
  children,
}: {
  title: string
  aside?: ReactNode
  children: ReactNode
}) {
  return (
    <section className="panel p-5 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--cryo)]">{title}</h2>
        {aside}
      </div>
      <div className="mt-4">{children}</div>
    </section>
  )
}

function Field({
  label,
  wide = false,
  children,
}: {
  label: string
  wide?: boolean
  children: ReactNode
}) {
  return (
    <div className={wide ? 'sm:col-span-2' : undefined}>
      <dt className="font-mono text-[8px] uppercase tracking-[0.12em] text-[var(--muted)]">{label}</dt>
      <dd className="mt-1 break-words text-sm leading-relaxed text-[var(--frost)]">{children || '—'}</dd>
    </div>
  )
}
