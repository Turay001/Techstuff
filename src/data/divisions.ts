export type Division = {
  slug: string
  name: string
  summary: string
  who: string
  services: string[]
}

export const divisions: Division[] = [
  {
    slug: 'software-development',
    name: 'Software Development',
    summary: 'Custom web, mobile, and business software built for reliable everyday use.',
    who: 'Businesses and teams needing tailored digital tools.',
    services: ['Web applications', 'Mobile apps', 'Custom business software', 'APIs and integrations', 'Maintenance and support'],
  },
  {
    slug: 'networking-it-infrastructure',
    name: 'Networking & IT Infrastructure',
    summary: 'Network setup, infrastructure planning, and dependable technical foundations.',
    who: 'Offices, organizations, and growing operations.',
    services: ['Network setup', 'IT infrastructure planning', 'Systems integration', 'Technical support', 'Infrastructure maintenance'],
  },
  {
    slug: 'hardware-repair',
    name: 'Hardware Repair & Support',
    summary: 'Device repair, troubleshooting, and hands-on technical support.',
    who: 'Individuals and teams who need equipment working reliably.',
    services: ['Device diagnostics', 'Hardware repair', 'Troubleshooting', 'Technical support', 'Maintenance advice'],
  },
  {
    slug: 'technical-training',
    name: 'Technical Training',
    summary: 'Practical training that helps people use, manage, and build technology confidently.',
    who: 'Students, staff, and organizations building capability.',
    services: ['Digital skills training', 'Technical workshops', 'Team enablement', 'Practical learning programs', 'Technology guidance'],
  },
  {
    slug: 'creative-design',
    name: 'Creative & Design Services',
    summary: 'Digital design and brand-facing creative work grounded in clarity and purpose.',
    who: 'Businesses needing clear, professional digital presentation.',
    services: ['UI/UX design', 'Brand and digital design', 'Creative assets', 'Design support for products', 'Visual communication'],
  },
  {
    slug: 'retail',
    name: 'Retail',
    summary: 'Technology products and retail offerings for everyday needs.',
    who: 'Customers looking for reliable technology products and accessories.',
    services: ['Technology products', 'Accessories', 'Product guidance', 'Retail support', 'Availability details pending owner verification'],
  },
]
