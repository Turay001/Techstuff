import { company } from './company'

export type Value = {
  name: string
  description: string
}

export type ApproachStep = {
  index: string
  title: string
  description: string
}

export const about = {
  intro: company.shortDescription,
  story: {
    eyebrow: 'Our story',
    heading: 'Started at UNIMTECH. Built for real-world problems, together.',
    lead:
      'TechStuff began in 2022 at the University of Management and Technology in Sierra Leone.',
    paragraphs: [
      'What started as an initiative among technology-minded individuals grew into a shared ambition: to build practical digital solutions, provide dependable technology services and promote technical skills development.',
      'Today, we are pursuing opportunities across software development, artificial intelligence, automation, IT services and technology education, with a focus on impact that people and communities can feel.',
      'Our journey is guided by a simple belief: when we build useful technology together, we can solve real problems and create meaningful progress for everyone.',
    ],
  },
  mission: {
    heading: 'Mission',
    statement:
      'To develop practical digital solutions, deliver valuable technology services and make useful technology more accessible to individuals, businesses and institutions across our communities.',
  },
  vision: {
    heading: 'Vision',
    statement:
      'To become a leading technology company originating from Sierra Leone, recognised for innovation, practical problem-solving and meaningful digital impact that we create together.',
  },
  values: [
    { name: 'Innovation', description: 'Continuously exploring better ways to solve problems together.' },
    { name: 'Practicality', description: 'Building solutions that address real needs in our communities.' },
    { name: 'Integrity', description: 'Working with honesty, accountability and respect.' },
    { name: 'Collaboration', description: 'Achieving more through shared expertise and shared effort.' },
    { name: 'Excellence', description: 'Maintaining high standards in our work.' },
    { name: 'Impact', description: 'Measuring success by the value we create.' },
  ] satisfies Value[],
  approach: [
    {
      index: '01',
      title: 'Understand the problem',
      description:
        'We start with the real need, the people affected and the constraints that matter — not with a preferred technology.',
    },
    {
      index: '02',
      title: 'Design the right approach',
      description:
        'We scope a practical solution, define what success looks like and agree how the work will be delivered.',
    },
    {
      index: '03',
      title: 'Build, test and support',
      description:
        'We develop, test and improve the solution with the people who will use it, then provide clear support and handover.',
    },
  ] satisfies ApproachStep[],
  facts: [
    { label: 'Founded', value: String(company.foundingYear) },
    { label: 'Origin', value: company.origin },
    { label: 'Location', value: company.location.display },
    { label: 'Team size', value: '9 (awaiting confirmation)' },
  ],
  valuesNote: 'Mission, vision and values are editable in src/content/about.ts.',
}
