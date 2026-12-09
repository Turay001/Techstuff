import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { PageShell } from '../layout/PageShell'
import { FormErrorSummary } from '../forms/FormErrorSummary'
import { JourneyField } from './JourneyField'
import { JourneyProgress } from './JourneyProgress'
import { JourneyReview } from './JourneyReview'
import { JourneyUploader } from './JourneyUploader'
import { company } from '../../content/company'
import {
  attachmentConfig,
  fieldValueLabel,
  getJourney,
  initialJourneyValues,
  isFieldVisible,
  subjectLabel,
  visibleFields,
  type Journey,
  type JourneyId,
} from '../../content/journeys'
import {
  deleteJourneyAttachment,
  JourneyApiError,
  submitJourneyRequest,
  uploadJourneyAttachment,
  validateJourneyFile,
} from '../../lib/journeyApi'
import { clearJourneyDraft, loadJourneyDraft, saveJourneyDraft } from '../../lib/journeyDraft'
import type { JourneyAttachment, JourneySubmitResponse, JourneyValues } from '../../lib/journeyTypes'
import {
  journeyStepForField,
  journeyValuesPayload,
  validateField,
  validateJourneyAll,
  validateJourneyStep,
} from '../../lib/journeyValidation'

function createToken() {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID()
  return `ts-${Date.now()}-${Math.random().toString(36).slice(2, 12)}`
}

function buildFallbackMailto(journey: Journey, values: JourneyValues, reference: string) {
  const subject = `${journey.subjectPrefix} ${subjectLabel(journey, values) || journey.label} (${reference})`
  const lines = [`Reference: ${reference}`, `Request type: ${journey.label}`, '']
  for (const field of visibleFields(journey, values)) {
    const value = fieldValueLabel(field, values[field.id])
    if (value) lines.push(`${field.label}: ${value}`)
  }
  lines.push('', 'Submitted through the TechStuff website.')
  return `mailto:${company.emailHref}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join('\n'))}`
}

export default function JourneyPage({ journeyId }: { journeyId: JourneyId }) {
  const journey = getJourney(journeyId)
  if (!journey) {
    return (
      <PageShell eyebrow="Request desk" title="This request type is not available.">
        <Link to="/contact" className="btn-secondary">
          [ BACK TO CONTACT ]
        </Link>
      </PageShell>
    )
  }
  return <JourneyWizard journey={journey} />
}

