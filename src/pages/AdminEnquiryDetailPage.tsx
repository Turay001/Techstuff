import { useCallback, useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useAdminAuth } from '../components/admin/AdminAuth'
import { FormField } from '../components/forms/FormField'
import { fieldClass } from '../components/forms/fieldStyles'
import { StatusBadge, type StatusTone } from '../components/ui/StatusBadge'
import { company } from '../content/company'
import {
  contactStatuses,
  contactStatusLabel,
  currencyLabel,
  fieldValueLabel,
  getJourney,
  journeyFields,
} from '../content/journeys'
import {
  addEnquiryNote,
  ApiError,
  enquiryAttachmentUrl,
  formatDate,
  formatDateTime,
  getEnquiry,
  updateEnquiryStatus,
  type EnquiryDetail,
  type EnquiryRecord,
} from '../lib/adminApi'
import { formatFileSize } from '../lib/productRequestApi'
import { usePageMeta } from '../lib/seo'

const statusTone = (status: string): StatusTone => {
  if (status === 'resolved') return 'positive'
  if (status === 'new' || status === 'awaiting-client') return 'warning'
  if (status === 'in-review' || status === 'in-progress') return 'pending'
  return 'neutral'
}

function whatsappLink(number: string | null | undefined) {
  const digits = String(number ?? '').replace(/[^\d]/g, '')
  return digits ? `https://wa.me/${digits}` : null
}

function displayBudget(request: EnquiryRecord): string {
  if (request.estimatedBudget === null) return 'Not specified'
  return `${currencyLabel(request.currency ?? 'NLE')} ${request.estimatedBudget.toLocaleString('en-US')}`
}

const contactFieldIds = new Set([
  'fullName',
  'email',
  'phone',
  'contactPreference',
  'organization',
  'organizationName',
  'organizationWebsite',
  'organizationLocation',
  'position',
])

