import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { StatusBadge, type StatusTone } from '../components/ui/StatusBadge'
import { useAdminAuth } from '../components/admin/AdminAuth'
import { fieldClass } from '../components/forms/fieldStyles'
import { contactStatuses, contactStatusLabel, currencyLabel, journeys } from '../content/journeys'
import {
  ApiError,
  formatDateTime,
  getEnquiryStats,
  listEnquiries,
  type AdminEnquiryListItem,
  type EnquiryListFilters,
  type EnquiryStats,
  type Pagination,
} from '../lib/adminApi'
import { usePageMeta } from '../lib/seo'

const statusTone = (status: string): StatusTone => {
  if (status === 'resolved') return 'positive'
  if (status === 'new' || status === 'awaiting-client') return 'warning'
  if (status === 'in-review' || status === 'in-progress') return 'pending'
  return 'neutral'
}

const journeyOptions = Object.values(journeys)

function journeyLabel(id: string): string {
  return journeyOptions.find((journey) => journey.id === id)?.label ?? id
}

function primarySummary(item: AdminEnquiryListItem): string {
  const fields = item.fields
  const candidate = fields.description ?? fields.proposal ?? fields.topicsToLearn ?? fields.questions
  if (typeof candidate === 'string' && candidate.trim()) return candidate
  return item.subject || 'Enquiry submitted through the website.'
}

const emptyFilters = {
  search: '',
  journey: '',
  status: '',
  from: '',
  to: '',
}

