import { Link } from 'react-router-dom'
import { academy, courseStatusLabels, type Course } from '../content/academy'
import { company } from '../content/company'
import { PageShell } from '../components/layout/PageShell'
import { SectionHeading } from '../components/ui/SectionHeading'
import { StatusBadge } from '../components/ui/StatusBadge'
import type { ReactElement } from 'react'
import { formatDate } from '../lib/format'

type IconProps = { className?: string }

function OsIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <rect x="3" y="4" width="18" height="12" rx="2" />
      <path d="M8 20h8M12 16v4" />
      <path d="m9 9 2 2-2 2M13 13h2" />
    </svg>
  )
}
function AiLiteracyIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M12 3v2M12 19v2M4.2 7l1.7 1M18.1 16l1.7 1M3 12h2M19 12h2M4.2 17l1.7-1M18.1 8l1.7-1" />
      <circle cx="12" cy="12" r="4" />
      <path d="M10 12h4M12 10v4" />
    </svg>
  )
}
function AutomationIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <circle cx="6" cy="6" r="2" />
      <circle cx="18" cy="6" r="2" />
      <circle cx="12" cy="18" r="2" />
      <path d="M8 7l2.5 8M16 7l-2.5 8M8 6h8" />
    </svg>
  )
}
function WebDevIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="m8 9-3 3 3 3M16 9l3 3-3 3M13 8l-2 8" />
      <rect x="2" y="4" width="20" height="16" rx="2" />
    </svg>
  )
}
function MaintenanceIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M14.7 6.3a4 4 0 0 0-5.66 5.66L3 18l3 3 6.04-6.04a4 4 0 0 0 5.66-5.66l-2.12 2.12-2.83-2.83 2.12-2.12Z" />
    </svg>
  )
}
function NetworkingIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <circle cx="12" cy="5" r="2" />
      <circle cx="6" cy="19" r="2" />
      <circle cx="18" cy="19" r="2" />
      <path d="M10.8 6.8 7.2 17.2M13.2 6.8l3.6 10.4M8 19h8" />
    </svg>
  )
}
function DigitalSkillsIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M4 7h16M7 4v3M17 4v3" />
      <rect x="3" y="6" width="18" height="14" rx="2" />
      <path d="m9 13 2 2 4-5" />
    </svg>
  )
}

const trainingAreaIcons: Record<string, (props: IconProps) => ReactElement> = {
  'Operating System Installation': OsIcon,
  'AI Literacy': AiLiteracyIcon,
  'AI & Workflow Automation': AutomationIcon,
  'Web Development': WebDevIcon,
  'Computer Maintenance': MaintenanceIcon,
  'Networking': NetworkingIcon,
  'Digital Skills': DigitalSkillsIcon,
}

function CourseFacts({ course }: { course: Course }) {
  const facts = [
    { label: 'Duration', value: course.duration },
    { label: 'Course fee', value: course.fee },
    { label: 'Registration deadline', value: formatDate(course.registrationDeadline) },
    { label: 'Start date', value: formatDate(course.startDate) },
    { label: 'Maximum participants', value: course.maxParticipants ? String(course.maxParticipants) : null },
    { label: 'Session times', value: course.sessionTimes },
  ].filter((fact) => Boolean(fact.value))

  return (
    <dl className="mt-6 grid gap-px border border-[var(--ice-line)] bg-[var(--ice-line)] sm:grid-cols-2 lg:grid-cols-4">
      {facts.map((fact) => (
        <div key={fact.label} className="bg-[rgba(8,10,12,0.76)] p-4">
          <dt className="font-mono text-[9px] uppercase tracking-[0.14em] text-[var(--muted)]">{fact.label}</dt>
          <dd className="mt-1.5 text-sm leading-relaxed text-[var(--frost)]">{fact.value}</dd>
        </div>
      ))}
    </dl>
  )
}

function CourseCard({ course }: { course: Course }) {
  const open = course.registrationOpen && course.status === 'open'
  return (
    <article className="panel flex flex-col p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-[var(--muted)]">Programme</p>
        <StatusBadge tone={open ? 'positive' : 'pending'}>{courseStatusLabels[course.status]}</StatusBadge>
      </div>
      <h3 className="mt-4 font-display text-xl font-bold leading-[1.1] tracking-[-0.02em] text-[var(--frost)]">
        {course.name}
      </h3>
      <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">{course.description}</p>
      <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-[var(--ice-line)] pt-4 text-xs">
        {course.fee && (
          <div>
            <dt className="font-mono text-[9px] uppercase tracking-[0.14em] text-[var(--muted)]">Fee</dt>
            <dd className="mt-1 text-[var(--frost)]">{course.fee}</dd>
          </div>
        )}
        {formatDate(course.startDate) && (
          <div>
            <dt className="font-mono text-[9px] uppercase tracking-[0.14em] text-[var(--muted)]">Starts</dt>
            <dd className="mt-1 text-[var(--frost)]">{formatDate(course.startDate)}</dd>
          </div>
        )}
      </dl>
      <Link to={`/academy/${course.slug}`} className="mt-auto pt-6 font-mono text-[10px] tracking-[0.14em] text-[var(--cryo)] transition-colors hover:text-[var(--frost)]">
        [ VIEW PROGRAMME ]
      </Link>
    </article>
  )
}

