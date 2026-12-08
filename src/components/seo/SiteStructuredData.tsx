import { company } from '../../content/company'
import { useStructuredData } from '../../lib/seo'

/**
 * The organisation and website nodes that every route shares. Route-specific
 * nodes are added by their pages and merged into the same JSON-LD graph.
 */
export function SiteStructuredData() {
  useStructuredData('site', [
    {
      '@type': 'Organization',
      '@id': `${company.website}/#organization`,
      name: company.name,
      alternateName: company.educationDivision,
      url: `${company.website}/`,
      logo: `${company.website}/favicon.svg`,
      image: `${company.website}/og-image.png`,
      slogan: 'Smart Tools. Real Impact.',
      foundingDate: String(company.foundingYear),
      description: company.description,
      ...(company.email ? { email: company.email } : {}),
      address: {
        '@type': 'PostalAddress',
        addressLocality: company.location.city,
        addressCountry: 'SL',
      },
      areaServed: [
        { '@type': 'Country', name: company.location.country },
        { '@type': 'City', name: company.location.city },
      ],
      contactPoint: [
        {
          '@type': 'ContactPoint',
          telephone: company.phone.tel,
          ...(company.email ? { email: company.email } : {}),
          contactType: 'customer service',
          areaServed: 'SL',
          availableLanguage: ['en'],
        },
      ],
      knowsAbout: [
        'Software development',
        'Web development',
        'Artificial intelligence',
        'Business process automation',
        'IT support',
        'Computer networking',
        'Creative and digital services',
        'Technology consulting',
        'Technology education',
      ],
    },
    {
      '@type': 'WebSite',
      '@id': `${company.website}/#website`,
      url: `${company.website}/`,
      name: company.name,
      publisher: { '@id': `${company.website}/#organization` },
      inLanguage: 'en',
    },
  ])

  return null
}
