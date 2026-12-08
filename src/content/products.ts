export type ProductStatus = 'concept' | 'development' | 'beta' | 'live' | 'paused'

export type ProductFeature = {
  title: string
  description?: string
}

export type Product = {
  slug: string
  name: string
  workingName?: string
  category: string
  shortDescription: string
  /** Search-snippet description kept to 120-160 characters. */
  metaDescription: string
  fullDescription: string[]
  status: ProductStatus
  statusLabel: string
  featuresLabel: string
  features: ProductFeature[]
  categories?: string[]
  technologies: string[]
  pricing: string | null
  launchDate: string | null
  websiteUrl: string | null
  logo: string | null
  coverImage: string | null
  ctaText: string
}

export const productStatusLabels: Record<ProductStatus, string> = {
  concept: 'Concept',
  development: 'In development',
  beta: 'Beta',
  live: 'Available',
  paused: 'Paused',
}

export const products: Product[] = [
  {
    slug: 'celebr',
    name: 'Celebr',
    category: 'Celebration & Events Marketplace',
    shortDescription:
      'A unified marketplace for gifts, cakes, event services, performers and experiences.',
    metaDescription:
      'Celebr is a TechStuff concept for a unified marketplace bringing gifts, cakes, event services, performers and experiences together with discovery and support.',
    fullDescription: [
      'Celebr is a unified marketplace designed to help people celebrate, appreciate and acknowledge others through gifts, cakes, event services, performers and experiences.',
      'Its ecosystem brings multiple celebration-related services together within one platform, with the intention of making discovery and coordination simpler for customers and providers.',
    ],
    status: 'concept',
    statusLabel: productStatusLabels.concept,
    featuresLabel: 'Conceptual platform features',
    features: [
      { title: 'One account', description: 'A single customer identity across celebration services.' },
      { title: 'Unified checkout', description: 'A shared purchase flow across participating providers.' },
      { title: 'Centralised support', description: 'One support experience for the marketplace.' },
      { title: 'Event discovery', description: 'Find events, performers and celebration services.' },
      { title: 'Ticketing', description: 'Event ticketing within the platform concept.' },
    ],
    categories: ['Gifts & Cakes', 'Event Planners', 'Performers', 'Events & Ticketing'],
    technologies: [],
    pricing: null,
    launchDate: null,
    websiteUrl: null,
    logo: null,
    coverImage: null,
    ctaText: 'Discuss Celebr',
  },
  {
    slug: 'school-management-system',
    name: 'School Management System',
    workingName: 'School Management System',
    category: 'Education Technology / SaaS',
    shortDescription:
      'A proposed platform for centralising school administration and academic processes.',
    metaDescription:
      'The TechStuff School Management System is a proposed platform for centralising school administration and academic processes. Capabilities are taking shape.',
    fullDescription: [
      'A proposed digital platform designed to support schools in managing their administrative and academic processes through centralised technology.',
      'The concept is still being shaped. The capabilities below describe potential product direction rather than confirmed, available functionality.',
    ],
    status: 'concept',
    statusLabel: productStatusLabels.concept,
    featuresLabel: 'Potential product capabilities',
    features: [
      { title: 'Student management' },
      { title: 'Academic administration' },
      { title: 'Attendance' },
      { title: 'Fee management' },
      { title: 'Reporting' },
      { title: 'Institutional communication' },
    ],
    technologies: [],
    pricing: null,
    launchDate: null,
    websiteUrl: null,
    logo: null,
    coverImage: null,
    ctaText: 'Discuss the platform',
  },
]

/** Add future product records here; the products page renders this collection automatically. */
export const futureProducts: Product[] = []

export function getProduct(slug: string | undefined) {
  return products.find((product) => product.slug === slug)
}