export default function AdminEnquiryDetailPage() {
  const { id = '' } = useParams()
  const { clearSession } = useAdminAuth()
  const [detail, setDetail] = useState<EnquiryDetail | null>(null)
  const [status, setStatus] = useState('new')
  const [statusNote, setStatusNote] = useState('')
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)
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
        const result = await getEnquiry(id)
        setDetail(result)
        setStatus(result.request.status)
      } catch (caught) {
        const message = handleError(
          caught,
          'This enquiry could not be loaded. Check your connection and try again.',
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
      : 'Enquiry detail | TechStuff request desk',
    description: 'Private enquiry record for the TechStuff team.',
    path: `/admin/enquiries/${id}`,
    noindex: true,
  })

  const journey = detail ? getJourney(detail.request.journey) : null
  const fieldDefinitions = useMemo(() => (journey ? journeyFields(journey) : []), [journey])

  const fieldEntries = useMemo(() => {
    if (!detail) return []
    return fieldDefinitions
      .filter((field) => !contactFieldIds.has(field.id))
      .map((field) => ({
        id: field.id,
        label: field.label,
        value: fieldValueLabel(field, detail.request.fields[field.id]),
      }))
      .filter((entry) => entry.value !== '')
  }, [detail, fieldDefinitions])

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 md:px-8">
        <p role="status" className="panel p-6 text-sm text-[var(--muted)]">
          Loading enquiry…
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
          {loadError ?? 'Enquiry not found.'}
        </div>
        <div className="mt-5 flex flex-wrap gap-3">
          <button type="button" onClick={() => void loadDetail()} className="btn-secondary">
            [ TRY AGAIN ]
          </button>
          <Link to="/admin/enquiries" className="btn-secondary">
            [ BACK TO ENQUIRIES ]
          </Link>
        </div>
      </div>
    )
  }

  const request = detail.request
  const whatsapp = whatsappLink(request.phone)
  const timelineField = fieldDefinitions.find((field) => field.id === 'timeline')
  const priorityField = fieldDefinitions.find((field) => field.id === 'priority')

  const submitStatus = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSaving(true)
    setSaveError(null)
    setSaveNotice(null)
    try {
      const result = await updateEnquiryStatus(request.id, {
        status,
        note: statusNote.trim() || undefined,
      })
      setSaveNotice(
        result.statusChanged
          ? `Status changed to ${contactStatusLabel(result.request.status)}.`
          : 'Status note saved.',
      )
      setStatusNote('')
      await loadDetail(false)
    } catch (caught) {
      const message = handleError(
        caught,
        'The enquiry could not be updated. Check your connection and try again.',
      )
      if (message !== null) setSaveError(message)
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
      const note = await addEnquiryNote(request.id, body)
      setDetail((current) => (current ? { ...current, notes: [note, ...current.notes] } : current))
      setNoteBody('')
    } catch (caught) {
      const message = handleError(
        caught,
        'The note could not be saved. Check your connection and try again.',
      )
      if (message !== null) setNoteError(message)
    } finally {
      setSavingNote(false)
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 md:px-8 md:py-14">
      <Link
        to="/admin/enquiries"
        className="inline-flex min-h-[36px] items-center font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--muted)] transition-colors hover:text-[var(--cryo)]"
      >
        ← All enquiries
      </Link>

      <header className="mt-5 flex flex-wrap items-start justify-between gap-5">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--cryo)]">
              {request.referenceNumber}
            </p>
            <StatusBadge tone={statusTone(request.status)}>
              {contactStatusLabel(request.status)}
            </StatusBadge>
            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--muted)]">
              {journey?.label ?? request.journey}
            </span>
          </div>
          <h1 className="mt-3 font-display text-3xl font-bold tracking-[-0.03em] text-[var(--frost)] md:text-5xl">
            {request.fullName}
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
            href={`mailto:${request.email}?subject=${encodeURIComponent(`${journey?.label ?? 'Enquiry'} ${request.referenceNumber}`)}`}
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
          <Panel title="Enquiry details">
            <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
              <Field label="Subject" wide>
                {request.subject}
              </Field>
              <Field label="Preferred contact">
                {contactPreferenceLabel(journey, request.contactPreference)}
              </Field>
              <Field label="Location">{request.location}</Field>
              <Field label="Estimated budget">{displayBudget(request)}</Field>
              <Field label="Timeline">
                {request.timeline ? fieldValueLabel(timelineField, request.timeline) : 'Not specified'}
              </Field>
              <Field label="Priority">
                {request.priority ? fieldValueLabel(priorityField, request.priority) : 'Not specified'}
              </Field>
            </dl>

            {fieldEntries.length > 0 && (
              <div className="mt-6 border-t border-[var(--ice-line)] pt-5">
                <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-[var(--cryo)]">
                  Answers
                </p>
                <dl className="mt-3 grid gap-x-6 gap-y-4 sm:grid-cols-2">
                  {fieldEntries.map((entry) => (
                    <Field key={entry.id} label={entry.label} wide={entry.value.length > 120}>
                      <span className="whitespace-pre-wrap">{entry.value}</span>
                    </Field>
                  ))}
                </dl>
              </div>
            )}
          </Panel>

          <Panel title="Contact details">
            <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
              <Field label="Name">{request.fullName}</Field>
              <Field label="Organisation">{request.organization}</Field>
              <Field label="Email">
                <a
                  href={`mailto:${request.email}`}
                  className="break-all underline decoration-[var(--ice-line)] underline-offset-2 hover:text-[var(--cryo)]"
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
              <Field label="Preferred contact">
                {contactPreferenceLabel(journey, request.contactPreference)}
              </Field>
              <Field label="Location">{request.location}</Field>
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
                No files were attached to this enquiry. The answers above may still contain
                everything needed to respond.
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
                        {formatFileSize(attachment.sizeBytes)} · Uploaded{' '}
                        {formatDate(attachment.createdAt)}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {attachment.mimeType.startsWith('image/') && (
                        <a
                          href={enquiryAttachmentUrl(request.id, attachment.id, true)}
                          target="_blank"
                          rel="noreferrer noopener"
                          className="btn-secondary !min-h-[34px] !px-2.5 !py-1.5 text-[9px]"
                        >
                          [ VIEW ]
                        </a>
                      )}
                      <a
                        href={enquiryAttachmentUrl(request.id, attachment.id)}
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
                htmlFor="enquiryNote"
                className="font-mono text-[9px] uppercase tracking-[0.14em] text-[var(--muted)]"
              >
                Add a note
              </label>
              <textarea
                id="enquiryNote"
                rows={3}
                value={noteBody}
                onChange={(event) => setNoteBody(event.target.value)}
                className={`mt-2 ${fieldClass(false)}`}
                placeholder="Record a call summary, a document review or a follow-up action."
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
                  <li
                    key={note.id}
                    className="border border-[var(--ice-line)] bg-[rgba(8,10,12,0.3)] p-4"
                  >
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
          <Panel title="Status">
            <form onSubmit={submitStatus} className="space-y-5">
              {saveError && (
                <div
                  role="alert"
                  className="border border-[var(--danger-border)] bg-[rgba(255,180,180,0.08)] px-3 py-2 text-xs leading-relaxed text-[var(--danger)]"
                >
                  {saveError}
                </div>
              )}

              <FormField id="enquiryStatusUpdate" label="Enquiry status" required>
                <select
                  id="enquiryStatusUpdate"
                  value={status}
                  onChange={(event) => setStatus(event.target.value)}
                  className={fieldClass(false)}
                >
                  {contactStatuses.map((option) => (
                    <option key={option.id} value={option.id}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </FormField>

              <FormField
                id="enquiryStatusNote"
                label="Status note"
                hint="Optional. Recorded in the enquiry history."
              >
                <textarea
                  id="enquiryStatusNote"
                  rows={3}
                  value={statusNote}
                  onChange={(event) => setStatusNote(event.target.value)}
                  className={fieldClass(false)}
                  placeholder="e.g. Replied with programme dates; awaiting confirmation."
                />
              </FormField>

              <button type="submit" disabled={saving} aria-busy={saving} className="btn-primary w-full">
                {saving ? '[ SAVING… ]' : '[ SAVE STATUS ]'}
              </button>
            </form>
          </Panel>

          <Panel title="Quick contact">
            <div className="flex flex-col gap-3 text-sm">
              <a
                href={`mailto:${request.email}?subject=${encodeURIComponent(`${journey?.label ?? 'Enquiry'} ${request.referenceNumber}`)}`}
                className="break-all text-[var(--muted)] transition-colors hover:text-[var(--frost)]"
              >
                {request.email}
              </a>
              <a
                href={`tel:${request.phone}`}
                className="text-[var(--muted)] transition-colors hover:text-[var(--frost)]"
              >
                {request.phone}
              </a>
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
                        {contactStatusLabel(event.fromStatus)} →{' '}
                        <span className="text-[var(--cryo)]">
                          {contactStatusLabel(event.toStatus)}
                        </span>
                      </>
                    ) : (
                      <span className="text-[var(--cryo)]">
                        {contactStatusLabel(event.toStatus)}
                      </span>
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
              No notification attempts have been recorded for this enquiry.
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
                    {notification.recipient || 'No recipient'} ·{' '}
                    {formatDateTime(notification.createdAt)}
                  </p>
                  {notification.detail && (
                    <p className="mt-1 text-xs leading-relaxed text-[var(--muted)]">
                      {notification.detail}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          )}
          <p className="mt-4 border-t border-[var(--ice-line)] pt-4 text-xs leading-relaxed text-[var(--muted)]">
            Failed or skipped notifications never block an enquiry. They are recorded here so the
            team can follow up manually.
          </p>
        </Panel>
      </div>
    </div>
  )
}

function contactPreferenceLabel(
  journey: ReturnType<typeof getJourney>,
  value: string,
): string {
  if (!journey) return value
  const field = journeyFields(journey).find((item) => item.id === 'contactPreference')
  return fieldValueLabel(field, value) || value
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
        <h2 className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--cryo)]">
          {title}
        </h2>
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
      <dd className="mt-1 break-words text-sm leading-relaxed text-[var(--frost)]">
        {children || '—'}
      </dd>
    </div>
  )
}
