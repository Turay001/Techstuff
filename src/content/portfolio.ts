export type CaseStudy = {
  slug: string
  client: string
  title: string
  summary: string
  challenge: string
  approach: string
  outcome: string
  services: string[]
  technologies: string[]
  images: string[]
  links: { label: string; url: string }[]
}

/**
 * No verified TechStuff project case studies have been supplied.
 * The page deliberately shows an honest empty state and is ready for
 * records to be added here without rebuilding the page.
 */
export const portfolio = {
  intro:
    'We document work only when the client, scope and outcome can be verified. This page will hold real projects, case studies and client work as they are approved for publication.',
  caseStudies: [] as CaseStudy[],
  clientWork: [] as CaseStudy[],
  emptyState: {
    heading: 'Case studies are being documented.',
    body:
      'We share only verified project stories, clients, testimonials, statistics and certifications. When a project is approved for public release, its story will appear here.',
    note: 'If you are a current or past client and would like us to consider your work for a case study, we would be glad to hear from you.',
  },
  workTypes: [
    { title: 'Digital products', description: 'Websites, applications, platforms and custom software.' },
    { title: 'Automation', description: 'AI-enabled tools, chatbots and workflow improvement.' },
    { title: 'Technical operations', description: 'IT support, networking and infrastructure work.' },
    { title: 'Creative delivery', description: 'Brand, graphic and product design work.' },
    { title: 'Learning programmes', description: 'Practical training and capability-building initiatives.' },
  ],
}
