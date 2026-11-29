export type ArtifactDef = {
  id: 'build' | 'connect' | 'equip'
  node: string
  name: string
  description: string
  capabilities: string[]
  technologies: string[]
  links: { label: string; to: string }[]
}

export const artifacts: ArtifactDef[] = [
  {
    id: 'build',
    node: 'NODE 01',
    name: 'BUILD',
    description: 'Software, digital products, and creative design built for real use.',
    capabilities: [
      'Software development',
      'Web and mobile applications',
      'UI/UX and digital design',
      'Custom business tools',
    ],
    technologies: ['Software', 'Design', 'Web', 'Mobile'],
    links: [
      { label: 'Software Development', to: '/divisions/software-development' },
      { label: 'Creative & Design', to: '/divisions/creative-design' },
    ],
  },
  {
    id: 'connect',
    node: 'NODE 02',
    name: 'CONNECT',
    description: 'Networks, infrastructure, and technical support that keep operations running.',
    capabilities: [
      'Networking and IT infrastructure',
      'Hardware repair and support',
      'Systems integration',
      'Technical troubleshooting',
    ],
    technologies: ['Networks', 'Hardware', 'Support', 'Infrastructure'],
    links: [
      { label: 'Networking & IT Infrastructure', to: '/divisions/networking-it-infrastructure' },
      { label: 'Hardware Repair & Support', to: '/divisions/hardware-repair' },
    ],
  },
  {
    id: 'equip',
    node: 'NODE 03',
    name: 'EQUIP & TEACH',
    description: 'Retail technology and practical training that build capability.',
    capabilities: [
      'Technology retail',
      'Product guidance',
      'Technical training',
      'Hands-on skill building',
    ],
    technologies: ['Retail', 'Training', 'Products', 'Skills'],
    links: [
      { label: 'Retail', to: '/divisions/retail' },
      { label: 'Technical Training', to: '/divisions/technical-training' },
    ],
  },
]
