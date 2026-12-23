export type CourseStatus = 'open' | 'closed' | 'planned' | 'completed'

/**
 * Optional catalogue metadata. Categories mirror Academy training areas and
 * are used by the course filters; every helper below falls back safely when a
 * course record does not provide these fields.
 */
export type AcademyCategory = 'Fundamentals' | 'Web Development' | 'AI & Automation' | 'IT & Networking' | 'OS MasterClass'
export type AcademyLevel = 'Beginner' | 'Intermediate' | 'Advanced'

export type CourseBatch = {
  name: string
  venue: string | null
  sessionTimes: string | null
  seats: number | null
}

export type Course = {
  slug: string
  name: string
  status: CourseStatus
  registrationOpen: boolean
  description: string
  /** Search-snippet description kept to 120-160 characters. */
  metaDescription: string
  duration: string | null
  fee: string | null
  registrationDeadline: string | null
  startDate: string | null
  maxParticipants: number | null
  format: string | null
  venue: string | null
  sessionTimes: string | null
  topics: string[]
  batches: CourseBatch[]
  registrationUrl: string | null
  payment: {
    method: string | null
    number: string | null
    accountHolder: string | null
  }
  supportPhone: string | null
  notes: string[]
  /** Optional catalogue metadata; never required by existing consumers. */
  category?: AcademyCategory
  level?: AcademyLevel
  lessonCount?: number
  /** 0-100 only when a real progress source provides it; absent otherwise. */
  progress?: number
}

/**
 * Course dates, fees, payment details and batch availability are configured
 * here only. Components read these values; they do not hardcode them.
 */
