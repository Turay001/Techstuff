export const home = {
  meta: {
    title: 'TechStuff | Software Development, AI & Digital Solutions in Sierra Leone',
    description:
      'TechStuff is a Sierra Leonean technology company delivering software development, AI automation, IT services and practical technology education with and for our communities.',
  },
  hero: {
    eyebrow: 'TECHSTUFF // TECHNOLOGY COMPANY',
    title: 'SMART TOOLS.\nREAL IMPACT.',
    support: 'Together, we build technology that solves real problems.',
    description:
      'From software development and AI-powered solutions to IT services and practical technology education, we work alongside individuals, businesses and institutions to turn ideas into meaningful digital solutions.',
    primary: { label: 'Explore our services', to: '/services' },
    secondary: { label: 'Discover our products', to: '/products' },
    tertiary: { label: 'Work with us', to: '/contact' },
  },
  purpose: {
    eyebrow: '01 // Technology with purpose',
    heading: 'Technology with purpose, built together.',
    paragraphs: [
      'At TechStuff, we believe technology should do more than look impressive. It should solve real problems, simplify everyday processes and open up opportunities for our people and communities.',
      'Founded in 2022 in Sierra Leone, TechStuff is a technology startup focused on building practical digital solutions, delivering dependable technology services and growing technical capability together.',
      'By combining software engineering, creativity and problem-solving, we work to address real-world challenges and contribute to our shared progress.',
    ],
    points: [
      'Founded in 2022 at UNIMTECH, Sierra Leone',
      'Services, products and technology education',
      'Based in Freetown, serving communities near and beyond',
    ],
    cta: { label: 'Learn about TechStuff', to: '/about' },
  },
  divisions: {
    eyebrow: '02 // Three divisions',
    heading: 'One company. Three ways we create impact together.',
    intro:
      'TechStuff Services, TechStuff Products and TechStuff Academy are connected by the same purpose: making useful technology practical, accessible and valuable for everyone we serve.',
    items: [
      {
        id: 'services' as const,
        node: 'NODE 01',
        name: 'TechStuff Services',
        description:
          'Practical technology services that support individuals, businesses and institutions as they build, improve and maintain their digital capabilities.',
        bullets: [
          'Software & web development',
          'AI & automation',
          'IT support & computer services',
          'Networking & infrastructure',
          'Creative & digital services',
          'Technology consulting',
        ],
        tags: ['Build', 'Connect', 'Advise'],
        to: '/services',
        cta: 'Explore our services',
      },
      {
        id: 'products' as const,
        node: 'NODE 02',
        name: 'TechStuff Products',
        description:
          'Ideas shaped into products that simplify processes, improve experiences and create value for the communities we serve.',
        bullets: [
          'Celebr — celebration marketplace',
          'School Management System',
          'Future product development',
        ],
        tags: ['Products', 'Platforms', 'Marketplaces'],
        to: '/products',
        cta: 'Discover our products',
      },
      {
        id: 'academy' as const,
        node: 'NODE 03',
        name: 'TechStuff Academy',
        description:
          'Practical, accessible technology education that bridges the gap between theory and real-world technical application, so we can grow our skills together.',
        bullets: [
          'OS Installation MasterClass (main programme)',
          'AI literacy',
          'AI & workflow automation',
          'Web development, maintenance & networking',
        ],
        tags: ['Learn', 'Practise', 'Grow'],
        to: '/academy',
        cta: 'Explore TechStuff Academy',
      },
    ],
  },
  offerings: {
    eyebrow: '03 // Services',
    heading: 'Technology services that help us move forward together.',
    intro:
      'Six connected service areas. Scope and current availability are confirmed per engagement, and we share only confirmed pricing or delivery details.',
    cta: { label: 'View the full service catalogue', to: '/services' },
  },
  products: {
    eyebrow: '04 // Products & Academy',
    heading: 'Ideas shaped into products. Skills built for our shared future.',
    intro:
      'We turn practical challenges into digital products and make useful technology skills more accessible through TechStuff Academy, so more people can learn, build and thrive.',
  },
  contact: {
    eyebrow: '05 // Contact',
    heading: "Let's build what's next, together.",
    description:
      'Share your goal, a system that needs attention, or a skill you want to build. Together, we can find the right next step.',
    primary: { label: 'Start a conversation', to: '/contact' },
    secondary: { label: 'Partner with TechStuff', to: '/partnerships' },
  },
} as const