export default function AdminEnquiriesPage() {
  const { clearSession } = useAdminAuth()
  const [items, setItems] = useState<AdminEnquiryListItem[]>([])
  const [pagination, setPagination] = useState<Pagination | null>(null)
  const [stats, setStats] = useState<EnquiryStats | null>(null)
  const [filters, setFilters] = useState<EnquiryListFilters>({ page: 1, pageSize: 20 })
  const [draft, setDraft] = useState(emptyFilters)
  const [refreshKey, setRefreshKey] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  usePageMeta({
    title: 'Enquiries | TechStuff request desk',
    description: 'Review service, Academy and partnership enquiries submitted through the TechStuff website.',
    path: '/admin/enquiries',
    noindex: true,
  })

  useEffect(() => {
    let active = true
    setLoading(true)
    setError(null)
    Promise.all([listEnquiries(filters), getEnquiryStats()])
      .then(([list, statistics]) => {
        if (!active) return
        setItems(list.items)
        setPagination(list.pagination)
        setStats(statistics)
      })
      .catch((caught) => {
        if (!active) return
        if (caught instanceof ApiError && caught.status === 401) {
          clearSession()
          return
        }
        setError(
          caught instanceof ApiError
            ? caught.message
            : 'The enquiry list could not be loaded. Check your connection and try again.',
        )
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [filters, refreshKey, clearSession])

  const applyFilters = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setFilters({ ...draft, page: 1, pageSize: filters.pageSize ?? 20 })
  }

  const resetFilters = () => {
    setDraft(emptyFilters)
    setFilters({ page: 1, pageSize: filters.pageSize ?? 20 })
  }

  const goToPage = (page: number) => {
    setFilters((current) => ({ ...current, page }))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const quickFilter = (status: string) => {
    setDraft((current) => ({ ...current, status }))
    setFilters((current) => ({ ...current, status, page: 1 }))
  }

  const hasFilters = Boolean(
    filters.search || filters.journey || filters.status || filters.from || filters.to,
  )

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 md:px-8 md:py-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--cryo)]">
            Request desk
          </p>
          <h1 className="mt-3 font-display text-3xl font-bold tracking-[-0.03em] text-[var(--frost)] md:text-5xl">
            Enquiries
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[var(--muted)]">
            Service, Academy and partnership enquiries submitted through the website. Open an
            enquiry to review its answers and files, update its status and record internal notes.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setRefreshKey((key) => key + 1)}
          className="btn-secondary !min-h-[40px] !px-3 !py-2 text-[10px]"
        >
          [ REFRESH ]
        </button>
      </div>

      <section className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4" aria-label="Enquiry statistics">
        <StatCard label="Total enquiries" value={stats?.total} loading={loading && !stats} />
        <StatCard label="Last 7 days" value={stats?.lastSevenDays} loading={loading && !stats} />
        <button type="button" onClick={() => quickFilter('new')} className="text-left">
          <StatCard label="New / unopened" value={stats?.new} loading={loading && !stats} highlight />
        </button>
        <div className="panel p-4">
          <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-[var(--muted)]">
            By journey
          </p>
          <dl className="mt-2 space-y-1">
            {journeyOptions.map((journey) => (
              <div key={journey.id} className="flex items-center justify-between gap-2">
                <dt className="font-mono text-[9px] uppercase tracking-[0.08em] text-[var(--muted)]">
                  {journey.label}
                </dt>
                <dd className="font-display text-sm font-bold text-[var(--frost)]">
                  {loading && !stats ? '—' : (stats?.byJourney[journey.id] ?? 0).toLocaleString('en-US')}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <form onSubmit={applyFilters} className="panel mt-8 p-5 md:p-6">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-2">
            <label
              htmlFor="enquirySearch"
              className="font-mono text-[9px] uppercase tracking-[0.16em] text-[var(--muted)]"
            >
              Search
            </label>
            <input
              id="enquirySearch"
              value={draft.search}
              onChange={(event) => setDraft((current) => ({ ...current, search: event.target.value }))}
              className={`mt-2 ${fieldClass(false)}`}
              placeholder="Reference, name, organisation, email or subject"
            />
          </div>
          <div>
            <label
              htmlFor="enquiryJourney"
              className="font-mono text-[9px] uppercase tracking-[0.16em] text-[var(--muted)]"
            >
              Journey
            </label>
            <select
              id="enquiryJourney"
              value={draft.journey}
              onChange={(event) => setDraft((current) => ({ ...current, journey: event.target.value }))}
              className={`mt-2 ${fieldClass(false)}`}
            >
              <option value="">All journeys</option>
              {journeyOptions.map((journey) => (
                <option key={journey.id} value={journey.id}>
                  {journey.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label
              htmlFor="enquiryStatus"
              className="font-mono text-[9px] uppercase tracking-[0.16em] text-[var(--muted)]"
            >
              Status
            </label>
            <select
              id="enquiryStatus"
              value={draft.status}
              onChange={(event) => setDraft((current) => ({ ...current, status: event.target.value }))}
              className={`mt-2 ${fieldClass(false)}`}
            >
              <option value="">All statuses</option>
              {contactStatuses.map((status) => (
                <option key={status.id} value={status.id}>
                  {status.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label
              htmlFor="enquiryFrom"
              className="font-mono text-[9px] uppercase tracking-[0.16em] text-[var(--muted)]"
            >
              From date
            </label>
            <input
              id="enquiryFrom"
              type="date"
              value={draft.from}
              onChange={(event) => setDraft((current) => ({ ...current, from: event.target.value }))}
              className={`mt-2 ${fieldClass(false)}`}
            />
          </div>
          <div>
            <label
              htmlFor="enquiryTo"
              className="font-mono text-[9px] uppercase tracking-[0.16em] text-[var(--muted)]"
            >
              To date
            </label>
            <input
              id="enquiryTo"
              type="date"
              value={draft.to}
              onChange={(event) => setDraft((current) => ({ ...current, to: event.target.value }))}
              className={`mt-2 ${fieldClass(false)}`}
            />
          </div>
          <div className="flex flex-wrap items-end gap-2 lg:col-span-2">
            <button type="submit" className="btn-primary !min-h-[42px] !px-4 !py-2 text-[10px]">
              [ APPLY FILTERS ]
            </button>
            <button
              type="button"
              onClick={resetFilters}
              className="btn-secondary !min-h-[42px] !px-4 !py-2 text-[10px]"
            >
              [ CLEAR ]
            </button>
          </div>
        </div>
      </form>

      {error && (
        <div
          role="alert"
          className="mt-6 border border-[var(--danger-border)] bg-[rgba(255,180,180,0.08)] px-4 py-3 text-sm leading-relaxed text-[var(--danger)]"
        >
          {error}
          <button
            type="button"
            onClick={() => setRefreshKey((key) => key + 1)}
            className="ml-2 underline underline-offset-2"
          >
            Try again
          </button>
        </div>
      )}

      <section className="mt-8" aria-labelledby="enquiry-results-heading">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2
            id="enquiry-results-heading"
            className="font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--muted)]"
          >
            {pagination
              ? `${pagination.total.toLocaleString('en-US')} enquir${pagination.total === 1 ? 'y' : 'ies'}`
              : 'Enquiries'}
          </h2>
          {hasFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="min-h-[32px] font-mono text-[9px] uppercase tracking-[0.12em] text-[var(--muted)] transition-colors hover:text-[var(--cryo)]"
            >
              [ CLEAR FILTERS ]
            </button>
          )}
        </div>

        {loading && items.length === 0 ? (
          <p role="status" className="panel mt-4 p-6 text-sm text-[var(--muted)]">
            Loading enquiries…
          </p>
        ) : items.length === 0 ? (
          <div className="panel mt-4 p-6 md:p-8">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--muted)]">
              No matching enquiries
            </p>
            <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">
              {hasFilters
                ? 'Try a different search term or clear the filters to see every enquiry.'
                : 'Enquiries submitted through the website will appear here.'}
            </p>
          </div>
        ) : (
          <ul className="mt-4 space-y-3">
            {items.map((item) => (
              <li key={item.id}>
                <Link
                  to={`/admin/enquiries/${item.id}`}
                  className="panel block p-5 transition-colors md:p-6"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--cryo)]">
                        {item.referenceNumber}
                      </p>
                      <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.1em] text-[var(--muted)]">
                        {journeyLabel(item.journey)} · {formatDateTime(item.createdAt)}
                      </p>
                    </div>
                    <StatusBadge tone={statusTone(item.status)}>
                      {contactStatusLabel(item.status)}
                    </StatusBadge>
                  </div>

                  <h3 className="mt-4 font-display text-xl font-bold tracking-[-0.02em] text-[var(--frost)] md:text-2xl">
                    {item.fullName}
                    {item.organization && (
                      <span className="ml-2 font-mono text-[10px] font-normal uppercase tracking-[0.1em] text-[var(--muted)]">
                        {item.organization}
                      </span>
                    )}
                  </h3>

                  {item.subject && (
                    <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.1em] text-[var(--cryo)]">
                      {item.subject}
                    </p>
                  )}

                  <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[var(--muted)]">
                    {primarySummary(item)}
                  </p>

                  <dl className="mt-4 grid gap-3 border-t border-[var(--ice-line)] pt-4 text-xs sm:grid-cols-2 lg:grid-cols-4">
                    <Row label="Budget">
                      {item.estimatedBudget === null
                        ? '—'
                        : `${currencyLabel(item.currency ?? 'NLE')} ${item.estimatedBudget.toLocaleString('en-US')}`}
                    </Row>
                    <Row label="Timeline">{item.timeline || '—'}</Row>
                    <Row label="Contact">
                      {item.email}
                      <br />
                      {item.phone}
                    </Row>
                    <Row label="Files / notes">
                      {item.attachmentCount} file{item.attachmentCount === 1 ? '' : 's'} ·{' '}
                      {item.noteCount} note{item.noteCount === 1 ? '' : 's'}
                    </Row>
                  </dl>
                </Link>
              </li>
            ))}
          </ul>
        )}

        {pagination && pagination.pages > 1 && (
          <nav
            aria-label="Enquiry pages"
            className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--ice-line)] pt-5"
          >
            <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-[var(--muted)]">
              Page {pagination.page} of {pagination.pages}
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => goToPage(pagination.page - 1)}
                disabled={pagination.page <= 1 || loading}
                className="btn-secondary !min-h-[40px] !px-3 !py-2 text-[10px]"
              >
                [ PREVIOUS ]
              </button>
              <button
                type="button"
                onClick={() => goToPage(pagination.page + 1)}
                disabled={pagination.page >= pagination.pages || loading}
                className="btn-secondary !min-h-[40px] !px-3 !py-2 text-[10px]"
              >
                [ NEXT ]
              </button>
            </div>
          </nav>
        )}
      </section>
    </div>
  )
}

function StatCard({
  label,
  value,
  loading,
  highlight = false,
}: {
  label: string
  value: number | undefined
  loading: boolean
  highlight?: boolean
}) {
  return (
    <div
      className={`panel h-full p-4 ${highlight ? 'hover:border-[rgba(124,232,255,0.45)]' : ''}`}
    >
      <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-[var(--muted)]">{label}</p>
      <p className="mt-2 font-display text-2xl font-bold tracking-[-0.02em] text-[var(--frost)]">
        {loading ? '—' : (value ?? 0).toLocaleString('en-US')}
      </p>
    </div>
  )
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="font-mono text-[8px] uppercase tracking-[0.12em] text-[var(--muted)]">{label}</dt>
      <dd className="mt-1 break-words text-xs leading-relaxed text-[var(--frost)]">{children || '—'}</dd>
    </div>
  )
}
