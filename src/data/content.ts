export type SocialLink = {
  label: string
  url: string
}

export type ServiceLine = {
  title: string
  description: string
  forWho: string
}

export type Content = {
  brand: {
    name: string
    tagline: string
    descriptor: string
    oneLiner: string
  }
  about: {
    founded: string
    location: string
    focus: string
    note: string
  }
  contact: {
    email: string
    mailSubject: string
    cta: string
    heading: string
    copy: string
  }
  social: SocialLink[]
  manifesto: {
    headline: string
    support: string
    proofPoints: string[]
  }
  hero: {
    label: string
    title: string
    sub: string
  }
  studio: {
    heading: string
    intro: string
    serviceLines: ServiceLine[]
    engage: string[]
  }
}

const envEmail = import.meta.env.VITE_CONTACT_EMAIL?.trim()

export const content: Content = {
  brand: {
    name: 'TECHSTUFF',
    tagline: 'SMART TOOLS. REAL IMPACT.',
    descriptor: 'DIGITAL STUDIO',
    oneLiner:
      'A Freetown-based technology company building software, networks, and digital products for real-world needs.',
  },
  about: {
    // Owner verification pending for factual details below.
    founded: 'Founded 2022',
    location: 'Based in Freetown, Sierra Leone',
    focus: 'Software, infrastructure, intelligent systems, technical training, and creative services.',
    note: 'Factual company details should be confirmed by the owner before public launch.',
  },
  contact: {
    // UNVERIFIED: default email is a config placeholder pending owner verification.
    // Override with VITE_CONTACT_EMAIL in production.
    email: envEmail || 'hello@techstuff.io',
    mailSubject: 'TechStuff project inquiry',
    cta: 'INITIATE TRANSMISSION',
    heading: "LET'S BUILD WHAT'S NEXT.",
    copy:
      "Have an ambitious idea, a complex problem, or a system that needs engineering? Let's make it real.",
  },
  social: [],
  manifesto: {
    headline: 'WE ENGINEER WHAT COMES NEXT.',
    support:
      'We build practical technology with clarity, craft, and engineering discipline.',
    proofPoints: [
      'Founded 2022 — owner verification pending.',
      'Based in Freetown, Sierra Leone — owner verification pending.',
      'Software, networking, hardware, training, and creative services.',
    ],
  },
  hero: {
    label: 'TECHSTUFF® // DIGITAL STUDIO',
    title: 'SMART TOOLS.\nREAL IMPACT.',
    sub: 'Engineering-driven technology for ambitious teams and real operations.',
  },
  studio: {
    heading: 'STUDIO',
    intro:
      'TechStuff designs, builds, and supports practical technology systems — from software and networks to training and creative delivery.',
    serviceLines: [
      {
        title: 'Software Development',
        description: 'Custom web, mobile, and business software built for reliable everyday use.',
        forWho: 'For businesses and teams needing tailored digital tools.',
      },
      {
        title: 'Networking & IT Infrastructure',
        description: 'Network setup, infrastructure planning, and dependable technical foundations.',
        forWho: 'For offices, organizations, and growing operations.',
      },
      {
        title: 'Hardware Repair & Support',
        description: 'Device repair, troubleshooting, and hands-on technical support.',
        forWho: 'For individuals and teams who need equipment working reliably.',
      },
      {
        title: 'AI & Automation',
        description: 'Intelligent tools, chatbots, and workflow automation where they create real value.',
        forWho: 'For teams looking to reduce manual work and improve decisions.',
      },
      {
        title: 'Technical Training',
        description: 'Practical training that helps people use, manage, and build technology confidently.',
        forWho: 'For students, staff, and organizations building capability.',
      },
      {
        title: 'Creative & Design Services',
        description: 'Digital design and brand-facing creative work grounded in clarity and purpose.',
        forWho: 'For businesses needing clear, professional digital presentation.',
      },
    ],
    engage: [
      'Share your goal, problem, or system requirements.',
      'We scope the right technical approach and delivery plan.',
      'We build, test, and support the solution with you.',
    ],
  },
}

export const stages = [
  { id: 'core', index: '00', label: 'CORE' },
  { id: 'manifesto', index: '01', label: 'MANIFESTO' },
  { id: 'artifacts', index: '02', label: 'ARTIFACTS' },
  { id: 'capabilities', index: '03', label: 'CAPABILITIES' },
  { id: 'contact', index: '04', label: 'CONTACT' },
  { id: 'studio', index: '05', label: 'STUDIO' },
] as const

export type StageId = (typeof stages)[number]['id']