export const academy = {
  name: 'TechStuff Academy',
  tagline: 'Learn skills. Build capabilities. Create opportunities together.',
  intro:
    'Practical tech training designed to help you learn real skills and use them with confidence.',
  trainingAreas: [
    'Operating System Installation',
    'AI Literacy',
    'AI & Workflow Automation',
    'Web Development',
    'Computer Maintenance',
    'Networking',
    'Digital Skills',
  ],
  supportNote:
    'For registration or payment questions, contact TechStuff Academy using the support number listed with the course.',
  certificates:
    'Certificate and learning-opportunity details are published here once the Academy confirms its assessment and certification process.',
  courses: [
    {
      slug: 'os-installation-masterclass',
      name: 'TechStuff OS Installation MasterClass',
      category: 'OS MasterClass',
      level: 'Intermediate',
      status: 'open',
      registrationOpen: true,
      description:
        'The flagship TechStuff Academy programme. A practical, hands-on masterclass where participants learn to install, configure and troubleshoot modern operating systems with confidence — from bootable media and BIOS/UEFI to dual-boot setups, drivers and real-world recovery.',
      metaDescription:
        'TechStuff OS Installation MasterClass — ten practical days of Windows, Linux, dual-boot, partitioning and recovery training in Sierra Leone.',
      duration: '10 training days over two weeks',
      fee: 'NLe 650',
      registrationDeadline: '2026-12-15',
      startDate: '2027-01-02',
      maxParticipants: 100,
      format: null,
      venue: null,
      sessionTimes: '5 days per week',
      topics: [
        'Windows 10/11 clean installation',
        'Ubuntu/Linux installation and setup',
        'BIOS/UEFI configuration',
        'Bootable USB / media creation',
        'Disk partitioning',
        'Dual-booting Windows and Linux',
        'Drivers and post-install setup',
        'Troubleshooting and system recovery',
      ],
      batches: [],
      registrationUrl: '/os-masterclass/',
      payment: {
        method: 'Orange Money only',
        number: '+23274260405',
        accountHolder: 'Alimamy Turay',
      },
      supportPhone: '+23274260405',
      notes: [
        'This is the main TechStuff Academy programme. Registration is only confirmed after payment verification by TechStuff Academy.',
        'Bring a working laptop for hands-on practice. A passport photo is required during registration.',
        'Course venue and exact session times should be confirmed with TechStuff Academy before travelling or making payment.',
      ],
    },
    {
      slug: 'ai-literacy',
      name: 'AI Literacy Programme',
      category: 'AI & Automation',
      level: 'Beginner',
      status: 'planned',
      registrationOpen: false,
      description:
        'A practical introduction to understanding and using artificial intelligence responsibly. Designed to help students, professionals and creators use AI tools confidently for learning, work and everyday problem-solving.',
      metaDescription:
        'A practical TechStuff Academy introduction to artificial intelligence: using AI tools, prompting, productivity, responsible use and everyday workflows.',
      duration: null,
      fee: null,
      registrationDeadline: null,
      startDate: null,
      maxParticipants: null,
      format: null,
      venue: null,
      sessionTimes: null,
      topics: [
        'What AI is and how it works (practical view)',
        'Using AI tools for study and work',
        'Prompting fundamentals',
        'AI for writing, research and productivity',
        'Responsible use, ethics and safety',
        'Hands-on everyday AI workflows',
      ],
      batches: [],
      registrationUrl: null,
      payment: { method: null, number: null, accountHolder: null },
      supportPhone: null,
      notes: ['This programme is planned. Dates, fees and registration will be announced here.'],
    },
    {
      slug: 'ai-workflow-automation-masterclass',
      name: 'AI Workflow Automation MasterClass',
      category: 'AI & Automation',
      level: 'Intermediate',
      status: 'planned',
      registrationOpen: false,
      description:
        'A proposed programme on applying AI tools and automation to practical business workflows.',
      metaDescription:
        'A planned TechStuff Academy programme on applying artificial intelligence tools and automation to practical business workflows and everyday operations.',
      duration: null,
      fee: null,
      registrationDeadline: null,
      startDate: null,
      maxParticipants: null,
      format: null,
      venue: null,
      sessionTimes: null,
      topics: ['Workflow mapping', 'AI tooling', 'Automation design', 'Practical implementation'],
      batches: [],
      registrationUrl: null,
      payment: { method: null, number: null, accountHolder: null },
      supportPhone: null,
      notes: ['This programme is planned. Dates, fees and registration will be announced here.'],
    },
    {
      slug: 'web-development-training',
      name: 'Web Development Training',
      category: 'Web Development',
      level: 'Beginner',
      status: 'planned',
      registrationOpen: false,
      description:
        'A proposed practical programme covering the foundations of building for the web.',
      metaDescription:
        'A planned TechStuff Academy programme covering web fundamentals, HTML, CSS, JavaScript and hands-on project practice for building for the web.',
      duration: null,
      fee: null,
      registrationDeadline: null,
      startDate: null,
      maxParticipants: null,
      format: null,
      venue: null,
      sessionTimes: null,
      topics: ['Web fundamentals', 'HTML and CSS', 'JavaScript', 'Project practice'],
      batches: [],
      registrationUrl: null,
      payment: { method: null, number: null, accountHolder: null },
      supportPhone: null,
      notes: ['This programme is planned. Dates, fees and registration will be announced here.'],
    },
    {
      slug: 'computer-maintenance',
      name: 'Computer Maintenance',
      category: 'IT & Networking',
      level: 'Beginner',
      status: 'planned',
      registrationOpen: false,
      description:
        'A proposed hands-on programme on maintaining, diagnosing and repairing personal computers.',
      metaDescription:
        'A planned TechStuff Academy programme on computer hardware basics, preventive maintenance, diagnostics and practical repair skills.',
      duration: null,
      fee: null,
      registrationDeadline: null,
      startDate: null,
      maxParticipants: null,
      format: null,
      venue: null,
      sessionTimes: null,
      topics: ['Hardware basics', 'Preventive maintenance', 'Diagnostics', 'Repair practice'],
      batches: [],
      registrationUrl: null,
      payment: { method: null, number: null, accountHolder: null },
      supportPhone: null,
      notes: ['This programme is planned. Dates, fees and registration will be announced here.'],
    },
    {
      slug: 'networking',
      name: 'Networking',
      category: 'IT & Networking',
      level: 'Intermediate',
      status: 'planned',
      registrationOpen: false,
      description:
        'A proposed practical programme on network setup, configuration and troubleshooting.',
      metaDescription:
        'A planned TechStuff Academy programme covering network fundamentals, configuration, connectivity testing and practical troubleshooting.',
      duration: null,
      fee: null,
      registrationDeadline: null,
      startDate: null,
      maxParticipants: null,
      format: null,
      venue: null,
      sessionTimes: null,
      topics: ['Network fundamentals', 'Configuration', 'Connectivity testing', 'Troubleshooting'],
      batches: [],
      registrationUrl: null,
      payment: { method: null, number: null, accountHolder: null },
      supportPhone: null,
      notes: ['This programme is planned. Dates, fees and registration will be announced here.'],
    },
    {
      slug: 'digital-skills-essentials',
      name: 'Digital Skills Essentials',
      category: 'Fundamentals',
      level: 'Beginner',
      status: 'planned',
      registrationOpen: false,
      description:
        'A practical programme for building everyday digital confidence — from essential computer skills to productive online tools for school, work and business.',
      metaDescription:
        'A practical TechStuff Academy programme for building everyday digital confidence, from computer and internet basics to productivity tools and online safety.',
      duration: null,
      fee: null,
      registrationDeadline: null,
      startDate: null,
      maxParticipants: null,
      format: null,
      venue: null,
      sessionTimes: null,
      topics: ['Computer and internet basics', 'Productivity tools', 'Online collaboration', 'Digital safety and good practice'],
      batches: [],
      registrationUrl: null,
      payment: { method: null, number: null, accountHolder: null },
      supportPhone: null,
      notes: ['This programme is planned. Dates, fees and registration will be announced here.'],
    },
  ] satisfies Course[],
  futureCoursesNote:
    'Additional programmes will be added to this course collection as they become available.',
}

export function getCourse(slug: string | undefined) {
  return academy.courses.find((course) => course.slug === slug)
}

export const courseStatusLabels: Record<CourseStatus, string> = {
  open: 'Registration open',
  closed: 'Registration closed',
  planned: 'Planned',
  completed: 'Completed',
}

export const academyCategories: AcademyCategory[] = [
  'Fundamentals',
  'Web Development',
  'AI & Automation',
  'IT & Networking',
  'OS MasterClass',
]

export const academyLevels: AcademyLevel[] = ['Beginner', 'Intermediate', 'Advanced']

export function getCourseCategory(course: Course): AcademyCategory {
  return course.category ?? 'Fundamentals'
}

export function getCourseLevel(course: Course): AcademyLevel {
  return course.level ?? 'Beginner'
}

/** Falls back to the real syllabus length, so no lesson count is fabricated. */
export function getCourseLessonCount(course: Course): number {
  return course.lessonCount ?? course.topics.length
}

/** Null means there is no real progress source — never render 0% as a guess. */
export function getCourseProgress(course: Course): number | null {
  if (typeof course.progress !== 'number' || !Number.isFinite(course.progress)) return null
  return Math.max(0, Math.min(100, Math.round(course.progress)))
}


