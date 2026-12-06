import { home } from '../content/home'

export type ArtifactId = (typeof home.divisions.items)[number]['id']

export type ArtifactCapability = {
  label: string
  to?: string
}

export type ArtifactDef = {
  id: ArtifactId
  node: string
  name: string
  description: string
  capabilities: ArtifactCapability[]
  technologies: string[]
  links: { label: string; to: string }[]
}

const capabilityLinks: Record<ArtifactId, Record<string, string>> = {
  services: {
    'Software & web development': '/services/software-web-development',
    'AI & automation': '/services/ai-automation',
    'IT support & computer services': '/services/it-support-computer-services',
    'Networking & infrastructure': '/services/networking-infrastructure',
    'Creative & digital services': '/services/creative-digital-services',
    'Technology consulting': '/services/technology-consulting',
  },
  products: {
    'Celebr — celebration marketplace': '/products/celebr',
    'School Management System': '/products/school-management-system',
    'Future product development': '/products',
  },
  academy: {
    'OS Installation MasterClass (main programme)': '/academy/os-installation-masterclass',
    'AI literacy': '/academy/ai-literacy',
    'AI & workflow automation': '/academy/ai-workflow-automation-masterclass',
    'Web development, maintenance & networking': '/academy',
  },
}

export const artifacts: ArtifactDef[] = home.divisions.items.map((item) => ({
  id: item.id,
  node: item.node,
  name: item.name,
  description: item.description,
  capabilities: item.bullets.map((label) => ({
    label,
    to: capabilityLinks[item.id][label],
  })),
  technologies: [...item.tags],
  links: [
    { label: item.cta, to: item.to },
    { label: item.id === 'academy' ? 'Contact the Academy' : 'Start a conversation', to: '/contact' },
  ],
}))
