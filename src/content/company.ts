export type SocialLink = {
  label: string
  url: string
}

/**
 * Single source of truth for company facts and contact channels.
 *
 * Values that have not been supplied by TechStuff are intentionally `null`.
 * The UI renders a deliberate fallback instead of leaking an internal
 * placeholder token. See TECHSTUFF_PLACEHOLDER_REGISTER.md.
 */
const envEmail = import.meta.env.VITE_CONTACT_EMAIL?.trim()
const envWebsite = import.meta.env.VITE_SITE_URL?.trim()

export const company = {
  name: 'TechStuff',
  wordmark: 'TECHSTUFF',
  educationDivision: 'TechStuff Academy',
  tagline: 'SMART TOOLS. REAL IMPACT.',
  descriptor: 'Technology company · Digital solutions · Product studio · Technology education',
  shortDescription:
    'A Sierra Leonean technology company building practical digital solutions, delivering technology services and growing technical capability with our communities.',
  description:
    'TechStuff is a Sierra Leonean technology startup established in 2022 at the University of Management and Technology. We bring together technology enthusiasts and professionals to develop practical digital solutions, provide technology services and promote technical skills development.',
  longDescription:
    'TechStuff works across software and web development, artificial intelligence and automation, IT support, networking, creative digital services, technology consulting and practical technology education. The company aims to turn practical problem-solving ideas into scalable digital products while making useful technology more accessible to individuals, businesses and institutions.',
  foundingYear: 2022,
  origin: 'University of Management and Technology (UNIMTECH), Sierra Leone',
  location: {
    city: 'Freetown',
    country: 'Sierra Leone',
    display: 'Freetown, Sierra Leone',
    /** [OFFICE ADDRESS] */
    address: null as string | null,
  },
  /** Supplied as 9 and awaiting final confirmation. */
  teamSize: 9,
  teamSizeConfirmed: false,
  /** Production website URL. Override with VITE_SITE_URL when needed. */
  website: envWebsite || 'https://techstuff.tech',
  /** [OFFICIAL EMAIL] - set VITE_CONTACT_EMAIL in production. */
  email: envEmail || null,
  phone: {
    display: '+232 74 260 405',
    tel: '+23274260405',
    whatsapp: '23274260405',
  },
  social: [] as SocialLink[],
  registration: {
    /** [COMPANY REGISTRATION NUMBER] */
    number: null as string | null,
    /** [REGISTRATION STATUS] */
    status: null as string | null,
  },
} as const

export const legalNotice =
  'Company registration details and legal status are pending confirmation and are not published on this site.'