function JourneyWizard({ journey }: { journey: Journey }) {
  const draft = useMemo(() => loadJourneyDraft(journey.id), [journey.id])

  const [values, setValues] = useState<JourneyValues>(() =>
    draft
      ? { ...initialJourneyValues(journey), ...draft.values }
      : initialJourneyValues(journey),
  )
  const [step, setStep] = useState(() =>
    draft ? Math.min(Math.max(draft.step, 0), journey.steps.length - 1) : 0,
  )
  const [restoredDraft, setRestoredDraft] = useState(Boolean(draft))
  const [interacted, setInteracted] = useState(Boolean(draft))
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [attachments, setAttachments] = useState<JourneyAttachment[]>([])
  const [privacyConsent, setPrivacyConsent] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [confirmation, setConfirmation] = useState<JourneySubmitResponse | null>(null)
  const [honeypot, setHoneypot] = useState('')

  const submissionKey = useRef(createToken())
  const draftToken = useRef(createToken())
  const formStartedAt = useRef(new Date().toISOString())
  const headingRef = useRef<HTMLHeadingElement>(null)
  const confirmationRef = useRef<HTMLHeadingElement>(null)
  const mounted = useRef(false)
  const attachmentsRef = useRef(attachments)
  attachmentsRef.current = attachments

  const effectiveStep = Math.min(step, journey.steps.length - 1)
  const currentStep = journey.steps[effectiveStep]
  const uploading = attachments.some((attachment) => attachment.status === 'uploading')
  const readyAttachments = attachments.filter(
    (attachment) => attachment.status === 'ready' && attachment.attachmentId,
  )
  const dirty = interacted && !confirmation
  const progressPercent = useMemo(() => {
    const requiredFields = visibleFields(journey, values).filter(
      (field) => field.required && !field.default,
    )
    const total = requiredFields.length + 1
    if (total === 0) return 0
    const completed =
      requiredFields.filter((field) => validateField(field, values[field.id]) === null).length +
      (privacyConsent ? 1 : 0)
    return Math.round((completed / total) * 100)
  }, [journey, values, privacyConsent])

  useEffect(() => {
    return () => {
      for (const attachment of attachmentsRef.current) {
        if (attachment.previewUrl) URL.revokeObjectURL(attachment.previewUrl)
      }
    }
  }, [])

  useEffect(() => {
    if (confirmation) {
      confirmationRef.current?.focus()
      confirmationRef.current?.scrollIntoView({ block: 'center' })
      return
    }
    if (!mounted.current) {
      mounted.current = true
      return
    }
    headingRef.current?.focus()
    headingRef.current?.scrollIntoView({ block: 'center' })
  }, [effectiveStep, confirmation])

  useEffect(() => {
    if (!interacted || confirmation) return
    const payload = journeyValuesPayload(values)
    const timer = window.setTimeout(() => saveJourneyDraft(journey.id, payload, step), 250)
    return () => window.clearTimeout(timer)
  }, [values, step, interacted, confirmation, journey.id])

  useEffect(() => {
    if (!dirty) return
    const handleClick = (event: MouseEvent) => {
      const target = event.target
      if (!(target instanceof Element)) return
      const anchor = target.closest('a')
      if (!anchor) return
      const href = anchor.getAttribute('href') ?? ''
      if (!href.startsWith('/') || href.startsWith('//')) return
      if (anchor.getAttribute('target') === '_blank' || anchor.hasAttribute('download')) return
      if (window.confirm('You have not submitted this enquiry yet. Leave and discard your answers?')) {
        return
      }
      event.preventDefault()
      event.stopPropagation()
    }
    document.addEventListener('click', handleClick, true)
    return () => document.removeEventListener('click', handleClick, true)
  }, [dirty])

  useEffect(() => {
    if (!dirty) return
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault()
      event.returnValue = ''
    }
    window.addEventListener('beforeunload', handleBeforeUnload)
    return () => window.removeEventListener('beforeunload', handleBeforeUnload)
  }, [dirty])

  const updateField = (fieldId: string, value: string | string[]) => {
    setInteracted(true)
    setValues((current) => ({ ...current, [fieldId]: value }))
    setErrors((current) => {
      if (!current[fieldId]) return current
      const next = { ...current }
      delete next[fieldId]
      return next
    })
  }

  const clearAttachmentError = () => {
    setErrors((current) => {
      if (!current.attachmentIds) return current
      const next = { ...current }
      delete next.attachmentIds
      return next
    })
  }

  const focusFirstError = (nextErrors: Record<string, string>) => {
    const first = Object.keys(nextErrors)[0]
    if (!first) return
    window.setTimeout(() => {
      const target =
        document.getElementById(first) ?? document.getElementById('journey-error-summary')
      target?.focus()
      target?.scrollIntoView({ block: 'center' })
    }, 60)
  }

  const moveToStep = (index: number) => {
    setInteracted(true)
    setStep(index)
    setErrors({})
    setSubmitError(null)
  }

  const goNext = () => {
    const nextErrors = validateJourneyStep(journey, effectiveStep, values)
    if (currentStep.upload && uploading) {
      nextErrors.attachmentIds =
        'Wait for all files to finish uploading, or remove the file that is still uploading.'
    }
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      focusFirstError(nextErrors)
      return
    }
    moveToStep(Math.min(journey.steps.length - 1, effectiveStep + 1))
  }

  const goBack = () => {
    setErrors({})
    setSubmitError(null)
    setStep(Math.max(0, effectiveStep - 1))
  }

  const uploadItem = async (item: JourneyAttachment) => {
    try {
      const uploaded = await uploadJourneyAttachment(
        item.file,
        draftToken.current,
        journey.id,
        (progress) => {
          setAttachments((current) =>
            current.map((attachment) =>
              attachment.localId === item.localId ? { ...attachment, progress } : attachment,
            ),
          )
        },
      )
      setAttachments((current) => {
        const exists = current.some((attachment) => attachment.localId === item.localId)
        if (!exists) {
          void deleteJourneyAttachment(uploaded.id, draftToken.current, journey.id).catch(() => {})
          return current
        }
        return current.map((attachment) =>
          attachment.localId === item.localId
            ? {
                ...attachment,
                attachmentId: uploaded.id,
                fileName: uploaded.fileName,
                mimeType: uploaded.mimeType,
                sizeBytes: uploaded.sizeBytes,
                progress: 100,
                status: 'ready' as const,
                error: undefined,
              }
            : attachment,
        )
      })
    } catch (error) {
      setAttachments((current) =>
        current.map((attachment) =>
          attachment.localId === item.localId
            ? {
                ...attachment,
                status: 'error' as const,
                error:
                  error instanceof Error
                    ? error.message
                    : 'The file could not be uploaded. Try again or remove it.',
              }
            : attachment,
        ),
      )
    }
  }

  const addFiles = (files: File[]) => {
    setInteracted(true)
    const available = attachmentConfig.maxFiles - attachmentsRef.current.length
    if (available <= 0) {
      setErrors((current) => ({
        ...current,
        attachmentIds: `You can attach up to ${attachmentConfig.maxFiles} files.`,
      }))
      return
    }

    const selected = files.slice(0, available)
    const messages: string[] = []
    if (files.length > available) {
      messages.push(
        `Only ${available} more file${available === 1 ? '' : 's'} could be added. The maximum is ${attachmentConfig.maxFiles}.`,
      )
    }

    const accepted: JourneyAttachment[] = []
    for (const file of selected) {
      const message = validateJourneyFile(file)
      if (message) {
        messages.push(message)
        continue
      }
      const isImage = file.type.startsWith('image/')
      accepted.push({
        localId: createToken(),
        file,
        fileName: file.name,
        mimeType: file.type || 'application/octet-stream',
        sizeBytes: file.size,
        previewUrl: isImage ? URL.createObjectURL(file) : undefined,
        progress: 0,
        status: 'uploading',
      })
    }

    if (messages.length > 0) {
      setErrors((current) => ({ ...current, attachmentIds: messages.join(' ') }))
    } else {
      clearAttachmentError()
    }

    if (accepted.length === 0) return
    setAttachments((current) => [...current, ...accepted])
    for (const item of accepted) void uploadItem(item)
  }

  const removeAttachment = (localId: string) => {
    const item = attachmentsRef.current.find((attachment) => attachment.localId === localId)
    if (item?.previewUrl) URL.revokeObjectURL(item.previewUrl)
    setAttachments((current) => current.filter((attachment) => attachment.localId !== localId))
    if (item?.attachmentId) {
      void deleteJourneyAttachment(item.attachmentId, draftToken.current, journey.id).catch(() => {})
    }
    clearAttachmentError()
  }

  const retryAttachment = (localId: string) => {
    const item = attachmentsRef.current.find((attachment) => attachment.localId === localId)
    if (!item) return
    setAttachments((current) =>
      current.map((attachment) =>
        attachment.localId === localId
          ? {
              ...attachment,
              attachmentId: undefined,
              status: 'uploading' as const,
              progress: 0,
              error: undefined,
            }
          : attachment,
      ),
    )
    void uploadItem({ ...item, status: 'uploading', progress: 0 })
  }

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSubmitError(null)

    const nextErrors = validateJourneyAll(journey, values)
    if (uploading) {
      nextErrors.attachmentIds = 'Wait for all files to finish uploading before submitting.'
    }
    if (!privacyConsent) {
      nextErrors.privacyConsent = 'Please agree to the privacy notice before submitting.'
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      const first = Object.keys(nextErrors)[0]
      setStep(journeyStepForField(journey, first))
      focusFirstError(nextErrors)
      return
    }

    setSubmitting(true)
    try {
      const result = await submitJourneyRequest({
        journey: journey.id,
        values: {
          ...journeyValuesPayload(values),
          attachmentIds: readyAttachments.map((attachment) => attachment.attachmentId as string),
          draftToken: draftToken.current,
        },
        submissionKey: submissionKey.current,
        formStartedAt: formStartedAt.current,
        privacyConsent,
        website: honeypot,
      })
      clearJourneyDraft(journey.id)
      setRestoredDraft(false)
      setConfirmation(result)
      setErrors({})
      setPrivacyConsent(false)
    } catch (error) {
      if (error instanceof JourneyApiError) {
        if (Object.keys(error.fields).length > 0) {
          setErrors(error.fields)
          const first = Object.keys(error.fields)[0]
          setStep(journeyStepForField(journey, first))
          focusFirstError(error.fields)
        }
        setSubmitError(error.message)
      } else {
        setSubmitError(
          'The request could not be submitted. Your details are still here. Please try again.',
        )
      }
    } finally {
      setSubmitting(false)
    }
  }

  const resetForm = () => {
    for (const attachment of attachmentsRef.current) {
      if (attachment.previewUrl) URL.revokeObjectURL(attachment.previewUrl)
    }
    clearJourneyDraft(journey.id)
    setAttachments([])
    setValues(initialJourneyValues(journey))
    setStep(0)
    setErrors({})
    setPrivacyConsent(false)
    setSubmitError(null)
    setConfirmation(null)
    setHoneypot('')
    setInteracted(false)
    setRestoredDraft(false)
    submissionKey.current = createToken()
    draftToken.current = createToken()
    formStartedAt.current = new Date().toISOString()
  }

  if (confirmation) {
    const reference = confirmation.request.referenceNumber
    const deliveryUnavailable =
      !confirmation.duplicate && confirmation.emailDelivery !== 'sent'
    return (
      <PageShell
        eyebrow={journey.eyebrow}
        title={journey.confirmation.heading}
        intro={journey.confirmation.body}
        metaTitle={`${journey.label} received | TechStuff`}
        metaDescription={`Your ${journey.label.toLowerCase()} has been received by the TechStuff team.`}
        breadcrumbs={[{ label: 'Contact', to: '/contact' }, { label: journey.label }]}
        noindex
      >
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <div className="panel p-6 md:p-8" role="status" aria-live="polite">
              <h2
                ref={confirmationRef}
                tabIndex={-1}
                className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--muted)] outline-none"
              >
                Your reference number
              </h2>
              <p className="mt-2 break-all font-mono text-xl tracking-[0.08em] text-[var(--cryo)] md:text-2xl">
                {reference}
              </p>

              {confirmation.duplicate && (
                <p className="mt-4 border border-[rgba(255,196,120,0.35)] bg-[rgba(255,196,120,0.06)] px-4 py-3 text-xs leading-relaxed text-[#ffc478]">
                  This submission had already been received. The reference above is the original
                  enquiry, so you do not need to submit it again.
                </p>
              )}

              {deliveryUnavailable ? (
                <div
                  role="alert"
                  className="mt-4 border border-[rgba(255,196,120,0.35)] bg-[rgba(255,196,120,0.06)] px-4 py-3 text-xs leading-relaxed text-[#ffc478]"
                >
                  <p>
                    Your enquiry is saved securely, but the automatic email notification could not
                    be {confirmation.emailDelivery === 'not-configured' ? 'sent because email delivery is not configured' : 'delivered'}.
                  </p>
                  <a
                    href={buildFallbackMailto(journey, values, reference)}
                    className="mt-3 inline-flex min-h-[36px] items-center font-mono text-[10px] uppercase tracking-[0.12em] underline underline-offset-4"
                  >
                    [ SEND A COPY BY EMAIL ]
                  </a>
                  <p className="mt-2">
                    This opens a prepared email addressed to {company.emailHref}. Send it if you would
                    like a second copy to reach the team directly.
                  </p>
                </div>
              ) : (
                !confirmation.duplicate && (
                  <p className="mt-4 border border-[rgba(124,232,255,0.35)] bg-[rgba(124,232,255,0.06)] px-4 py-3 text-xs leading-relaxed text-[var(--frost)]">
                    The TechStuff team has been notified by email.
                  </p>
                )
              )}

              <h2 className="mt-6 font-display text-xl font-bold text-[var(--frost)]">
                What happens next
              </h2>
              <ol className="mt-4 space-y-3">
                {journey.confirmation.nextSteps.map((item, index) => (
                  <li key={item} className="flex gap-3 text-sm leading-relaxed text-[var(--muted)]">
                    <span className="font-mono text-[10px] text-[var(--cryo)]">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ol>
              <p className="mt-6 text-xs leading-relaxed text-[var(--muted)]">
                Keep your reference number for follow-up. If anything changes, contact us on
                WhatsApp or email and include the reference.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <button type="button" onClick={resetForm} className="btn-primary">
                  [ SUBMIT ANOTHER ENQUIRY ]
                </button>
                <Link to="/contact" className="btn-secondary">
                  [ BACK TO CONTACT ]
                </Link>
              </div>
            </div>
          </div>

          <aside className="h-fit space-y-5 lg:col-span-4">
            <div className="panel p-6">
              <p className="font-mono text-[10px] tracking-[0.16em] text-[var(--frost)]">
                NEED TO ADD SOMETHING?
              </p>
              <div className="mt-4 flex flex-col gap-3 text-sm text-[var(--muted)]">
                <a
                  href={`https://wa.me/${company.phone.whatsapp}?text=${encodeURIComponent(
                    `Hello TechStuff, I am following up on ${journey.label.toLowerCase()} ${reference}.`,
                  )}`}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="transition-colors hover:text-[var(--frost)]"
                >
                  WhatsApp {company.phone.display}
                </a>
                <a
                  href={`mailto:${company.emailHref}?subject=${encodeURIComponent(
                    `${journey.label} ${reference}`,
                  )}`}
                  className="transition-colors hover:text-[var(--frost)]"
                >
                  {company.email}
                </a>
              </div>
            </div>

            {journey.id === 'academy' && (
              <div className="panel p-6">
                <p className="font-mono text-[10px] tracking-[0.16em] text-[var(--frost)]">
                  ACADEMY LINKS
                </p>
                <div className="mt-4 flex flex-col gap-3 text-sm">
                  <Link
                    to="/academy"
                    className="text-[var(--cryo)] transition-colors hover:text-[var(--frost)]"
                  >
                    [ EXPLORE ACADEMY PROGRAMMES ]
                  </Link>
                  <a
                    href="/os-masterclass/"
                    className="text-[var(--cryo)] transition-colors hover:text-[var(--frost)]"
                  >
                    [ OFFICIAL REGISTRATION PORTAL ]
                  </a>
                </div>
              </div>
            )}

            <div className="panel p-6">
              <p className="font-mono text-[10px] tracking-[0.16em] text-[var(--frost)]">
                {journey.aside.heading.toUpperCase()}
              </p>
              <ul className="mt-4">
                {journey.aside.points.map((point) => (
                  <li
                    key={point}
                    className="border-t border-[var(--ice-line)] py-3 text-sm leading-relaxed text-[var(--muted)]"
                  >
                    {point}
                  </li>
                ))}
              </ul>
            </div>

            <p className="border-l border-[rgba(124,232,255,0.3)] pl-4 text-xs leading-relaxed text-[var(--muted)]">
              {journey.aside.privacy}
            </p>
          </aside>
        </div>
      </PageShell>
    )
  }

  return (
    <PageShell
      eyebrow={journey.eyebrow}
      title={journey.title}
      intro={journey.intro}
      metaTitle={journey.metaTitle}
      metaDescription={journey.metaDescription}
      breadcrumbs={[{ label: 'Contact', to: '/contact' }, { label: journey.label }]}
    >
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-8">
          {restoredDraft && (
            <div
              role="status"
              className="mt-4 flex flex-wrap items-center justify-between gap-3 border border-[rgba(124,232,255,0.35)] bg-[rgba(124,232,255,0.06)] px-4 py-3"
            >
              <p className="text-xs leading-relaxed text-[var(--frost)]">
                We restored the answers saved in this browser. Uploaded files are not restored, so
                re-attach anything you still need.
              </p>
              <button
                type="button"
                onClick={resetForm}
                className="min-h-[36px] font-mono text-[9px] uppercase tracking-[0.12em] text-[var(--cryo)] underline underline-offset-4"
              >
                [ START FRESH ]
              </button>
            </div>
          )}

          <div className="panel mt-5 p-5 md:p-8" id="journey-form">
            <JourneyProgress percent={progressPercent} />
            <h2
              ref={headingRef}
              tabIndex={-1}
              className="mt-5 font-display text-2xl font-bold tracking-[-0.025em] text-[var(--frost)] outline-none md:text-3xl"
            >
              {currentStep.title}
            </h2>
            {currentStep.intro && (
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--muted)]">
                {currentStep.intro}
              </p>
            )}

            <form onSubmit={submit} noValidate className="mt-7">
              <div id="journey-error-summary" tabIndex={-1} className="outline-none">
                <FormErrorSummary errors={errors} />
              </div>

              {submitError && (
                <div
                  role="alert"
                  className="mt-4 border border-[var(--danger-border)] bg-[rgba(255,180,180,0.08)] px-4 py-3 text-sm leading-relaxed text-[var(--danger)]"
                >
                  {submitError}{' '}
                  <a
                    href={`mailto:${company.emailHref}`}
                    className="underline underline-offset-2"
                  >
                    You can also email TechStuff directly.
                  </a>
                </div>
              )}

              <div className="mt-6">
                {currentStep.review ? (
                  <div className="space-y-5">
                    <JourneyReview
                      journey={journey}
                      values={values}
                      attachments={attachments}
                      onEdit={moveToStep}
                    />
                    <div className="border border-[var(--ice-line)] bg-[rgba(8,10,12,0.32)] p-4">
                      <label className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed text-[var(--muted)]">
                        <input
                          type="checkbox"
                          id="privacyConsent"
                          checked={privacyConsent}
                          onChange={(event) => {
                            setInteracted(true)
                            setPrivacyConsent(event.target.checked)
                            setErrors((current) => {
                              if (!current.privacyConsent) return current
                              const next = { ...current }
                              delete next.privacyConsent
                              return next
                            })
                          }}
                          aria-invalid={Boolean(errors.privacyConsent)}
                          aria-describedby={
                            errors.privacyConsent ? 'privacyConsent-error' : undefined
                          }
                          className="mt-0.5 h-5 w-5 shrink-0 accent-[var(--cryo)]"
                        />
                        <span>
                          I agree to TechStuff storing and using these details and uploaded files to
                          review this {journey.label.toLowerCase()} and contact me. I have read the{' '}
                          <Link
                            to="/privacy"
                            className="text-[var(--cryo)] underline underline-offset-2"
                          >
                            privacy notice
                          </Link>
                          .
                        </span>
                      </label>
                      {errors.privacyConsent && (
                        <p
                          id="privacyConsent-error"
                          className="field-error mt-2 text-xs"
                          role="alert"
                        >
                          {errors.privacyConsent}
                        </p>
                      )}
                    </div>

                    <div aria-hidden="true" className="hidden">
                      <label htmlFor="journeyWebsite">Website</label>
                      <input
                        id="journeyWebsite"
                        name="website"
                        tabIndex={-1}
                        autoComplete="off"
                        value={honeypot}
                        onChange={(event) => setHoneypot(event.target.value)}
                      />
                    </div>

                    {uploading && (
                      <p className="border-l border-[rgba(255,196,120,0.5)] pl-3 text-xs text-[#ffc478]">
                        A file is still uploading. Wait for it to finish before submitting.
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="space-y-6">
                    {currentStep.upload && (
                      <div id="attachmentIds" tabIndex={-1} className="outline-none">
                        <JourneyUploader
                          attachments={attachments}
                          title={currentStep.title}
                          hint={currentStep.intro}
                          disabled={submitting}
                          onAdd={addFiles}
                          onRemove={removeAttachment}
                          onRetry={retryAttachment}
                        />
                      </div>
                    )}

                    {currentStep.fields.some((field) => isFieldVisible(field, values)) && (
                      <div className="grid gap-5 sm:grid-cols-2">
                        {currentStep.fields
                          .filter((field) => isFieldVisible(field, values))
                          .map((field) => (
                            <JourneyField
                              key={field.id}
                              field={field}
                              value={values[field.id]}
                              error={errors[field.id]}
                              onChange={(value) => updateField(field.id, value)}
                            />
                          ))}
                      </div>
                    )}

                    {errors.attachmentIds && (
                      <p id="attachmentIds-error" className="field-error text-xs" role="alert">
                        {errors.attachmentIds}
                      </p>
                    )}

                    {currentStep.upload && (
                      <div className="border-l border-[rgba(124,232,255,0.3)] pl-4 text-xs leading-relaxed text-[var(--muted)]">
                        <p>
                          Files are optional. You can submit without uploading anything, and each
                          file can be up to 10&nbsp;MB.
                        </p>
                        <p className="mt-2">
                          Uploads are stored privately and are only available to the TechStuff team.
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--ice-line)] pt-6">
                <div>
                  {effectiveStep > 0 && (
                    <button type="button" onClick={goBack} className="btn-secondary">
                      [ BACK ]
                    </button>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  {effectiveStep < journey.steps.length - 1 ? (
                    <button
                      type="button"
                      onClick={goNext}
                      disabled={uploading && Boolean(currentStep.upload)}
                      className="btn-primary"
                    >
                      {uploading && currentStep.upload
                        ? '[ WAITING FOR UPLOAD… ]'
                        : '[ CONTINUE ]'}
                    </button>
                  ) : (
                    <button
                      type="submit"
                      disabled={submitting || uploading}
                      aria-busy={submitting}
                      className="btn-primary"
                    >
                      {submitting
                        ? '[ SUBMITTING… ]'
                        : `[ SUBMIT ${journey.label.toUpperCase()} ]`}
                    </button>
                  )}
                </div>
              </div>
            </form>
          </div>
        </div>

        <aside className="h-fit space-y-5 lg:col-span-4">
          <div className="panel p-6">
            <p className="font-mono text-[10px] tracking-[0.16em] text-[var(--frost)]">
              {journey.aside.heading.toUpperCase()}
            </p>
            <ul className="mt-4">
              {journey.aside.points.map((point) => (
                <li
                  key={point}
                  className="border-t border-[var(--ice-line)] py-3 text-sm leading-relaxed text-[var(--muted)]"
                >
                  {point}
                </li>
              ))}
            </ul>
          </div>

          <div className="panel p-6">
            <p className="font-mono text-[10px] tracking-[0.16em] text-[var(--frost)]">NEED HELP?</p>
            <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">
              If you are unsure what to enter, contact us directly and we will help you describe the
              request.
            </p>
            <div className="mt-4 flex flex-col gap-3 text-sm text-[var(--muted)]">
              <a
                href={`https://wa.me/${company.phone.whatsapp}`}
                target="_blank"
                rel="noreferrer noopener"
                className="transition-colors hover:text-[var(--frost)]"
              >
                WhatsApp {company.phone.display}
              </a>
              <a
                href={`mailto:${company.emailHref}`}
                className="transition-colors hover:text-[var(--frost)]"
              >
                {company.email}
              </a>
            </div>
            {interacted && (
              <p className="mt-4 border-t border-[var(--ice-line)] pt-3 text-xs leading-relaxed text-[var(--muted)]">
                Your answers are saved in this browser until you submit or choose to start fresh.
              </p>
            )}
          </div>

          {journey.id === 'academy' && (
            <div className="panel p-6">
              <p className="font-mono text-[10px] tracking-[0.16em] text-[var(--frost)]">
                ACADEMY LINKS
              </p>
              <div className="mt-4 flex flex-col gap-3 text-sm">
                <Link
                  to="/academy"
                  className="text-[var(--cryo)] transition-colors hover:text-[var(--frost)]"
                >
                  [ EXPLORE ACADEMY PROGRAMMES ]
                </Link>
                <a
                  href="/os-masterclass/"
                  className="text-[var(--cryo)] transition-colors hover:text-[var(--frost)]"
                >
                  [ OFFICIAL REGISTRATION PORTAL ]
                </a>
              </div>
            </div>
          )}

          <p className="border-l border-[rgba(124,232,255,0.3)] pl-4 text-xs leading-relaxed text-[var(--muted)]">
            {journey.aside.privacy}
          </p>
        </aside>
      </div>
    </PageShell>
  )
}
