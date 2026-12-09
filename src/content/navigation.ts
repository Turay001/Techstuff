export const mainNav = [
  { label: 'About', to: '/about' },
  { label: 'Services', to: '/services' },
  { label: 'Products', to: '/products' },
  { label: 'Request a Product', to: '/request-product' },
  { label: 'Academy', to: '/academy' },
  { label: 'Portfolio', to: '/portfolio' },
  { label: 'Partnerships', to: '/partnerships' },
  { label: 'Contact', to: '/contact' },
] as const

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
