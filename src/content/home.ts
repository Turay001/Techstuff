export const home = {
  meta: {
    title: 'TechStuff | Software, AI & IT Solutions in Sierra Leone',
    description:
      'TechStuff is a Sierra Leonean technology company delivering software, AI automation, IT services and practical technology education with our communities.',
  },
  hero: {
    eyebrow: 'TECHSTUFF // TECHNOLOGY COMPANY',
    title: 'SMART TOOLS.\nREAL IMPACT.',
    support: 'Practical technology, built with you.',
    description:
      'Software, AI, IT services, and practical tech education for people and businesses in Sierra Leone.',
    primary: { label: 'Explore our services', to: '/services' },
    secondary: { label: 'Discover our products', to: '/products' },
    tertiary: { label: 'Work with us', to: '/contact' },
  },
  purpose: {
    eyebrow: '01 // WHY TECHSTUFF',
    heading: 'Technology that solves real problems.',
    paragraphs: [
      'Founded in 2022 in Sierra Leone, TechStuff builds practical digital solutions, delivers reliable tech services, and helps people grow real technical skills.',
    ],
    points: [
      'Founded in 2022 at UNIMTECH',
      'Services, products & education',
      'Based in Freetown, Sierra Leone',
    ],
    cta: { label: 'About TechStuff', to: '/about' },
  },
  divisions: {
    eyebrow: '02 // WHAT WE DO',
    heading: 'Three ways we create impact.',
    intro: 'Services, products, and education — built around real needs.',
    items: [
      {
        id: 'services' as const,
        node: 'NODE 01',
        name: 'TechStuff Services',
        description: 'Technology services to help you build, improve, and maintain your digital systems.',
        bullets: [
          'Software & web development',
          'AI & automation',
          'IT support & computer services',
          'Networking & infrastructure',
        ],
        tags: ['Build', 'Connect', 'Advise'],
        to: '/services',
        cta: 'Explore services',
      },
      {
        id: 'products' as const,
        node: 'NODE 02',
        name: 'TechStuff Products',
        description: 'Practical products designed to simplify work and create value.',
        bullets: [
          'Celebr — celebration marketplace',
          'School Management System',
          'Future product development',
        ],
        tags: ['Products', 'Platforms', 'Marketplaces'],
        to: '/products',
        cta: 'View products',
      },
      {
        id: 'academy' as const,
        node: 'NODE 03',
        name: 'TechStuff Academy',
        description: 'Hands-on tech education that turns learning into real skills.',
        bullets: [
          'OS Installation MasterClass (main programme)',
          'AI literacy',
          'AI & workflow automation',
          'Web development, maintenance & networking',
        ],
        tags: ['Learn', 'Practise', 'Grow'],
        to: '/academy',
        cta: 'Explore Academy',
      },
    ],
  },
  offerings: {
    eyebrow: '03 // SERVICES',
    heading: 'Services built for real needs.',
    intro: 'Clear, practical support across six service areas.',
    cta: { label: 'View all services', to: '/services' },
  },
  products: {
    eyebrow: '04 // PRODUCTS & ACADEMY',
    heading: 'Built to be useful.',
    intro: 'Digital products and practical learning, made for real-world use.',
  },
  contact: {
    eyebrow: '05 // CONTACT',
    heading: "Let's build together.",
    description: 'Tell us what you need and we’ll help you take the next step.',
    primary: { label: 'Start a conversation', to: '/contact' },
    secondary: { label: 'Partner with us', to: '/partnerships' },
  },
} as const