export default function AcademyPage() {
  const featured = academy.courses[0]
  const otherCourses = academy.courses.slice(1)
  const registrationOpen = featured.registrationOpen && featured.status === 'open'

  return (
    <PageShell
      eyebrow="TechStuff Academy"
      title="Learn skills. Build capabilities. Create opportunities together."
      metaTitle="TechStuff Academy | Practical Technology Training"
      intro={academy.intro}
      metaDescription="Practical technology training from TechStuff Academy in Sierra Leone: OS installation, AI and workflow automation, web development, maintenance and networking."
    >
      <section aria-labelledby="academy-areas-heading">
        <SectionHeading id="academy-areas-heading" eyebrow="Training areas" heading="Practical skills, built through doing." />
        <div className="academy-marquee relative mt-8 overflow-hidden" aria-label="Training areas carousel">
          <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 bg-gradient-to-r from-[var(--void)] to-transparent md:w-16" />
          <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 bg-gradient-to-l from-[var(--void)] to-transparent md:w-16" />
          <div className="academy-marquee-track gap-4 py-2">
            {[...academy.trainingAreas, ...academy.trainingAreas].map((area, index) => {
              const Icon = trainingAreaIcons[area]
              const duplicate = index >= academy.trainingAreas.length
              return (
                <div
                  key={`${area}-${index}`}
                  data-duplicate={duplicate ? 'true' : 'false'}
                  aria-hidden={duplicate ? true : undefined}
                  className="group flex min-w-[220px] items-center gap-4 border border-[rgba(232,238,242,0.16)] bg-[rgba(14,18,22,0.78)] px-5 py-4 backdrop-blur-sm transition-colors hover:border-[rgba(124,232,255,0.35)] hover:bg-[rgba(18,24,30,0.92)]"
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[rgba(124,232,255,0.28)] bg-[rgba(124,232,255,0.08)] text-[var(--cryo)] transition-transform duration-300 group-hover:scale-110 group-hover:bg-[rgba(124,232,255,0.14)]">
                    {Icon ? <Icon className="h-5 w-5" /> : null}
                  </span>
                  <span className="font-mono text-[11px] leading-relaxed tracking-[0.08em] text-[var(--frost)]">
                    {area}
                  </span>
                </div>
              )
            })}
          </div>
        </div>
        <p className="mt-3 font-mono text-[10px] tracking-[0.12em] text-[var(--muted)]">Hover to pause.</p>
      </section>

      <section className="mt-16" aria-labelledby="featured-course-heading">
        <SectionHeading id="featured-course-heading" eyebrow="Flagship programme" heading="The OS Installation MasterClass." intro="TechStuff Academy's primary hands-on training programme. Other programmes are listed below." />
        <article className="panel mt-6 p-6 md:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <StatusBadge tone="positive">Main programme</StatusBadge>
                <StatusBadge tone={registrationOpen ? 'positive' : 'pending'}>
                  {registrationOpen ? 'Registration open' : courseStatusLabels[featured.status]}
                </StatusBadge>
              </div>
              <h3 className="mt-4 font-display text-[clamp(1.8rem,3.4vw,2.8rem)] font-bold leading-[1.03] tracking-[-0.03em] text-[var(--frost)]">
                {featured.name}
              </h3>
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[var(--muted)] md:text-base">{featured.description}</p>
            </div>
            <div className="shrink-0">
              {registrationOpen && featured.registrationUrl ? (
                <div className="flex flex-col items-start gap-3">
                  <a href={featured.registrationUrl} className="btn-primary">
                    [ REGISTER NOW ]
                  </a>
                  <Link to="/academy/enquiry" className="font-mono text-[10px] tracking-[0.12em] text-[var(--cryo)] underline decoration-[var(--ice-line)] underline-offset-4 transition-colors hover:text-[var(--frost)]">
                    Ask a question or request support
                  </Link>
                  <a href={featured.registrationUrl} className="font-mono text-[10px] tracking-[0.12em] text-[var(--muted)] underline decoration-[var(--ice-line)] underline-offset-4 transition-colors hover:text-[var(--frost)]">
                    Official registration portal
                  </a>
                </div>
              ) : (
                <span className="inline-block border border-[var(--ice-line)] px-4 py-3 font-mono text-[10px] tracking-[0.14em] text-[var(--muted)]">
                  REGISTRATION CLOSED
                </span>
              )}
            </div>
          </div>

          <CourseFacts course={featured} />

          <div className="mt-8 grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="font-mono text-[10px] tracking-[0.16em] text-[var(--cryo)]">TRAINING TOPICS</p>
              <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                {featured.topics.map((topic) => (
                  <li key={topic} className="border border-[var(--ice-line)] px-3 py-2 text-sm text-[var(--muted)]">{topic}</li>
                ))}
              </ul>


            </div>

            <aside className="lg:col-span-5">
              <div className="panel p-5 md:p-6">
                <p className="font-mono text-[10px] tracking-[0.16em] text-[var(--cryo)]">PAYMENT</p>
                <dl className="mt-4">
                  {featured.payment.method && (
                    <div className="border-t border-[var(--ice-line)] py-3">
                      <dt className="font-mono text-[9px] uppercase tracking-[0.14em] text-[var(--muted)]">Method</dt>
                      <dd className="mt-1 text-sm text-[var(--frost)]">{featured.payment.method}</dd>
                    </div>
                  )}
                  {featured.payment.number && (
                    <div className="border-t border-[var(--ice-line)] py-3">
                      <dt className="font-mono text-[9px] uppercase tracking-[0.14em] text-[var(--muted)]">Payment number</dt>
                      <dd className="mt-1 text-sm text-[var(--frost)]">{featured.payment.number}</dd>
                    </div>
                  )}
                  {featured.payment.accountHolder && (
                    <div className="border-t border-[var(--ice-line)] py-3">
                      <dt className="font-mono text-[9px] uppercase tracking-[0.14em] text-[var(--muted)]">Account holder</dt>
                      <dd className="mt-1 text-sm text-[var(--frost)]">{featured.payment.accountHolder}</dd>
                    </div>
                  )}
                  {featured.supportPhone && (
                    <div className="border-t border-[var(--ice-line)] py-3">
                      <dt className="font-mono text-[9px] uppercase tracking-[0.14em] text-[var(--muted)]">Support</dt>
                      <dd className="mt-1 text-sm text-[var(--frost)]">
                        <a href={`tel:${featured.supportPhone}`} className="text-[var(--cryo)] hover:text-[var(--frost)]">{featured.supportPhone}</a>
                      </dd>
                    </div>
                  )}
                </dl>
                <p className="mt-4 border-t border-[var(--ice-line)] pt-4 text-xs leading-relaxed text-[var(--muted)]">
                  {academy.supportNote}
                </p>
              </div>

              {featured.notes.length > 0 && (
                <ul className="mt-5 space-y-3">
                  {featured.notes.map((note) => (
                    <li key={note} className="border-l border-[rgba(124,232,255,0.3)] pl-3 text-xs leading-relaxed text-[var(--muted)]">
                      {note}
                    </li>
                  ))}
                </ul>
              )}

              <Link to={`/academy/${featured.slug}`} className="mt-6 inline-flex font-mono text-[10px] tracking-[0.14em] text-[var(--cryo)] transition-colors hover:text-[var(--frost)]">
                [ VIEW FULL PROGRAMME DETAILS ]
              </Link>
            </aside>
          </div>
        </article>
      </section>

      <section className="mt-20" aria-labelledby="other-programmes-heading">
        <SectionHeading
          id="other-programmes-heading"
          eyebrow="Programme collection"
          heading="More ways to learn with us."
          intro="More TechStuff Academy programmes, including AI literacy and other practical tracks. Schedules, fees and registration details are published here when available."
        />
        <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {otherCourses.map((course) => (
            <CourseCard key={course.slug} course={course} />
          ))}
        </div>
        <p className="mt-6 border-l border-[rgba(124,232,255,0.3)] pl-4 text-xs leading-relaxed text-[var(--muted)]">
          {academy.futureCoursesNote}
        </p>
      </section>

      <section className="mt-20 border-t border-[var(--ice-line)] pt-10">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <SectionHeading eyebrow="Certificates & opportunities" heading="Learning that leads somewhere." />
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[var(--muted)]">{academy.certificates}</p>
          </div>
          <div className="panel p-6 lg:col-span-5">
            <p className="font-mono text-[10px] tracking-[0.16em] text-[var(--frost)]">WE'RE HERE TO HELP</p>
            <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">
              Reach out to TechStuff Academy for course availability, registration support or payment verification.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link to="/academy/enquiry" className="btn-primary">[ ACADEMY ENQUIRY ]</Link>
              <a href={`https://wa.me/${company.phone.whatsapp}`} target="_blank" rel="noreferrer noopener" className="btn-secondary">
                [ WHATSAPP ACADEMY ]
              </a>
              <Link to="/contact" className="btn-secondary">[ CONTACT PAGE ]</Link>
            </div>
            <p className="mt-4 border-t border-[var(--ice-line)] pt-4 text-xs leading-relaxed text-[var(--muted)]">
              Use the enquiry form for course availability, registration support, payment
              verification or a custom training request. If email delivery is unavailable, you will
              be given a clearly labelled option to send the same details from your own mail app.
            </p>
          </div>
        </div>
      </section>
    </PageShell>
  )
}
