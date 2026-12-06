export type TeamMember = {
  fullName: string
  position: string | null
  biography: string | null
  photograph: string | null
  profileLinks: { label: string; url: string }[]
  department: string | null
  displayOrder: number
}

/**
 * Team details are based on information shared by team members (including the
 * internal role-selection form). Only public-safe role/biography details are
 * published here; contact details and private responses are not exposed.
 */
export const founders: TeamMember[] = [
  {
    fullName: 'Alimamy Turay',
    position: 'Co-Founder · Technology & Engineering',
    biography:
      'Focused on building practical technology solutions and integrating technology into real business and community needs.',
    photograph: null,
    profileLinks: [],
    department: 'Technology & Engineering',
    displayOrder: 1,
  },
  {
    fullName: 'Osman Jalloh',
    position: 'Co-Founder · Technology & Engineering',
    biography:
      'Works across web and software development, with experience supporting administration, coordination and team leadership.',
    photograph: null,
    profileLinks: [],
    department: 'Technology & Engineering',
    displayOrder: 2,
  },
  {
    fullName: 'Alusine J. Will',
    position: 'Co-Founder · Finance & Operations',
    biography:
      'Supports web development and operational work, with a focus on financial records, tracking, documentation and organised delivery.',
    photograph: null,
    profileLinks: [],
    department: 'Finance & Operations',
    displayOrder: 3,
  },
  {
    fullName: 'Mohamed S. Bah',
    position: 'Co-Founder',
    biography: null,
    photograph: null,
    profileLinks: [],
    department: null,
    displayOrder: 4,
  },
  {
    fullName: 'Morice Conteh',
    position: 'Co-Founder',
    biography: null,
    photograph: null,
    profileLinks: [],
    department: null,
    displayOrder: 5,
  },
]

export const coreMembers: TeamMember[] = [
  {
    fullName: 'Ibrahim Bah',
    position: 'Leadership & Strategy',
    biography:
      'Brings experience in team management, business operations, software development and data management.',
    photograph: null,
    profileLinks: [],
    department: 'Leadership & Strategy',
    displayOrder: 6,
  },
  {
    fullName: 'Tahiru Jalloh',
    position: 'Leadership & Strategy',
    biography:
      'Contributes leadership experience, communication strengths and social media outreach to support team growth.',
    photograph: null,
    profileLinks: [],
    department: 'Leadership & Strategy',
    displayOrder: 7,
  },
  {
    fullName: 'Yeama Paula Koroma',
    position: 'Technology & Engineering',
    biography:
      'Supports web development and social media outreach, with a commitment to learning and contributing to team growth.',
    photograph: null,
    profileLinks: [],
    department: 'Technology & Engineering',
    displayOrder: 8,
  },
  {
    fullName: 'Morlford O Kamara',
    position: 'Product & Design',
    biography:
      'Contributes graphic design and product-focused support, including planning, research and testing.',
    photograph: null,
    profileLinks: [],
    department: 'Product & Design',
    displayOrder: 9,
  },
]

const allMembers = [...founders, ...coreMembers]

export const team = {
  heading: 'The people building TechStuff together.',
  intro:
    'Roles and biographies shown here are based on information shared by team members and may be updated as official responsibilities are confirmed.',
  founders,
  coreMembers,
  members: allMembers,
  size: allMembers.length,
  sizeNote:
    'A growing team of founders and contributors working together across technology, operations, leadership and design.',
  note:
    'Roles and biographies shown here are based on information shared by team members and may be updated as official responsibilities are confirmed.',
}
