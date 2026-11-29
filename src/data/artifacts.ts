export type ArtifactCapability = {
  label: string
}

export type ArtifactDef = {
  id: 'intelligence' | 'interfaces' | 'infrastructure'
  node: string
  name: string
  description: string
  capabilities: string[]
  technologies: string[]
}

export const artifacts: ArtifactDef[] = [
  {
    id: 'intelligence',
    node: 'NODE 01',
    name: 'INTELLIGENCE',
    description:
      'Intelligent systems that turn information into actionable capabilities.',
    capabilities: [
      'AI-powered applications',
      'Chatbots and assistants',
      'Data processing and insight',
      'Workflow automation',
      'Computer vision and integrations',
    ],
    technologies: ['Python', 'LLMs', 'APIs', 'Data Pipelines', 'Automation'],
  },
  {
    id: 'interfaces',
    node: 'NODE 02',
    name: 'INTERFACES',
    description:
      'Digital products and interfaces engineered around people, performance, and purpose.',
    capabilities: [
      'Web applications and platforms',
      'Mobile and cross-platform apps',
      'UI/UX engineering',
      'E-commerce and custom software',
      'Creative and digital design services',
    ],
    technologies: ['React', 'TypeScript', 'Design Systems', 'Performance', 'Accessibility'],
  },
  {
    id: 'infrastructure',
    node: 'NODE 03',
    name: 'INFRASTRUCTURE',
    description:
      'Reliable technological foundations that connect systems, devices, and operations.',
    capabilities: [
      'Networking and IT infrastructure',
      'Hardware repair and technical support',
      'Systems integration',
      'Business automation',
      'Technical training and enablement',
    ],
    technologies: ['Networks', 'Hardware', 'Cloud', 'Support', 'Operations'],
  },
]
