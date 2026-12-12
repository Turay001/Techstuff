import { services } from './services'
import { products } from './products'
import { academy } from './academy'

export type NavChild = { label: string; to: string; note?: string }
export type NavItem = { label: string; to: string; children?: NavChild[] }

export const mainNav: NavItem[] = [
  { label: 'About', to: '/about' },
  {
    label: 'Services',
    to: '/services',
    children: [
      { label: 'All Services', to: '/services' },
      ...services.map((s) => ({ label: s.shortName, to: `/services/${s.slug}` })),
      { label: 'Request a Service', to: '/request-service' },
    ],
  },
  {
    label: 'Products',
    to: '/products',
    children: [
      { label: 'All Products', to: '/products' },
      ...products.map((p) => ({ label: p.name, to: `/products/${p.slug}` })),
      { label: 'AI Agent', to: '/ai' },
      { label: 'Request a Product', to: '/request-product' },
    ],
  },
  {
    label: 'Academy',
    to: '/academy',
    children: [
      { label: 'All Programmes', to: '/academy' },
      ...academy.courses.map((c) => ({ label: c.name, to: `/academy/${c.slug}` })),
    ],
  },
  { label: 'Portfolio', to: '/portfolio' },
  {
    label: 'Partnerships',
    to: '/partnerships',
    children: [
      { label: 'Partnerships', to: '/partnerships' },
      { label: 'Partner enquiry', to: '/partnerships/enquiry' },
    ],
  },
  {
    label: 'Contact',
    to: '/contact',
    children: [
      { label: 'Contact us', to: '/contact' },
      { label: 'FAQ', to: '/faq' },
    ],
  },
]

export const legalNav = [
  { label: 'Privacy', to: '/privacy' },
  { label: 'Terms', to: '/terms' },
  { label: 'Accessibility', to: '/accessibility' },
  { label: 'FAQ', to: '/faq' },
] as const

export const organizationLinks = [
  { label: 'About TechStuff', to: '/about' },
  { label: 'Services', to: '/services' },
  { label: 'Products', to: '/products' },
  { label: 'AI Agent', to: '/ai' },
  { label: 'Request a Product', to: '/request-product' },
  { label: 'TechStuff Academy', to: '/academy' },
  { label: 'Portfolio', to: '/portfolio' },
  { label: 'Partnerships', to: '/partnerships' },
  { label: 'Contact', to: '/contact' },
] as const

export const stages = [
  { id: 'core', index: '00', label: 'CORE' },
  { id: 'identity', index: '01', label: 'PURPOSE' },
  { id: 'divisions', index: '02', label: 'DIVISIONS' },
  { id: 'directory', index: '03', label: 'OFFERINGS' },
  { id: 'contact', index: '04', label: 'CONTACT' },
] as const

export type StageId = (typeof stages)[number]['id']
