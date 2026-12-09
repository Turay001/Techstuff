import { useRef, useState, type DragEvent } from 'react'
import { attachmentConfig } from '../../content/productRequest'
import {
  extractAttachment,
  formatFileSize,
  type AiSuggestions,
} from '../../lib/productRequestApi'
import { AiSuggestionCard } from './AiSuggestionCard'
import { FileIcon, ImageIcon, RefreshIcon, SparkIcon, TrashIcon, UploadIcon } from './icons'

export type AttachmentItem = {
  localId: string
  file: File
  fileName: string
  mimeType: string
  sizeBytes: number
  attachmentId?: string
  aiReviewable?: boolean
  previewUrl?: string
  progress: number
  status: 'uploading' | 'ready' | 'error'
  error?: string
}

type ScanState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'ready'; suggestions: AiSuggestions }
  | { status: 'error'; message: string }
  | { status: 'applied' }

export function FileUploader({
  attachments,
  draftToken,
  disabled = false,
  onAdd,
  onRemove,
  onRetry,
  onApplySuggestions,
}: {
  attachments: AttachmentItem[]
  draftToken: string
  disabled?: boolean
  onAdd: (files: File[]) => void
  onRemove: (localId: string) => void
  onRetry: (localId: string) => void
  onApplySuggestions: (suggestions: AiSuggestions) => void
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)
  const [scanStates, setScanStates] = useState<Record<string, ScanState>>({})

  const remaining = attachmentConfig.maxFiles - attachments.length
  const full = remaining <= 0

  const handleFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return
    onAdd(Array.from(files))
  }

  const onDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    setDragging(false)
    if (disabled) return
    handleFiles(event.dataTransfer.files)
  }

  const scan = async (attachment: AttachmentItem) => {
    if (!attachment.attachmentId) return
    setScanStates((current) => ({ ...current, [attachment.localId]: { status: 'loading' } }))
    try {
      const result = await extractAttachment(attachment.attachmentId, draftToken)
      setScanStates((current) => ({
        ...current,
        [attachment.localId]: { status: 'ready', suggestions: result.suggestions },
      }))
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Document review is unavailable. Your file is still attached.'
      setScanStates((current) => ({
        ...current,
        [attachment.localId]: { status: 'error', message },
      }))
    }
  }

  return (
    <div>
      <div
        onDragEnter={(event) => {
          event.preventDefault()
          if (!disabled && !full) setDragging(true)
        }}
        onDragOver={(event) => event.preventDefault()}
        onDragLeave={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node)) setDragging(false)
        }}
        onDrop={onDrop}
        className={`border border-dashed p-5 text-center transition-colors sm:p-7 ${
          dragging
            ? 'border-[var(--cryo)] bg-[rgba(124,232,255,0.08)]'
            : 'border-[rgba(232,238,242,0.28)] bg-[rgba(8,10,12,0.32)]'
        } ${disabled ? 'opacity-60' : ''}`}
      >
        <UploadIcon className="mx-auto h-7 w-7 text-[var(--cryo)]" />
        <p className="mt-3 text-sm font-semibold text-[var(--frost)]">
          Drag and drop files here
        </p>
        <p className="mt-1 text-xs leading-relaxed text-[var(--muted)]">
          Have a picture, document, quotation, or example of what you need? Upload it here. This helps us identify the exact product you&apos;re requesting.
        </p>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={disabled || full}
          className="btn-secondary mt-4 min-h-[44px]"
        >
          [ BROWSE FILES ]
        </button>
        <input
          ref={inputRef}
          type="file"
          multiple
          accept={attachmentConfig.accept}
          className="sr-only"
          tabIndex={-1}
          onChange={(event) => {
            handleFiles(event.target.files)
            event.target.value = ''
          }}
        />
        <p className="mt-3 font-mono text-[9px] uppercase tracking-[0.12em] text-[var(--muted)]">
          {full
            ? 'Maximum of 5 files reached'
            : `Up to ${remaining} more file${remaining === 1 ? '' : 's'} · 10 MB each · PDF, images, Word, Excel, CSV, text`}
        </p>
      </div>

      {attachments.length > 0 && (
        <ul className="mt-4 space-y-2" aria-label="Uploaded files">
          {attachments.map((attachment) => {
            const scanState = scanStates[attachment.localId] ?? { status: 'idle' }
            const isImage = attachment.mimeType.startsWith('image/')
            return (
              <li key={attachment.localId} className="border border-[var(--ice-line)] bg-[rgba(8,10,12,0.4)] p-3">
                <div className="flex items-start gap-3">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden border border-[var(--ice-line)] bg-[rgba(232,238,242,0.04)] text-[var(--cryo)]">
                    {isImage && attachment.previewUrl ? (
                      <img src={attachment.previewUrl} alt={`Preview of ${attachment.fileName}`} className="h-full w-full object-cover" />
                    ) : isImage ? (
                      <ImageIcon />
                    ) : (
                      <FileIcon />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm text-[var(--frost)]">{attachment.fileName}</p>
                    <p className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.1em] text-[var(--muted)]">
                      {formatFileSize(attachment.sizeBytes)}
                      {attachment.status === 'uploading' && ` · Uploading ${attachment.progress}%`}
                      {attachment.status === 'ready' && ' · Uploaded'}
                      {attachment.status === 'error' && ' · Upload failed'}
                    </p>

                    {attachment.status === 'uploading' && (
                      <div
                        className="mt-2 h-1.5 w-full overflow-hidden bg-[rgba(232,238,242,0.1)]"
                        role="progressbar"
                        aria-label={`Upload progress for ${attachment.fileName}`}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={attachment.progress}
                      >
                        <div
                          className="h-full bg-[var(--cryo)] transition-[width] duration-200"
                          style={{ width: `${attachment.progress}%` }}
                        />
                      </div>
                    )}

                    {attachment.status === 'error' && (
                      <p className="field-error mt-1.5 text-xs" role="alert">
                        {attachment.error}
                      </p>
                    )}

                    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2">
                      {attachment.status === 'ready' &&
                        attachment.aiReviewable &&
                        scanState.status === 'idle' && (
                          <button
                            type="button"
                            onClick={() => void scan(attachment)}
                            className="inline-flex min-h-[32px] items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.12em] text-[var(--cryo)] transition-colors hover:text-[var(--frost)]"
                          >
                            <SparkIcon className="h-3.5 w-3.5" />
                            Check for product details
                          </button>
                        )}
                      {scanState.status === 'loading' && (
                        <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-[var(--muted)]" role="status">
                          Reading document…
                        </span>
                      )}
                      {scanState.status === 'applied' && (
                        <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-[var(--cryo)]" role="status">
                          Suggestions applied
                        </span>
                      )}
                      {attachment.status === 'error' && (
                        <button
                          type="button"
                          onClick={() => onRetry(attachment.localId)}
                          className="inline-flex min-h-[32px] items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.12em] text-[var(--cryo)]"
                        >
                          <RefreshIcon className="h-3.5 w-3.5" />
                          Retry upload
                        </button>
                      )}
                      {attachment.status !== 'uploading' && (
                        <button
                          type="button"
                          onClick={() => onRemove(attachment.localId)}
                          disabled={disabled}
                          className="inline-flex min-h-[32px] items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.12em] text-[var(--muted)] transition-colors hover:text-[var(--danger)]"
                        >
                          <TrashIcon className="h-3.5 w-3.5" />
                          Remove
                        </button>
                      )}
                    </div>

                    {scanState.status === 'error' && (
                      <p className="mt-2 border-l border-[rgba(255,196,120,0.4)] pl-3 text-xs leading-relaxed text-[#ffc478]" role="status">
                        {scanState.message}
                      </p>
                    )}

                    {scanState.status === 'ready' && (
                      <AiSuggestionCard
                        suggestions={scanState.suggestions}
                        onApply={() => {
                          onApplySuggestions(scanState.suggestions)
                          setScanStates((current) => ({
                            ...current,
                            [attachment.localId]: { status: 'applied' },
                          }))
                        }}
                        onDismiss={() =>
                          setScanStates((current) => ({
                            ...current,
                            [attachment.localId]: { status: 'idle' },
                          }))
                        }
                      />
                    )}
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
