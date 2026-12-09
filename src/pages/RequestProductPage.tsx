import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { PageShell } from '../components/layout/PageShell'
import { FormErrorSummary } from '../components/forms/FormErrorSummary'
import { FormField } from '../components/forms/FormField'
import { fieldClass } from '../components/forms/fieldStyles'
import { CategoryPicker } from '../components/request/CategoryPicker'
import { ContextualFields } from '../components/request/ContextualFields'
import { FileUploader, type AttachmentItem } from '../components/request/FileUploader'
import { RequestProgress } from '../components/request/RequestProgress'
import { ReviewSummary } from '../components/request/ReviewSummary'
import {
  requestConditions,
  requestContactPreferences,
  requestCurrencies,
  requestProduct,
  requestTimelines,
} from '../content/productRequest'
import { company } from '../content/company'
import {
  ApiError,
  deleteAttachment,
  submitProductRequest,
  uploadAttachment,
  validateAttachmentFile,
  type AiSuggestions,
  type SubmittedRequest,
} from '../lib/productRequestApi'
import {
  initialRequestFormValues,
  fieldStep,
  type RequestFormValues,
} from '../lib/productRequestTypes'
import { isLikelyEmail, isLikelyPhone, validateAllSteps, validateStep } from '../lib/productRequestValidation'

function createToken() {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID()
  return `ts-${Date.now()}-${Math.random().toString(36).slice(2, 12)}`
}

function cleanContext(
  values: Record<string, Record<string, string>>,
  categories: string[],
): Record<string, Record<string, string>> {
  const cleaned: Record<string, Record<string, string>> = {}
  for (const categoryId of categories) {
    const entries = values[categoryId] ?? {}
    const kept = Object.fromEntries(Object.entries(entries).filter(([, value]) => value.trim()))
    if (Object.keys(kept).length > 0) cleaned[categoryId] = kept
  }
  return cleaned
}

