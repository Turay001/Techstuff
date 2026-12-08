export type ServiceStatus = 'enquiry' | 'available' | 'paused'

export type Service = {
  slug: string
  index: string
  name: string
  shortName: string
  summary: string
  description: string
  /** Search-snippet description kept to 120-160 characters. */
  metaDescription: string
  deliverables: string[]
  technologies: string[]
  outcomes: string[]
  audience: string
  status: ServiceStatus
  statusLabel: string
  statusNote: string
}

/**
 * Service availability has not been individually confirmed by the owner.
 * Each service therefore uses an honest enquiry-based status instead of
 * claiming confirmed operational availability.
 */
export const serviceStatusLabels: Record<ServiceStatus, string> = {
  enquiry: 'Scope on request',
  available: 'Available',
  paused: 'Paused',
}

export const services: Service[] = [
  {
    slug: 'software-web-development',
    index: '01',
    name: 'Software & Web Development',
    shortName: 'Software & Web',
    summary: 'Websites, web applications and custom software built around how your organisation actually works.',
    description:
      'We design and build digital products for the web, from business websites and institutional platforms to custom software and backend systems. Work is grounded in the problem being solved, with clear scope, testing and maintainable foundations.',
    metaDescription:
      'TechStuff designs and builds business websites, web applications, custom software and backend systems with clear scope, testing and maintainable foundations.',
    deliverables: [
      'Business and institutional websites',
      'Web applications and portals',
      'Custom business software',
      'Backend services and APIs',
      'Database design and integration',
      'Maintenance and improvement support',
    ],
    technologies: ['Modern web platforms', 'API integrations', 'Relational databases', 'Cloud or self-hosted deployment'],
    outcomes: [
      'A clear, credible digital presence',
      'Less manual work in core processes',
      'Systems that can grow with the organisation',
    ],
    audience: 'Businesses, institutions and teams that need a tailored digital product or platform.',
    status: 'enquiry',
    statusLabel: serviceStatusLabels.enquiry,
    statusNote: 'Engagement scope and current availability are confirmed on enquiry.',
  },
  {
    slug: 'ai-automation',
    index: '02',
    name: 'AI & Automation',
    shortName: 'AI & Automation',
    summary: 'Practical AI features, chatbots and workflow automation applied where they create real value.',
    description:
      'We explore where artificial intelligence and automation can remove repetitive work or improve how people get information. The focus is on useful, understandable systems — not technology for its own sake.',
    metaDescription:
      'TechStuff helps teams apply artificial intelligence and automation to real workflows, including chatbots, integrations and practical process automation.',
    deliverables: [
      'AI-powered chatbots and assistants',
      'Workflow and business process automation',
      'Intelligent digital systems',
      'AI integrations into existing tools',
      'Automation opportunity assessment',
    ],
    technologies: ['Chatbot interfaces', 'AI service integrations', 'Workflow orchestration', 'Structured business data'],
    outcomes: [
      'Faster responses to common requests',
      'Reduced repetitive administrative work',
      'More consistent digital processes',
    ],
    audience: 'Teams exploring practical automation or a first AI-enabled service.',
    status: 'enquiry',
    statusLabel: serviceStatusLabels.enquiry,
    statusNote: 'AI projects are scoped carefully around data, risk and the real workflow.',
  },
  {
    slug: 'it-support-computer-services',
    index: '03',
    name: 'IT Support & Computer Services',
    shortName: 'IT Support',
    summary: 'Hands-on computer repair, software installation, troubleshooting and everyday technical support.',
    description:
      'We help individuals and teams get their computers and everyday tools working reliably. Support can cover diagnosis, repair, operating system setup, software installation and practical advice on maintaining equipment.',
    metaDescription:
      'TechStuff provides computer diagnostics, repair, operating system and software installation, troubleshooting and practical day-to-day IT support.',
    deliverables: [
      'Computer diagnostics and repair',
      'Operating system installation',
      'Software installation and setup',
      'Hardware support',
      'IT troubleshooting',
      'Practical maintenance guidance',
    ],
    technologies: ['Windows environments', 'Linux environments', 'Common productivity software', 'PC hardware diagnostics'],
    outcomes: [
      'Working equipment with less downtime',
      'Cleaner, more reliable system setups',
      'Clear next steps when hardware is failing',
    ],
    audience: 'Individuals and organisations that need dependable day-to-day technical support.',
    status: 'enquiry',
    statusLabel: serviceStatusLabels.enquiry,
    statusNote: 'Service scope and current capacity are confirmed on enquiry.',
  },
  {
    slug: 'networking-infrastructure',
    index: '04',
    name: 'Networking & Infrastructure',
    shortName: 'Networking',
    summary: 'Network installation, configuration and support for offices and growing operations.',
    description:
      'We plan and support the connectivity foundations that offices and institutions depend on. This includes network setup, configuration, troubleshooting and practical infrastructure guidance.',
    metaDescription:
      'TechStuff plans, installs, configures and troubleshoots office and institutional networks, connectivity and infrastructure that keeps teams online.',
    deliverables: [
      'Network installation',
      'Network configuration',
      'Connectivity troubleshooting',
      'Office and institutional infrastructure support',
      'Infrastructure planning advice',
    ],
    technologies: ['Local area networking', 'Routers and access points', 'Cabling and connectivity', 'Network troubleshooting tools'],
    outcomes: [
      'More reliable day-to-day connectivity',
      'Clearer network setup and documentation',
      'Faster identification of connectivity problems',
    ],
    audience: 'Offices, institutions and growing operations that depend on stable connectivity.',
    status: 'enquiry',
    statusLabel: serviceStatusLabels.enquiry,
    statusNote: 'Site requirements and availability are confirmed after an initial discussion.',
  },
  {
    slug: 'creative-digital-services',
    index: '05',
    name: 'Creative & Digital Services',
    shortName: 'Creative & Digital',
    summary: 'Graphic design, branding and digital communication materials with a clear purpose.',
    description:
      'We create visual and digital materials that help organisations communicate clearly. Work can range from brand and graphic design to product design and the digital assets needed to present a business well.',
    metaDescription:
      'TechStuff creates graphic design, brand identity, product and interface design, and digital materials that help organisations present themselves clearly.',
    deliverables: [
      'Graphic design',
      'Brand and visual identity support',
      'Product and interface design',
      'Digital communication materials',
      'Design support for digital products',
    ],
    technologies: ['Visual design systems', 'Brand applications', 'Interface design', 'Digital publishing'],
    outcomes: [
      'A more consistent visual identity',
      'Clearer communication with customers',
      'Design assets that support digital products',
    ],
    audience: 'Businesses and institutions that need clear, professional digital presentation.',
    status: 'enquiry',
    statusLabel: serviceStatusLabels.enquiry,
    statusNote: 'Creative scope and delivery timelines are agreed per project.',
  },
  {
    slug: 'technology-consulting',
    index: '06',
    name: 'Technology Consulting',
    shortName: 'Consulting',
    summary: 'Practical advice on technology choices, digital transformation and implementation.',
    description:
      'We help organisations make sense of technology decisions. This can include reviewing current tools, recommending a practical direction, planning digital transformation work or supporting the technical implementation of a decision.',
    metaDescription:
      'TechStuff helps organisations review their tools, plan digital transformation and choose a practical technology direction, with support through implementation.',
    deliverables: [
      'Technology recommendations',
      'Digital transformation planning',
      'Technical implementation support',
      'Technology strategy and roadmapping',
      'Systems and tooling review',
    ],
    technologies: ['Technology assessment', 'Process mapping', 'Implementation planning', 'Systems integration'],
    outcomes: [
      'Clearer technology decisions',
      'A practical route from idea to implementation',
      'Less risk of investing in the wrong tool',
    ],
    audience: 'Leaders and teams that need an independent, practical technology perspective.',
    status: 'enquiry',
    statusLabel: serviceStatusLabels.enquiry,
    statusNote: 'Consulting availability is confirmed after an initial conversation.',
  },
]

export function getService(slug: string | undefined) {
  return services.find((service) => service.slug === slug)
}
