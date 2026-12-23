import type { ReactElement, ReactNode } from 'react'
import { Link } from 'react-router-dom'
import {
  courseStatusLabels,
  getCourseCategory,
  getCourseLevel,
  getCourseLessonCount,
  getCourseProgress,
  type Course,
} from '../../content/academy'
import { StatusBadge } from '../ui/StatusBadge'

type IconProps = { className?: string }

function Svg({ children, className }: IconProps & { children: ReactNode }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      {children}
    </svg>
  )
}

const OsIcon = (props: IconProps) => (
  <Svg {...props}>
    <rect x="3" y="4" width="18" height="12" rx="2" />
    <path d="M8 20h8M12 16v4M9 9l2 2-2 2M13 13h2" />
  </Svg>
)
const AiIcon = (props: IconProps) => (
  <Svg {...props}>
    <path d="M12 3v2M12 19v2M4.2 7l1.7 1M18.1 16l1.7 1M3 12h2M19 12h2M4.2 17l1.7-1M18.1 8l1.7-1" />
    <circle cx="12" cy="12" r="4" />
    <path d="M10 12h4M12 10v4" />
  </Svg>
)
const WebIcon = (props: IconProps) => (
  <Svg {...props}>
    <path d="m8 9-3 3 3 3M16 9l3 3-3 3M13 8l-2 8" />
    <rect x="2" y="4" width="20" height="16" rx="2" />
  </Svg>
)
const NetworkIcon = (props: IconProps) => (
  <Svg {...props}>
    <circle cx="12" cy="5" r="2" />
    <circle cx="6" cy="19" r="2" />
    <circle cx="18" cy="19" r="2" />
    <path d="M10.8 6.8 7.2 17.2M13.2 6.8l3.6 10.4M8 19h8" />
  </Svg>
)
const FundamentalsIcon = (props: IconProps) => (
  <Svg {...props}>
    <path d="M4 7h16M7 4v3M17 4v3" />
    <rect x="3" y="6" width="18" height="14" rx="2" />
    <path d="m9 13 2 2 4-5" />
  </Svg>
)

const icons: Record<string, (props: IconProps) => ReactElement> = {
  'os-installation-masterclass': OsIcon,
  'ai-literacy': AiIcon,
  'ai-workflow-automation-masterclass': AiIcon,
  'web-development-training': WebIcon,
  'computer-maintenance': NetworkIcon,
  networking: NetworkIcon,
  'digital-skills-essentials': FundamentalsIcon,
}

/** Shared glyph so the basket and catalogue never define course artwork twice. */
export function CourseGlyph({ course }: { course: Course }) {
  const Icon = icons[course.slug] ?? FundamentalsIcon
  return <Icon />
}

function ProgressRail({ value }: { value: number }) {
  return (
    <div
      className="academy-course-card__progress"
      role="progressbar"
      aria-label={`${value}% complete`}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={value}
    >
      <span style={{ width: `${value}%` }} />
    </div>
  )
}

/**
 * One card, two presentations: portrait inside the basket, wider in the
 * catalogue. Both read the same Course record and use the same actions.
 */
export function AcademyCourseCard({
  course,
  index = 0,
  variant = 'catalog',
}: {
  course: Course
  index?: number
  variant?: 'basket' | 'catalog'
}) {
  const detailHref = `/academy/${course.slug}`
  const open = course.registrationOpen && course.status === 'open'
  const hasRegistration = open && Boolean(course.registrationUrl)
  const progress = getCourseProgress(course)
  const canContinue = progress !== null && progress > 0 && progress < 100
  const actionHref = hasRegistration ? course.registrationUrl! : detailHref
  const actionLabel = hasRegistration ? 'Register' : canContinue ? 'Continue' : 'View course'
  const topics = course.topics.slice(0, variant === 'basket' ? 2 : 3)

  return (
    <article className={`academy-course-card academy-course-card--${variant}`}>
      <div className="academy-course-card__texture" aria-hidden="true" />

      <header className="academy-course-card__head">
        <span className="academy-course-card__index">{String(index + 1).padStart(2, '0')}</span>
        <span className="academy-course-card__category">{getCourseCategory(course)}</span>
        <span className="academy-course-card__glyph"><CourseGlyph course={course} /></span>
      </header>

      <div className="academy-course-card__body">
        <p className="academy-course-card__meta">
          {getCourseLevel(course)} · {getCourseLessonCount(course)} modules
        </p>
        <h3 className="academy-course-card__title">
          <Link className="academy-course-card__title-link" to={detailHref}>{course.name}</Link>
        </h3>
        <p className="academy-course-card__description">{course.description}</p>
        {variant === 'basket' && topics.length > 0 && (
          <ul className="academy-course-card__topics">
            {topics.map((topic) => <li key={topic}>{topic}</li>)}
          </ul>
        )}
      </div>

      <footer className="academy-course-card__foot">
        <div className="academy-course-card__status">
          <StatusBadge tone={open ? 'positive' : 'pending'}>
            {open ? 'Registration open' : courseStatusLabels[course.status]}
          </StatusBadge>
          {progress !== null && (
            <div className="academy-course-card__progress-row">
              <ProgressRail value={progress} />
              <span className="academy-course-card__percent">{progress}%</span>
            </div>
          )}
        </div>

        {hasRegistration ? (
          <a className="academy-course-card__cta" href={actionHref}>{actionLabel} <span aria-hidden="true">→</span></a>
        ) : (
          <Link className="academy-course-card__cta" to={detailHref}>{actionLabel} <span aria-hidden="true">→</span></Link>
        )}
      </footer>
    </article>
  )
}
