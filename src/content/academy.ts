export type CourseStatus = 'open' | 'closed' | 'planned' | 'completed'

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
}

/**
 * Course dates, fees, payment details and batch availability are configured
 * here only. Components read these values; they do not hardcode them.
 */
export const academy = {
  name: 'TechStuff Academy',
  tagline: 'Learn skills. Build capabilities. Create opportunities together.',
  intro:
    'TechStuff Academy is the education and training division of TechStuff, focused on delivering practical, accessible and relevant technology education. Our programmes are designed to bridge the gap between theoretical knowledge and real-world technical application, so we can learn, build and grow together.',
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
    'Certificate and learning-opportunity details will be published when the Academy confirms its assessment and certification process.',
  courses: [
    {
      slug: 'os-installation-masterclass',
      name: 'TechStuff OS Installation MasterClass',
      status: 'open',
      registrationOpen: true,
      description:
        'The flagship TechStuff Academy programme. A practical, hands-on masterclass where participants learn to install, configure and troubleshoot modern operating systems with confidence â€” from bootable media and BIOS/UEFI to dual-boot setups, drivers and real-world recovery.',
      duration: '10 training days over two weeks',
      fee: 'NLe 650',
      registrationDeadline: '2026-12-15',
      startDate: '2027-01-02',
      maxParticipants: 100,
      format: null,
      venue: null,
      sessionTimes: '5 days per week ()',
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
      status: 'planned',
      registrationOpen: false,
      description:
        'A practical introduction to understanding and using artificial intelligence responsibly. Designed to help students, professionals and creators use AI tools confidently for learning, work and everyday problem-solving.',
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
      notes: ['Schedule, fees and registration details are to be confirmed.'],
    },
    {
      slug: 'ai-workflow-automation-masterclass',
      name: 'AI Workflow Automation MasterClass',
      status: 'planned',
      registrationOpen: false,
      description:
        'A proposed programme on applying AI tools and automation to practical business workflows.',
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
      notes: ['Schedule, fees and registration details are to be confirmed.'],
    },
    {
      slug: 'web-development-training',
      name: 'Web Development Training',
      status: 'planned',
      registrationOpen: false,
      description:
        'A proposed practical programme covering the foundations of building for the web.',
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
      notes: ['Schedule, fees and registration details are to be confirmed.'],
    },
    {
      slug: 'computer-maintenance',
      name: 'Computer Maintenance',
      status: 'planned',
      registrationOpen: false,
      description:
        'A proposed hands-on programme on maintaining, diagnosing and repairing personal computers.',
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
      notes: ['Schedule, fees and registration details are to be confirmed.'],
    },
    {
      slug: 'networking',
      name: 'Networking',
      status: 'planned',
      registrationOpen: false,
      description:
        'A proposed practical programme on network setup, configuration and troubleshooting.',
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
      notes: ['Schedule, fees and registration details are to be confirmed.'],
    },
    {
      slug: 'digital-skills-essentials',
      name: 'Digital Skills Essentials',
      status: 'planned',
      registrationOpen: false,
      description:
        'A practical programme for building everyday digital confidence â€” from essential computer skills to productive online tools for school, work and business.',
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
      notes: ['Schedule, fees and registration details are to be confirmed.'],
    },
  ] satisfies Course[],
  futureCoursesNote:
    'Additional programmes will be added to this course collection as schedules, fees and availability are confirmed.',
}

export function getCourse(slug: string | undefined) {
  return academy.courses.find((course) => course.slug === slug)
}

export const courseStatusLabels: Record<CourseStatus, string> = {
  open: 'Registration open',
  closed: 'Registration closed',
  planned: 'Details to be confirmed',
  completed: 'Completed',
}

