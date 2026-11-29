export type CapabilityItem = {
  label: string
  detail: string
}

export type CapabilityColumn = {
  index: string
  title: string
  items: CapabilityItem[]
}

export const capabilities: CapabilityColumn[] = [
  {
    index: '01',
    title: 'SYSTEMS',
    items: [
      { label: 'Software architecture', detail: 'Structured systems designed for growth and reliability.' },
      { label: 'Backend engineering', detail: 'Secure services and APIs that power products.' },
      { label: 'APIs and integrations', detail: 'Connecting tools, data, and business workflows.' },
      { label: 'Database systems', detail: 'Organized data storage built for accuracy and speed.' },
      { label: 'Infrastructure and networking', detail: 'Stable networks and foundations for operations.' },
    ],
  },
  {
    index: '02',
    title: 'INTERFACES',
    items: [
      { label: 'Web development', detail: 'Fast, clear websites and web applications.' },
      { label: 'Mobile development', detail: 'Useful mobile experiences for people on the move.' },
      { label: 'UI/UX engineering', detail: 'Interfaces designed around clarity and usability.' },
      { label: 'Digital platforms', detail: 'Custom platforms for commerce, content, and operations.' },
      { label: 'Creative and design services', detail: 'Visual design that supports the product and brand.' },
    ],
  },
  {
    index: '03',
    title: 'INTELLIGENCE',
    items: [
      { label: 'AI solutions', detail: 'Practical AI features that solve real problems.' },
      { label: 'Intelligent automation', detail: 'Reduce repetitive work with reliable workflows.' },
      { label: 'Chatbot development', detail: 'Assistants that help users and teams respond faster.' },
      { label: 'Data solutions', detail: 'Turn raw information into useful insight.' },
      { label: 'Technical training', detail: 'Hands-on learning for teams and individuals.' },
    ],
  },
]
