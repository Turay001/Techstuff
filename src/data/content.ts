export type SocialLink = {
  label: string
  url: string
}

export type Content = {
  brand: {
    name: string
    tagline: string
    descriptor: string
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
  }
  hero: {
    label: string
    title: string
    sub: string
  }
}

const envEmail = import.meta.env.VITE_CONTACT_EMAIL?.trim()

export const content: Content = {
  brand: {
    name: 'TECHSTUFF',
    tagline: 'SMART TOOLS. REAL IMPACT.',
    descriptor: 'DIGITAL STUDIO',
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
  // Only verified social URLs should be added here or via env/config.
  social: [],
  manifesto: {
    headline: 'WE ENGINEER WHAT COMES NEXT.',
    support:
      'We build foundational software, intelligent systems, and digital experiences that transform ambitious ideas into practical realities.',
  },
  hero: {
    label: 'TECHSTUFF® // DIGITAL STUDIO',
    title: 'SMART TOOLS.\nREAL IMPACT.',
    sub: 'Engineering-driven technology for software, systems, and intelligent digital products.',
  },
}

export const stages = [
  { id: 'core', index: '00', label: 'CORE' },
  { id: 'manifesto', index: '01', label: 'MANIFESTO' },
  { id: 'artifacts', index: '02', label: 'ARTIFACTS' },
  { id: 'capabilities', index: '03', label: 'CAPABILITIES' },
  { id: 'contact', index: '04', label: 'CONTACT' },
] as const

export type StageId = (typeof stages)[number]['id']
