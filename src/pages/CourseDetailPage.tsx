import { useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { academy, courseStatusLabels, getCourse } from '../content/academy'
import { PageShell } from '../components/layout/PageShell'
import { StatusBadge } from '../components/ui/StatusBadge'
import { PendingValue } from '../components/ui/PendingValue'
import { formatDate } from '../lib/format'
import { company } from '../content/company'
import { useStructuredData } from '../lib/seo'

export default function CourseDetailPage() {
  const { slug } = useParams()
  const course = getCourse(slug)
  useStructuredData(`course-${slug ?? 'not-found'}`, course ? {
    '@context': 'https://schema.org',
    '@type': 'Course',
    name: course.name,
    description: course.description,
    provider: { '@type': 'Organization', name: company.name, sameAs: company.website },
    url: `${company.website}/academy/${course.slug}`,
    inLanguage: 'en',
  } : { '@context': 'https://schema.org', '@type': 'WebPage', name: 'Programme not found' })

  useEffect(() => {
    if (slug === 'os-masterclass') window.location.replace('/os-masterclass/')
  }, [slug])

  if (slug === 'os-masterclass') {
    return (
      <PageShell
        eyebrow="Academy"
        title="Opening registration portal..."
        intro="Redirecting to the OS MasterClass registration portal."
        breadcrumbs={[{ label: 'Academy', to: '/academy' }, { label: 'Registration' }]}
      >
        <p className="text-sm text-[var(--muted)]">
          If you are not redirected,{' '}
          <a className="text-[var(--cryo)] underline" href="/os-masterclass/">open the registration portal</a>.
        </p>
      </PageShell>
    )
  }

  if (!course) {
    return (
      <PageShell
        eyebrow="Academy"
        title="Programme not found"
        intro="This programme page does not exist or has moved."
        breadcrumbs={[{ label: 'Academy', to: '/academy' }, { label: 'Not found' }]}
        noindex
      >
        <Link to="/academy" className="btn-secondary">[ BACK TO ACADEMY ]</Link>
      </PageShell>
    )
  }

  const open = course.registrationOpen && course.status === 'open'
  const isFlagship = course.slug === 'os-installation-masterclass'
  const otherCourses = academy.courses.filter((c) => c.slug !== course.slug).slice(0, 3)

  const facts = [
    { label: 'Duration', value: course.duration },
    { label: 'Course fee', value: course.fee },
    { label: 'Registration deadline', value: formatDate(course.registrationDeadline) },
    { label: 'Start date', value: formatDate(course.startDate) },
    { label: 'Maximum participants', value: course.maxParticipants ? String(course.maxParticipants) : null },
    { label: 'Session times', value: course.sessionTimes },
  ]

  return (
    <PageShell
      eyebrow={isFlagship ? 'TechStuff Academy / Main programme' : 'TechStuff Academy'}
      title={course.name}
      intro={course.description}
      metaDescription={`${course.name} — practical technology training from TechStuff Academy in Sierra Leone.`}
      breadcrumbs={[{ label: 'Academy', to: '/academy' }, { label: course.name }]}
      actions={
        <>
          {open && course.registrationUrl ? (
            <a href={course.registrationUrl} className="btn-primary">
              [ REGISTER NOW ]
            </a>
          ) : (
            <Link to="/contact" className="btn-primary">[ ENQUIRE ABOUT THIS PROGRAMME ]</Link>
          )}
          <Link to="/academy" className="btn-secondary">[ ALL PROGRAMMES ]</Link>
        </>
      }
    >
      <div className="grid gap-10 lg:grid-cols-12">
        <div className="space-y-12 lg:col-span-7">
          <section>
            <div className="flex flex-wrap items-center gap-3">
              {isFlagship && <StatusBadge tone="positive">Main programme</StatusBadge>}
              <StatusBadge tone={open ? 'positive' : 'pending'}>
                {open ? 'Registration open' : courseStatusLabels[course.status]}
              </StatusBadge>
            </div>
            <p className="mt-5 font-mono text-[10px] tracking-[0.16em] text-[var(--cryo)]">PROGRAMME DETAILS</p>
            <dl className="mt-4 grid gap-px border border-[var(--ice-line)] bg-[var(--ice-line)] sm:grid-cols-2">
              {facts.map((fact) => (
                <div key={fact.label} className="bg-[rgba(8,10,12,0.76)] p-4">
                  <dt className="font-mono text-[9px] uppercase tracking-[0.14em] text-[var(--muted)]">{fact.label}</dt>
                  <dd className="mt-1.5 text-sm leading-relaxed text-[var(--frost)]">
                    <PendingValue value={fact.value}>To be confirmed</PendingValue>
                  </dd>
                </div>
              ))}
            </dl>
          </section>

          <section>
            <p className="font-mono text-[10px] tracking-[0.16em] text-[var(--cryo)]">WHAT YOU WILL LEARN</p>
            <ul className="mt-4 grid gap-2 sm:grid-cols-2">
              {course.topics.map((topic) => (
                <li key={topic} className="border border-[var(--ice-line)] px-3 py-2.5 text-sm text-[var(--muted)]">
                  {topic}
                </li>
              ))}
            </ul>
          </section>



          {course.notes.length > 0 && (
            <section>
              <p className="font-mono text-[10px] tracking-[0.16em] text-[var(--cryo)]">IMPORTANT NOTES</p>
              <ul className="mt-4 space-y-3">
                {course.notes.map((note) => (
                  <li key={note} className="border-l border-[rgba(124,232,255,0.3)] pl-4 text-sm leading-relaxed text-[var(--muted)]">
                    {note}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        <aside className="h-fit space-y-5 lg:col-span-5">
          <div className="panel p-6 md:p-7">
            <p className="font-mono text-[10px] tracking-[0.16em] text-[var(--frost)]">REGISTRATION & PAYMENT</p>
            <dl className="mt-4">
              <div className="border-t border-[var(--ice-line)] py-3">
                <dt className="font-mono text-[9px] uppercase tracking-[0.14em] text-[var(--muted)]">Status</dt>
                <dd className="mt-1 text-sm text-[var(--frost)]">{open ? 'Registration open' : courseStatusLabels[course.status]}</dd>
              </div>
              <div className="border-t border-[var(--ice-line)] py-3">
                <dt className="font-mono text-[9px] uppercase tracking-[0.14em] text-[var(--muted)]">Fee</dt>
                <dd className="mt-1 text-sm text-[var(--frost)]"><PendingValue value={course.fee}>To be confirmed</PendingValue></dd>
              </div>
              <div className="border-t border-[var(--ice-line)] py-3">
                <dt className="font-mono text-[9px] uppercase tracking-[0.14em] text-[var(--muted)]">Payment method</dt>
                <dd className="mt-1 text-sm text-[var(--frost)]"><PendingValue value={course.payment.method}>To be confirmed</PendingValue></dd>
              </div>
              <div className="border-t border-[var(--ice-line)] py-3">
                <dt className="font-mono text-[9px] uppercase tracking-[0.14em] text-[var(--muted)]">Payment number</dt>
                <dd className="mt-1 text-sm text-[var(--frost)]"><PendingValue value={course.payment.number}>To be confirmed</PendingValue></dd>
              </div>
              <div className="border-t border-[var(--ice-line)] py-3">
                <dt className="font-mono text-[9px] uppercase tracking-[0.14em] text-[var(--muted)]">Account holder</dt>
                <dd className="mt-1 text-sm text-[var(--frost)]"><PendingValue value={course.payment.accountHolder}>To be confirmed</PendingValue></dd>
              </div>
              <div className="border-t border-[var(--ice-line)] py-3">
                <dt className="font-mono text-[9px] uppercase tracking-[0.14em] text-[var(--muted)]">Support</dt>
                <dd className="mt-1 text-sm text-[var(--frost)]">
                  {course.supportPhone ? (
                    <a href={`tel:${course.supportPhone}`} className="text-[var(--cryo)] hover:text-[var(--frost)]">{course.supportPhone}</a>
                  ) : (
                    <span className="text-[var(--muted)]">To be confirmed</span>
                  )}
                </dd>
              </div>
            </dl>

            {open && course.registrationUrl ? (
              <div className="mt-6 space-y-3">
                <a href={course.registrationUrl} className="btn-primary w-full">
                  [ REGISTER NOW ]
                </a>
                <p className="text-xs leading-relaxed text-[var(--muted)]">
                  Registration is handled through the official TechStuff OS MasterClass registration portal on this site.
                </p>
              </div>
            ) : (
              <Link to="/contact" className="btn-primary mt-6 w-full">[ ENQUIRE ABOUT THIS PROGRAMME ]</Link>
            )}
          </div>

          <p className="border-l border-[rgba(124,232,255,0.3)] pl-4 text-xs leading-relaxed text-[var(--muted)]">
            {academy.supportNote}
          </p>
        </aside>
      </div>

      <section className="mt-20 border-t border-[var(--ice-line)] pt-10">
        <p className="font-mono text-[10px] tracking-[0.16em] text-[var(--cryo)]">OTHER PROGRAMMES</p>
        <div className="mt-5 grid gap-4 md:grid-cols-3">
          {otherCourses.map((item) => (
            <Link key={item.slug} to={`/academy/${item.slug}`} className="panel block p-5 transition-colors hover:border-[rgba(124,232,255,0.3)]">
              <p className="font-mono text-[9px] tracking-[0.16em] text-[var(--muted)]">{item.status === 'open' ? 'REGISTRATION OPEN' : 'PROGRAMME'}</p>
              <p className="mt-2 font-display text-lg font-bold text-[var(--frost)]">{item.name}</p>
              <p className="mt-2 text-xs leading-relaxed text-[var(--muted)]">{item.description}</p>
            </Link>
          ))}
        </div>
      </section>
    </PageShell>
  )
}