export default function RequestProductPage() {
  const [step, setStep] = useState(0)
  const [values, setValues] = useState<RequestFormValues>(initialRequestFormValues)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [attachments, setAttachments] = useState<AttachmentItem[]>([])
  const [privacyConsent, setPrivacyConsent] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [confirmation, setConfirmation] = useState<SubmittedRequest | null>(null)
  const [duplicateNotice, setDuplicateNotice] = useState(false)
  const [appliedNotice, setAppliedNotice] = useState<string | null>(null)
  const [honeypot, setHoneypot] = useState('')

  const submissionKey = useRef(createToken())
  const draftToken = useRef(createToken())
  const formStartedAt = useRef(new Date().toISOString())
  const headingRef = useRef<HTMLHeadingElement>(null)
  const mounted = useRef(false)
  const attachmentsRef = useRef(attachments)
  attachmentsRef.current = attachments

  const uploading = attachments.some((attachment) => attachment.status === 'uploading')
  const readyAttachments = attachments.filter(
    (attachment) => attachment.status === 'ready' && attachment.attachmentId,
  )
  const effectiveStep = useMemo(() => Math.min(step, requestProduct.steps.length - 1), [step])
  const progressPercent = useMemo(() => {
    const checks = [
      values.productCategories.length > 0,
      values.productDescription.trim().length >= 10,
      values.clientName.trim().length >= 2,
      isLikelyEmail(values.email),
      isLikelyPhone(values.phone),
      values.location.trim().length >= 3,
    ]
    const completed = checks.filter(Boolean).length + (privacyConsent ? 1 : 0)
    return Math.round((completed / (checks.length + 1)) * 100)
  }, [values, privacyConsent])

  useEffect(() => {
    return () => {
      for (const attachment of attachmentsRef.current) {
        if (attachment.previewUrl) URL.revokeObjectURL(attachment.previewUrl)
      }
    }
  }, [])

  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true
      return
    }
    headingRef.current?.focus()
    headingRef.current?.scrollIntoView({ block: 'center' })
  }, [effectiveStep, confirmation])

  useEffect(() => {
    if (!appliedNotice) return
    const timer = window.setTimeout(() => setAppliedNotice(null), 7000)
    return () => window.clearTimeout(timer)
  }, [appliedNotice])

  const update = <Key extends keyof RequestFormValues>(field: Key, value: RequestFormValues[Key]) => {
    setValues((current) => ({ ...current, [field]: value }))
    setErrors((current) => {
      if (!current[field as string]) return current
      const next = { ...current }
      delete next[field as string]
      return next
    })
  }

  const updateContext = (categoryId: string, fieldId: string, value: string) => {
    setValues((current) => ({
      ...current,
      productContext: {
        ...current.productContext,
        [categoryId]: {
          ...(current.productContext[categoryId] ?? {}),
          [fieldId]: value,
        },
      },
    }))
  }

  const focusFirstError = (nextErrors: Record<string, string>) => {
    const first = Object.keys(nextErrors)[0]
    if (!first) return
    const target = document.getElementById(first)
    target?.focus()
    target?.scrollIntoView({ block: 'center' })
  }

  const moveToStep = (index: number) => {
    setStep(index)
    setErrors({})
    setSubmitError(null)
  }

  const goNext = () => {
    const nextErrors = validateStep(effectiveStep, values)
    if (effectiveStep === 1 && uploading) {
      setErrors({ attachmentIds: 'Wait for all files to finish uploading, or remove the file that is still uploading.' })
      return
    }
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      focusFirstError(nextErrors)
      return
    }
    moveToStep(Math.min(requestProduct.steps.length - 1, effectiveStep + 1))
  }

  const goBack = () => {
    setErrors({})
    setSubmitError(null)
    setStep(Math.max(0, effectiveStep - 1))
  }

  const addFiles = (files: File[]) => {
    const available = Math.max(0, 5 - attachmentsRef.current.length)
    if (available === 0) {
      setErrors((current) => ({ ...current, attachmentIds: 'You can attach up to 5 files.' }))
      return
    }

    const selected = files.slice(0, available)
    const fileErrors: string[] = []
    if (files.length > available) fileErrors.push('Only 5 files can be attached. Extra files were not added.')

    const accepted: AttachmentItem[] = []
    for (const file of selected) {
      const message = validateAttachmentFile(file)
      if (message) {
        fileErrors.push(message)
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

    if (fileErrors.length > 0) {
      setErrors((current) => ({ ...current, attachmentIds: fileErrors.join(' ') }))
    } else {
      setErrors((current) => {
        if (!current.attachmentIds) return current
        const next = { ...current }
        delete next.attachmentIds
        return next
      })
    }

    if (accepted.length === 0) return
    setAttachments((current) => [...current, ...accepted])
    for (const item of accepted) void uploadItem(item)
  }

  const uploadItem = async (item: AttachmentItem) => {
    try {
      const uploaded = await uploadAttachment(item.file, draftToken.current, (progress) => {
        setAttachments((current) =>
          current.map((attachment) =>
            attachment.localId === item.localId ? { ...attachment, progress } : attachment,
          ),
        )
      })
      setAttachments((current) => {
        const exists = current.some((attachment) => attachment.localId === item.localId)
        if (!exists) {
          void deleteAttachment(uploaded.id, draftToken.current).catch(() => {})
          return current
        }
        return current.map((attachment) =>
          attachment.localId === item.localId
            ? {
                ...attachment,
                attachmentId: uploaded.id,
                aiReviewable: uploaded.aiReviewable,
                fileName: uploaded.fileName,
                mimeType: uploaded.mimeType,
                sizeBytes: uploaded.sizeBytes,
                progress: 100,
                status: 'ready',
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
                status: 'error',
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

  const removeFile = (localId: string) => {
    const item = attachmentsRef.current.find((attachment) => attachment.localId === localId)
    if (item?.previewUrl) URL.revokeObjectURL(item.previewUrl)
    setAttachments((current) => current.filter((attachment) => attachment.localId !== localId))
    if (item?.attachmentId) {
      void deleteAttachment(item.attachmentId, draftToken.current).catch(() => {})
    }
    setErrors((current) => {
      if (!current.attachmentIds) return current
      const next = { ...current }
      delete next.attachmentIds
      return next
    })
  }

  const retryFile = (localId: string) => {
    const item = attachmentsRef.current.find((attachment) => attachment.localId === localId)
    if (!item) return
    setAttachments((current) =>
      current.map((attachment) =>
        attachment.localId === localId
          ? { ...attachment, status: 'uploading', progress: 0, error: undefined }
          : attachment,
      ),
    )
    void uploadItem({ ...item, status: 'uploading', progress: 0 })
  }

  const applySuggestions = (suggestions: AiSuggestions) => {
    setValues((current) => {
      const categories = Array.from(
        new Set([...current.productCategories, ...suggestions.categories]),
      )
      const extraSpecs = [
        suggestions.specifications,
        suggestions.intendedUse ? `Intended use: ${suggestions.intendedUse}` : '',
        suggestions.keyRequirements.length > 0
          ? `Key requirements: ${suggestions.keyRequirements.join('; ')}`
          : '',
      ]
        .filter(Boolean)
        .join('\n')
      return {
        ...current,
        productCategories: categories,
        productName: current.productName || suggestions.productName || '',
        brandPreference: current.brandPreference || suggestions.brandPreference || '',
        specifications: current.specifications
          ? extraSpecs
            ? `${current.specifications}\n${extraSpecs}`
            : current.specifications
          : extraSpecs || current.specifications,
      }
    })
    setAppliedNotice('Document suggestions were added to the product details. Review and edit them before submitting.')
  }

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSubmitError(null)
    if (uploading) {
      setErrors({ attachmentIds: 'Wait for all files to finish uploading before submitting.' })
      moveToStep(1)
      return
    }

    const nextErrors = validateAllSteps(values)
    if (!privacyConsent) {
      nextErrors.privacyConsent = 'Please agree to the privacy notice before submitting.'
    }
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      const first = Object.keys(nextErrors)[0]
      setStep(fieldStep[first] ?? 0)
      window.setTimeout(() => focusFirstError(nextErrors), 50)
      return
    }

    const budgetValue = values.estimatedBudget.trim()
      ? Number(values.estimatedBudget.replace(/,/g, ''))
      : null

    setSubmitting(true)
    try {
      const result = await submitProductRequest({
        productCategories: values.productCategories,
        productName: values.productName.trim(),
        productDescription: values.productDescription.trim(),
        brandPreference: values.brandPreference.trim(),
        preferredBrand: values.preferredBrand.trim(),
        specifications: values.specifications.trim(),
        productContext: cleanContext(values.productContext, values.productCategories),
        quantity: Number(values.quantity),
        productCondition: values.productCondition,
        estimatedBudget: budgetValue,
        currency: values.currency,
        deliveryTimeline: values.deliveryTimeline,
        additionalRequirements: values.additionalRequirements.trim(),
        clientName: values.clientName.trim(),
        organization: values.organization.trim(),
        phone: values.phone.trim(),
        whatsapp: values.whatsapp.trim(),
        email: values.email.trim(),
        location: values.location.trim(),
        contactPreference: values.contactPreference,
        attachmentIds: readyAttachments.map((attachment) => attachment.attachmentId as string),
        draftToken: draftToken.current,
        submissionKey: submissionKey.current,
        formStartedAt: formStartedAt.current,
        privacyConsent,
        website: honeypot,
      })
      setConfirmation(result.request)
      setDuplicateNotice(result.duplicate)
      setErrors({})
      setPrivacyConsent(false)
    } catch (error) {
      if (error instanceof ApiError) {
        if (Object.keys(error.fields).length > 0) {
          setErrors(error.fields)
          const first = Object.keys(error.fields)[0]
          const targetStep = fieldStep[first] ?? 0
          setStep(targetStep)
          window.setTimeout(() => focusFirstError(error.fields), 50)
        }
        setSubmitError(error.message)
      } else {
        setSubmitError('The request could not be submitted. Your details are still here. Please try again.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  const resetForm = () => {
    for (const attachment of attachmentsRef.current) {
      if (attachment.previewUrl) URL.revokeObjectURL(attachment.previewUrl)
    }
    setAttachments([])
    setValues(initialRequestFormValues)
    setErrors({})
    setPrivacyConsent(false)
    setSubmitError(null)
    setDuplicateNotice(false)
    setAppliedNotice(null)
    setConfirmation(null)
    setStep(0)
    submissionKey.current = createToken()
    draftToken.current = createToken()
    formStartedAt.current = new Date().toISOString()
  }

  if (confirmation) {
    return (
      <PageShell
        eyebrow={requestProduct.hero.eyebrow}
        title={requestProduct.confirmation.heading}
        intro={requestProduct.confirmation.body}
        metaTitle="Request received | TechStuff"
        metaDescription="Your product request has been received by the TechStuff team."
        breadcrumbs={[{ label: 'Request a Product' }]}
        noindex
      >
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <div className="panel p-6 md:p-8" role="status" aria-live="polite">
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--muted)]">
                {requestProduct.confirmation.referenceLabel}
              </p>
              <p className="mt-2 break-all font-mono text-xl tracking-[0.08em] text-[var(--cryo)] md:text-2xl">
                {confirmation.referenceNumber}
              </p>
              {duplicateNotice && (
                <p className="mt-4 border border-[rgba(255,196,120,0.35)] bg-[rgba(255,196,120,0.06)] px-4 py-3 text-xs leading-relaxed text-[#ffc478]">
                  This submission had already been received. The reference above is the original
                  request, so you do not need to submit it again.
                </p>
              )}
              <h2 className="mt-6 font-display text-xl font-bold text-[var(--frost)]">What happens next</h2>
              <ol className="mt-4 space-y-3">
                {requestProduct.confirmation.nextSteps.map((item, index) => (
                  <li key={item} className="flex gap-3 text-sm leading-relaxed text-[var(--muted)]">
                    <span className="font-mono text-[10px] text-[var(--cryo)]">{String(index + 1).padStart(2, '0')}</span>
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
                  [ SUBMIT ANOTHER REQUEST ]
                </button>
                <Link to="/products" className="btn-secondary">[ BACK TO PRODUCTS ]</Link>
              </div>
            </div>
          </div>
          <aside className="h-fit space-y-5 lg:col-span-4">
            <div className="panel p-6">
              <p className="font-mono text-[10px] tracking-[0.16em] text-[var(--frost)]">NEED TO ADD SOMETHING?</p>
              <div className="mt-4 flex flex-col gap-3 text-sm text-[var(--muted)]">
                <a
                  href={`https://wa.me/${company.phone.whatsapp}?text=${encodeURIComponent(`Hello TechStuff, I am following up on product request ${confirmation.referenceNumber}.`)}`}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="transition-colors hover:text-[var(--frost)]"
                >
                  WhatsApp {company.phone.display}
                </a>
                {company.email && (
                  <a href={`mailto:${company.emailHref}?subject=${encodeURIComponent(`Product request ${confirmation.referenceNumber}`)}`} className="transition-colors hover:text-[var(--frost)]">
                    {company.email}
                  </a>
                )}
              </div>
            </div>
          </aside>
        </div>
      </PageShell>
    )
  }

  return (
    <PageShell
      eyebrow={requestProduct.hero.eyebrow}
      title={requestProduct.hero.title}
      intro={requestProduct.hero.intro}
      metaTitle={requestProduct.meta.title}
      metaDescription={requestProduct.meta.description}
      breadcrumbs={[{ label: 'Products', to: '/products' }, { label: 'Request a Product' }]}
    >
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <div className="panel mt-5 p-5 md:p-8" id="request-form">
            <RequestProgress percent={progressPercent} />
            <div className="mt-5 flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2
                  ref={headingRef}
                  tabIndex={-1}
                  className="mt-2 font-display text-2xl font-bold tracking-[-0.025em] text-[var(--frost)] outline-none md:text-3xl"
                >
                  {effectiveStep === 0 && requestProduct.introduction.heading}
                  {effectiveStep === 1 && 'Add a reference, if you have one.'}
                  {effectiveStep === 2 && 'Budget and delivery preferences.'}
                  {effectiveStep === 3 && 'How should we contact you?'}
                  {effectiveStep === 4 && requestProduct.review.heading}
                </h2>
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--muted)]">
                  {effectiveStep === 0 && requestProduct.introduction.body}
                  {effectiveStep === 1 &&
                    'Files are optional. A photo, screenshot, quotation or specification sheet can help us identify the exact product.'}
                  {effectiveStep === 2 &&
                    'These details are optional. They help us suggest suitable options and respond with useful pricing.'}
                  {effectiveStep === 3 &&
                    'We use these details only to review your request and respond. Your information is not published.'}
                  {effectiveStep === 4 && requestProduct.review.intro}
                </p>
              </div>
            </div>

            <form onSubmit={submit} noValidate className="mt-7">
              <FormErrorSummary errors={errors} />

              {submitError && (
                <div
                  role="alert"
                  className="mt-4 border border-[var(--danger-border)] bg-[rgba(255,180,180,0.08)] px-4 py-3 text-sm leading-relaxed text-[var(--danger)]"
                >
                  {submitError}{' '}
                  {company.email ? (
                    <a href={`mailto:${company.emailHref}`} className="underline underline-offset-2">
                      You can also email TechStuff directly.
                    </a>
                  ) : (
                    <a
                      href={`https://wa.me/${company.phone.whatsapp}`}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="underline underline-offset-2"
                    >
                      You can also contact TechStuff on WhatsApp.
                    </a>
                  )}
                </div>
              )}

              {appliedNotice && (
                <p
                  role="status"
                  className="mt-4 border border-[rgba(124,232,255,0.35)] bg-[rgba(124,232,255,0.06)] px-4 py-3 text-sm leading-relaxed text-[var(--frost)]"
                >
                  {appliedNotice}
                </p>
              )}

              <div className="mt-6">
                {effectiveStep === 0 && (
                  <div className="space-y-6">
                    <CategoryPicker
                      selected={values.productCategories}
                      onChange={(next) => update('productCategories', next)}
                      error={errors.productCategories}
                    />

                    <div className="grid gap-5 sm:grid-cols-2">
                      <FormField id="productName" label="Product name" hint="Optional — leave blank if you are not sure.">
                        <input
                          id="productName"
                          value={values.productName}
                          onChange={(event) => update('productName', event.target.value)}
                          className={fieldClass(false)}
                          placeholder="e.g. Dell Latitude laptop"
                        />
                      </FormField>
                      <FormField
                        id="brandPreference"
                        label="Brand or model you know"
                        hint="Optional"
                      >
                        <input
                          id="brandPreference"
                          value={values.brandPreference}
                          onChange={(event) => update('brandPreference', event.target.value)}
                          className={fieldClass(false)}
                          placeholder="e.g. Dell, HP, Apple, Samsung"
                        />
                      </FormField>
                    </div>

                    <FormField
                      id="productDescription"
                      label="What do you need?"
                      required
                      error={errors.productDescription}
                    >
                      <textarea
                        id="productDescription"
                        rows={7}
                        required
                        aria-required="true"
                        value={values.productDescription}
                        onChange={(event) => update('productDescription', event.target.value)}
                        className={fieldClass(Boolean(errors.productDescription))}
                        aria-invalid={Boolean(errors.productDescription)}
                        aria-describedby={errors.productDescription ? 'productDescription-error' : 'productDescription-hint'}
                        placeholder="Describe what you need in your own words. You can mention the product, its intended use, features, specifications, or anything else that will help us understand your request."
                      />
                    </FormField>
                    <p id="productDescription-hint" className="-mt-3 text-xs leading-relaxed text-[var(--muted)]">
                      Do not worry about technical specifications. Our team can help fill the gaps.
                    </p>

                    <FormField
                      id="specifications"
                      label="Model or specifications"
                      hint="Optional — add anything you already know."
                    >
                      <textarea
                        id="specifications"
                        rows={3}
                        value={values.specifications}
                        onChange={(event) => update('specifications', event.target.value)}
                        className={fieldClass(false)}
                        placeholder="e.g. 16GB RAM, 512GB SSD, good battery, must support Windows 11"
                      />
                    </FormField>

                    <div className="grid gap-5 sm:grid-cols-2">
                      <FormField id="quantity" label="Quantity required" required error={errors.quantity}>
                        <input
                          id="quantity"
                          type="number"
                          min={1}
                          max={100000}
                          inputMode="numeric"
                          required
                          aria-required="true"
                          value={values.quantity}
                          onChange={(event) => update('quantity', event.target.value)}
                          className={fieldClass(Boolean(errors.quantity))}
                          aria-invalid={Boolean(errors.quantity)}
                          aria-describedby={errors.quantity ? 'quantity-error' : undefined}
                        />
                      </FormField>
                      <FormField id="productCondition" label="Preferred condition" required error={errors.productCondition}>
                        <select
                          id="productCondition"
                          required
                          aria-required="true"
                          value={values.productCondition}
                          onChange={(event) => update('productCondition', event.target.value)}
                          className={fieldClass(Boolean(errors.productCondition))}
                          aria-invalid={Boolean(errors.productCondition)}
                          aria-describedby={errors.productCondition ? 'productCondition-error' : undefined}
                        >
                          {requestConditions.map((condition) => (
                            <option key={condition.id} value={condition.id}>{condition.label}</option>
                          ))}
                        </select>
                      </FormField>
                    </div>

                    <ContextualFields
                      selectedCategories={values.productCategories}
                      values={values.productContext}
                      onChange={updateContext}
                    />
                  </div>
                )}

                {effectiveStep === 1 && (
                  <div>
                    <FileUploader
                      attachments={attachments}
                      draftToken={draftToken.current}
                      onAdd={addFiles}
                      onRemove={removeFile}
                      onRetry={retryFile}
                      onApplySuggestions={applySuggestions}
                    />
                    {errors.attachmentIds && (
                      <p className="field-error mt-3 text-xs" role="alert">{errors.attachmentIds}</p>
                    )}
                    <div className="mt-5 border-l border-[rgba(124,232,255,0.3)] pl-4 text-xs leading-relaxed text-[var(--muted)]">
                      <p>
                        You can submit without any files. If you do upload, keep each file under 10&nbsp;MB.
                      </p>
                      <p className="mt-2">
                        Document review is optional. When available, it suggests product details from an
                        image or PDF for you to confirm — it never changes your original description.
                      </p>
                    </div>
                  </div>
                )}

                {effectiveStep === 2 && (
                  <div className="space-y-6">
                    <div>
                      <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-[var(--muted)]">
                        Estimated budget <span className="normal-case tracking-normal">(optional)</span>
                      </p>
                      <div className="mt-2 grid gap-2 sm:grid-cols-[1fr_130px]">
                        <input
                          id="estimatedBudget"
                          inputMode="decimal"
                          value={values.estimatedBudget}
                          onChange={(event) => update('estimatedBudget', event.target.value)}
                          className={fieldClass(Boolean(errors.estimatedBudget))}
                          aria-invalid={Boolean(errors.estimatedBudget)}
                          aria-describedby={errors.estimatedBudget ? 'estimatedBudget-error' : 'estimatedBudget-hint'}
                          placeholder="e.g. 5000"
                        />
                        <select
                          id="currency"
                          aria-label="Budget currency"
                          value={values.currency}
                          onChange={(event) => update('currency', event.target.value)}
                          className={fieldClass(false)}
                        >
                          {requestCurrencies.map((currency) => (
                            <option key={currency.id} value={currency.id}>
                              {currency.label} — {currency.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      {errors.estimatedBudget ? (
                        <p id="estimatedBudget-error" className="field-error mt-1.5 text-xs">{errors.estimatedBudget}</p>
                      ) : (
                        <p id="estimatedBudget-hint" className="mt-1.5 text-xs text-[var(--muted)]">
                          A rough figure is enough. Leave blank if you would like us to advise first.
                        </p>
                      )}
                    </div>

                    <div className="grid gap-5 sm:grid-cols-2">
                      <FormField id="deliveryTimeline" label="Preferred delivery timeline">
                        <select
                          id="deliveryTimeline"
                          value={values.deliveryTimeline}
                          onChange={(event) => update('deliveryTimeline', event.target.value)}
                          className={fieldClass(false)}
                        >
                          <option value="">No preference</option>
                          {requestTimelines.map((timeline) => (
                            <option key={timeline.id} value={timeline.id}>{timeline.label}</option>
                          ))}
                        </select>
                      </FormField>
                      <FormField
                        id="preferredBrand"
                        label="Preferred brand"
                        hint="Optional — if you would like us to prioritise a brand."
                      >
                        <input
                          id="preferredBrand"
                          value={values.preferredBrand}
                          onChange={(event) => update('preferredBrand', event.target.value)}
                          className={fieldClass(false)}
                          placeholder="e.g. Lenovo"
                        />
                      </FormField>
                    </div>

                    <FormField id="additionalRequirements" label="Additional requirements">
                      <textarea
                        id="additionalRequirements"
                        rows={4}
                        value={values.additionalRequirements}
                        onChange={(event) => update('additionalRequirements', event.target.value)}
                        className={fieldClass(false)}
                        placeholder="Warranty, delivery instructions, accessories, software, or anything else we should know."
                      />
                    </FormField>
                  </div>
                )}

                {effectiveStep === 3 && (
                  <div className="space-y-6">
                    <div className="grid gap-5 sm:grid-cols-2">
                      <FormField id="clientName" label="Full name" required error={errors.clientName}>
                        <input
                          id="clientName"
                          autoComplete="name"
                          required
                          aria-required="true"
                          value={values.clientName}
                          onChange={(event) => update('clientName', event.target.value)}
                          className={fieldClass(Boolean(errors.clientName))}
                          aria-invalid={Boolean(errors.clientName)}
                          aria-describedby={errors.clientName ? 'clientName-error' : undefined}
                        />
                      </FormField>
                      <FormField id="organization" label="Organization / Company" hint="Optional">
                        <input
                          id="organization"
                          autoComplete="organization"
                          value={values.organization}
                          onChange={(event) => update('organization', event.target.value)}
                          className={fieldClass(false)}
                        />
                      </FormField>
                      <FormField id="email" label="Email address" required error={errors.email}>
                        <input
                          id="email"
                          type="email"
                          autoComplete="email"
                          required
                          aria-required="true"
                          value={values.email}
                          onChange={(event) => update('email', event.target.value)}
                          className={fieldClass(Boolean(errors.email))}
                          aria-invalid={Boolean(errors.email)}
                          aria-describedby={errors.email ? 'email-error' : undefined}
                          placeholder="you@example.com"
                        />
                      </FormField>
                      <FormField
                        id="phone"
                        label="Phone number"
                        required
                        error={errors.phone}
                        hint="Sierra Leone: 076 123456 or +232 76 123456."
                      >
                        <input
                          id="phone"
                          type="tel"
                          autoComplete="tel"
                          required
                          aria-required="true"
                          value={values.phone}
                          onChange={(event) => update('phone', event.target.value)}
                          className={fieldClass(Boolean(errors.phone))}
                          aria-invalid={Boolean(errors.phone)}
                          aria-describedby={errors.phone ? 'phone-error' : 'phone-hint'}
                          placeholder="+232 ..."
                        />
                      </FormField>
                      <FormField id="whatsapp" label="WhatsApp number" hint="Optional if it is different from your phone.">
                        <input
                          id="whatsapp"
                          type="tel"
                          autoComplete="tel"
                          value={values.whatsapp}
                          onChange={(event) => update('whatsapp', event.target.value)}
                          className={fieldClass(Boolean(errors.whatsapp))}
                          aria-invalid={Boolean(errors.whatsapp)}
                          aria-describedby={errors.whatsapp ? 'whatsapp-error' : undefined}
                          placeholder="+232 ..."
                        />
                      </FormField>
                      <FormField
                        id="contactPreference"
                        label="Preferred contact method"
                        required
                        error={errors.contactPreference}
                      >
                        <select
                          id="contactPreference"
                          required
                          aria-required="true"
                          value={values.contactPreference}
                          onChange={(event) => update('contactPreference', event.target.value)}
                          className={fieldClass(Boolean(errors.contactPreference))}
                          aria-invalid={Boolean(errors.contactPreference)}
                          aria-describedby={errors.contactPreference ? 'contactPreference-error' : undefined}
                        >
                          {requestContactPreferences.map((method) => (
                            <option key={method.id} value={method.id}>{method.label}</option>
                          ))}
                        </select>
                      </FormField>
                    </div>
                    <FormField
                      id="location"
                      label="Location / Delivery address"
                      required
                      error={errors.location}
                      hint="Include the area or town so we can advise on delivery."
                    >
                      <textarea
                        id="location"
                        rows={3}
                        autoComplete="street-address"
                        required
                        aria-required="true"
                        value={values.location}
                        onChange={(event) => update('location', event.target.value)}
                        className={fieldClass(Boolean(errors.location))}
                        aria-invalid={Boolean(errors.location)}
                        aria-describedby={errors.location ? 'location-error' : 'location-hint'}
                        placeholder="e.g. 12 Wilkinson Road, Freetown"
                      />
                    </FormField>
                  </div>
                )}

                {effectiveStep === 4 && (
                  <div className="space-y-5">
                    <ReviewSummary values={values} attachments={attachments} onEdit={moveToStep} />
                    <div className="border border-[var(--ice-line)] bg-[rgba(8,10,12,0.32)] p-4">
                      <label className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed text-[var(--muted)]">
                        <input
                          type="checkbox"
                          id="privacyConsent"
                          checked={privacyConsent}
                          onChange={(event) => {
                            setPrivacyConsent(event.target.checked)
                            setErrors((current) => {
                              if (!current.privacyConsent) return current
                              const next = { ...current }
                              delete next.privacyConsent
                              return next
                            })
                          }}
                          aria-invalid={Boolean(errors.privacyConsent)}
                          aria-describedby={errors.privacyConsent ? 'privacyConsent-error' : undefined}
                          className="mt-0.5 h-5 w-5 shrink-0 accent-[var(--cryo)]"
                        />
                        <span>
                          I agree to TechStuff storing and using these details and uploaded files to
                          review this request and contact me. I have read the{' '}
                          <Link to="/privacy" className="text-[var(--cryo)] underline underline-offset-2">
                            privacy notice
                          </Link>
                          .
                        </span>
                      </label>
                      {errors.privacyConsent && (
                        <p id="privacyConsent-error" className="field-error mt-2 text-xs" role="alert">
                          {errors.privacyConsent}
                        </p>
                      )}
                    </div>
                    <div aria-hidden="true" className="hidden">
                      <label htmlFor="website">Website</label>
                      <input
                        id="website"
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
                  {effectiveStep < requestProduct.steps.length - 1 ? (
                    <button
                      type="button"
                      onClick={goNext}
                      disabled={uploading && effectiveStep === 1}
                      className="btn-primary"
                    >
                      {uploading && effectiveStep === 1 ? '[ WAITING FOR UPLOAD… ]' : '[ CONTINUE ]'}
                    </button>
                  ) : (
                    <button type="submit" disabled={submitting || uploading} aria-busy={submitting} className="btn-primary">
                      {submitting ? '[ SUBMITTING… ]' : '[ SUBMIT PRODUCT REQUEST ]'}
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
              {requestProduct.aside.heading.toUpperCase()}
            </p>
            <ul className="mt-4">
              {requestProduct.aside.points.map((point) => (
                <li key={point} className="border-t border-[var(--ice-line)] py-3 text-sm leading-relaxed text-[var(--muted)]">
                  {point}
                </li>
              ))}
            </ul>
          </div>

          <div className="panel p-6">
            <p className="font-mono text-[10px] tracking-[0.16em] text-[var(--frost)]">NEED HELP?</p>
            <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">
              If you are unsure what to enter, contact us directly and we will help you describe the request.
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
              {company.email && (
                <a href={`mailto:${company.emailHref}`} className="transition-colors hover:text-[var(--frost)]">
                  {company.email}
                </a>
              )}
            </div>
          </div>

          <p className="border-l border-[rgba(124,232,255,0.3)] pl-4 text-xs leading-relaxed text-[var(--muted)]">
            {requestProduct.aside.privacy}
          </p>
        </aside>
      </div>
    </PageShell>
  )
}
