export type CapabilityColumn = {
  index: string
  title: string
  items: string[]
}

export const capabilities: CapabilityColumn[] = [
  {
    index: '01',
    title: 'SYSTEMS',
    items: [
      'Software architecture',
      'Backend engineering',
      'APIs and integrations',
      'Database systems',
      'Infrastructure and networking',
    ],
  },
  {
    index: '02',
    title: 'INTERFACES',
    items: [
      'Web development',
      'Mobile development',
      'UI/UX engineering',
      'Digital platforms',
      'Creative and design services',
    ],
  },
  {
    index: '03',
    title: 'INTELLIGENCE',
    items: [
      'AI solutions',
      'Intelligent automation',
      'Chatbot development',
      'Data solutions',
      'Technical training and enablement',
    ],
  },
]
