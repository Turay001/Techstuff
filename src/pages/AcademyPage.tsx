import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  academy,
  academyCategories,
  courseStatusLabels,
  getCourseCategory,
  getCourseLevel,
  type AcademyCategory,
} from '../content/academy'
import { company } from '../content/company'
import { PageShell } from '../components/layout/PageShell'
import { SectionHeading } from '../components/ui/SectionHeading'
import { StatusBadge } from '../components/ui/StatusBadge'
import { Disclaimer } from '../components/ui/Disclaimer'
import { CourseFacts } from '../components/academy/CourseFacts'
import { PaymentDetails } from '../components/academy/PaymentDetails'
import { AcademyCourseCard } from '../components/academy/AcademyCourseCard'
import { CourseBasket } from '../components/academy/CourseBasket'
import { CourseFilters, type CategoryFilter, type LevelFilter } from '../components/academy/CourseFilters'
import '../components/academy/academy-ui.css'
import type { ReactElement } from 'react'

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

export default function AcademyPage() {
  const [category, setCategory] = useState<CategoryFilter>('All courses')
  const [level, setLevel] = useState<LevelFilter>('All levels')

  const featured = academy.courses[0]
  const registrationOpen = featured.registrationOpen && featured.status === 'open'

  useEffect(() => {
    document.body.classList.add('academy-page-active')
    return () => document.body.classList.remove('academy-page-active')
  }, [])

  const filteredCourses = useMemo(
    () =>
      academy.courses.filter((course) => {
        const matchesCategory = category === 'All courses' || getCourseCategory(course) === category
        const matchesLevel = level === 'All levels' || getCourseLevel(course) === level
        return matchesCategory && matchesLevel
      }),
    [category, level],
  )

  function scrollToBasket() {
    const target = document.getElementById('course-basket')
    if (!target) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' })
  }

  function selectTrack(nextCategory: AcademyCategory) {
    setCategory(nextCategory)
    setLevel('All levels')
    scrollToBasket()
  }

  function resetFilters() {
    setCategory('All courses')
    setLevel('All levels')
  }

  return (
    <PageShell
      eyebrow="TechStuff Academy"
      title={academy.tagline}
      metaTitle="TechStuff Academy | Practical Technology Training"
      intro={academy.intro}
      metaDescription="Practical technology training from TechStuff Academy in Sierra Leone: OS installation, AI and workflow automation, web development, maintenance and networking."
      actions={
        <>
          <a
            href="#course-basket"
            className="btn-primary"
            onClick={(event) => {
              event.preventDefault()
              scrollToBasket()
            }}
          >
            [ EXPLORE COURSE BASKET ]
          </a>
          <Link to="/academy/enquiry" className="btn-secondary">[ ASK AN ENQUIRY ]</Link>
        </>
      }
      heroAside={
        <div className="academy-enhancement">
          <CourseBasket courses={filteredCourses} headingId="course-basket-heading" variant="hero" />
        </div>
      }
    >
      <div className="academy-enhancement">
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
                    className="group flex min-w-[220px] items-center gap-4 rounded-[16px] border border-[var(--surface-border)] bg-[var(--card-surface)] px-5 py-4 shadow-[var(--shadow-sm)] transition-[border-color,background-color,box-shadow,transform] duration-200 hover:-translate-y-1 hover:border-[var(--surface-border-hover)] hover:bg-[var(--card-surface-hover)] hover:shadow-[var(--shadow-md)]"
                  >
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[rgba(197,166,106,0.28)] bg-[rgba(197,166,106,0.08)] text-[var(--cryo)] transition-transform duration-300 group-hover:scale-110 group-hover:bg-[rgba(197,166,106,0.14)]">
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

        <section id="learning-paths" className="mt-16" aria-labelledby="learning-paths-heading">
          <SectionHeading
            id="learning-paths-heading"
            eyebrow="Course navigator"
            heading="Find your learning path."
            intro="Filter the Academy catalogue using the tracks and levels already published for each programme."
          />
          <CourseFilters
            category={category}
            level={level}
            resultCount={filteredCourses.length}
            onCategoryChange={setCategory}
            onLevelChange={setLevel}
          />
          <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {academyCategories.map((item) => {
              const count = academy.courses.filter((course) => getCourseCategory(course) === item).length
              const active = category === item
              return (
                <button
                  key={item}
                  type="button"
                  aria-pressed={active}
                  onClick={() => selectTrack(item)}
                  className="interactive-card group flex flex-col items-start gap-3 p-5 text-left"
                >
                  <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-[var(--cryo)]">
                    {String(count).padStart(2, '0')} {count === 1 ? 'programme' : 'programmes'}
                  </span>
                  <span className="font-display text-lg font-bold leading-tight tracking-[-0.02em] text-[var(--frost)]">{item}</span>
                  <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--muted)]">
                    {active ? 'Selected · view basket' : 'Filter basket'}
                  </span>
                </button>
              )
            })}
          </div>
        </section>

        <section id="flagship" className="mt-16" aria-labelledby="featured-course-heading">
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

            <div className="mt-8 grid gap-5 md:grid-cols-2 md:items-start">
              <div className="panel p-5 md:p-6">
                <p className="font-mono text-[10px] tracking-[0.16em] text-[var(--cryo)]">PAYMENT</p>
                <PaymentDetails course={featured} />
                <p className="mt-4 border-t border-[var(--ice-line)] pt-4 text-xs leading-relaxed text-[var(--muted)]">
                  {academy.supportNote}
                </p>
              </div>
              <div className="flex flex-col items-start gap-4 md:pt-2">
                <p className="text-sm leading-relaxed text-[var(--muted)]">
                  Session schedule, venue details and the full topic list are on the programme page.
                </p>
                <Link to={`/academy/${featured.slug}`} className="btn-secondary">
                  [ VIEW FULL PROGRAMME DETAILS ]
                </Link>
              </div>
            </div>
          </article>
        </section>

        <section id="courses" className="mt-20" aria-labelledby="course-catalog-heading">
          <SectionHeading
            id="course-catalog-heading"
            eyebrow="Course catalogue"
            heading="Explore every programme."
            intro="One source of truth for the basket and catalogue: each card links to the existing programme page, where the published syllabus and registration details live."
          />
          {filteredCourses.length > 0 ? (
            <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {filteredCourses.map((course, index) => (
                <AcademyCourseCard key={course.slug} course={course} index={index} variant="catalog" />
              ))}
            </div>
          ) : (
            <div className="panel mt-8 p-8 text-center">
              <p className="text-sm text-[var(--muted)]">No programmes match this combination of track and level.</p>
              <button type="button" onClick={resetFilters} className="course-filter-pill mt-4">Reset filters</button>
            </div>
          )}
          <Disclaimer className="mt-6">{academy.futureCoursesNote}</Disclaimer>
        </section>

        <section id="certificates" className="mt-20 border-t border-[var(--ice-line)] pt-10">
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
            </div>
          </div>
        </section>
      </div>
    </PageShell>
  )
}
