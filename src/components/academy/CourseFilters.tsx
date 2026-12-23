import type { ReactNode } from 'react'
import { academyCategories, academyLevels, type AcademyCategory, type AcademyLevel } from '../../content/academy'

export type CategoryFilter = AcademyCategory | 'All courses'
export type LevelFilter = AcademyLevel | 'All levels'

function FilterPill({
  active,
  children,
  onClick,
}: {
  active: boolean
  children: ReactNode
  onClick: () => void
}) {
  return (
    <button type="button" aria-pressed={active} onClick={onClick} className="course-filter-pill">
      {children}
    </button>
  )
}

export function CourseFilters({
  category,
  level,
  resultCount,
  onCategoryChange,
  onLevelChange,
}: {
  category: CategoryFilter
  level: LevelFilter
  resultCount: number
  onCategoryChange: (value: CategoryFilter) => void
  onLevelChange: (value: LevelFilter) => void
}) {
  return (
    <div className="mt-8" aria-label="Filter Academy programmes">
      <div className="course-filter-scroll">
        <div className="flex w-max items-center gap-2">
          <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-[var(--muted)]">Track</span>
          <FilterPill active={category === 'All courses'} onClick={() => onCategoryChange('All courses')}>All courses</FilterPill>
          {academyCategories.map((item) => (
            <FilterPill key={item} active={category === item} onClick={() => onCategoryChange(item)}>{item}</FilterPill>
          ))}
        </div>
      </div>

      <div className="course-filter-scroll mt-3">
        <div className="flex w-max items-center gap-2">
          <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-[var(--muted)]">Level</span>
          <FilterPill active={level === 'All levels'} onClick={() => onLevelChange('All levels')}>All levels</FilterPill>
          {academyLevels.map((item) => (
            <FilterPill key={item} active={level === item} onClick={() => onLevelChange(item)}>{item}</FilterPill>
          ))}
        </div>
      </div>

      <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--muted)]" aria-live="polite">
        {resultCount} {resultCount === 1 ? 'programme' : 'programmes'} shown
      </p>
    </div>
  )
}
