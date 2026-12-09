import catalog from '../../shared/product-request.json'

export type CatalogueOption = {
  id: string
  label: string
}

export type ContextField = {
  id: string
  label: string
  placeholder?: string
  hint?: string
  options?: readonly string[]
}

export type ContextGroup = {
  id: string
  label: string
  intro: string
  fields: readonly ContextField[]
}

export const requestCategories = catalog.categories as CatalogueOption[]
export const requestConditions = catalog.conditions as CatalogueOption[]
export const requestTimelines = catalog.timelines as CatalogueOption[]
export const requestContactPreferences = catalog.contactPreferences as CatalogueOption[]
export const requestStatuses = catalog.statuses as CatalogueOption[]
export const requestCurrencies = catalog.currencies as (CatalogueOption & { name: string })[]
export const attachmentConfig = catalog.attachments

export const categoryLabel = (id: string) =>
  requestCategories.find((item) => item.id === id)?.label ?? id

export const optionLabel = (items: readonly CatalogueOption[], id: string | null | undefined) =>
  id ? (items.find((item) => item.id === id)?.label ?? id) : '—'

export const statusLabel = (id: string) =>
  requestStatuses.find((item) => item.id === id)?.label ?? id

/**
 * Optional, category-specific questions. They are progressive disclosure:
 * clients can submit without filling any of them.
 */
export const contextualGroups: Record<string, ContextGroup> = {
  'computers-laptops': {
    id: 'computers-laptops',
    label: 'Laptop or computer details',
    intro: 'Share what you know. Leave anything you are unsure about blank.',
    fields: [
      { id: 'ram', label: 'Memory (RAM)', placeholder: 'e.g. 16GB' },
      { id: 'storage', label: 'Storage', placeholder: 'e.g. 512GB SSD' },
      { id: 'processor', label: 'Processor', placeholder: 'e.g. Intel Core i5, Apple M2' },
      { id: 'screen_size', label: 'Screen size', placeholder: 'e.g. 14 inches' },
      { id: 'graphics', label: 'Graphics requirements', placeholder: 'e.g. dedicated graphics for design' },
      { id: 'usage', label: 'Main use', placeholder: 'e.g. programming, school, accounting' },
    ],
  },
  'phones-tablets': {
    id: 'phones-tablets',
    label: 'Phone or tablet details',
    intro: 'Optional details that help us match the right device.',
    fields: [
      { id: 'storage', label: 'Storage capacity', placeholder: 'e.g. 128GB' },
      { id: 'ram', label: 'Memory (RAM)', placeholder: 'e.g. 8GB' },
      { id: 'camera', label: 'Camera preference', placeholder: 'e.g. strong rear camera' },
      { id: 'screen_size', label: 'Screen size', placeholder: 'e.g. 6.5 inches' },
      { id: 'network', label: 'Network', placeholder: 'e.g. 4G or 5G' },
    ],
  },
  'computer-accessories': {
    id: 'computer-accessories',
    label: 'Accessory details',
    intro: 'Tell us what the accessory will be used with.',
    fields: [
      { id: 'accessory_type', label: 'Accessory type', placeholder: 'e.g. keyboard, docking station, monitor' },
      { id: 'compatibility', label: 'Compatibility', placeholder: 'e.g. works with a Dell Latitude 5440' },
      { id: 'connection', label: 'Connection', placeholder: 'e.g. USB-C, Bluetooth, HDMI' },
    ],
  },
  'networking-equipment': {
    id: 'networking-equipment',
    label: 'Networking details',
    intro: 'A few optional details about the site and network.',
    fields: [
      { id: 'device_type', label: 'Device type', placeholder: 'e.g. router, switch, access point' },
      { id: 'ports', label: 'Number of ports', placeholder: 'e.g. 8 or 24' },
      { id: 'network_speed', label: 'Network speed', placeholder: 'e.g. gigabit, 10GbE' },
      { id: 'coverage', label: 'Coverage requirements', placeholder: 'e.g. two floors, outdoor area' },
      { id: 'users', label: 'Approximate users', placeholder: 'e.g. 20 staff and visitors' },
    ],
  },
  'storage-devices': {
    id: 'storage-devices',
    label: 'Storage details',
    intro: 'Optional capacity and compatibility details.',
    fields: [
      { id: 'capacity', label: 'Capacity', placeholder: 'e.g. 2TB' },
      { id: 'storage_type', label: 'Storage type', placeholder: 'e.g. external SSD, NAS, memory card' },
      { id: 'interface', label: 'Interface', placeholder: 'e.g. USB-C, NVMe, SATA' },
      { id: 'form_factor', label: 'Form factor', placeholder: 'e.g. portable, desktop, rack-mounted' },
    ],
  },
  'printers-office': {
    id: 'printers-office',
    label: 'Printer or office equipment details',
    intro: 'Optional details about printing needs and volume.',
    fields: [
      { id: 'device_type', label: 'Equipment type', placeholder: 'e.g. laser printer, scanner, shredder' },
      { id: 'connectivity', label: 'Connectivity', placeholder: 'e.g. Wi-Fi, USB, network' },
      { id: 'colour', label: 'Colour or mono', options: ['Colour', 'Monochrome', 'No preference'] },
      { id: 'volume', label: 'Monthly volume', placeholder: 'e.g. 1,000 pages' },
    ],
  },
  electronics: {
    id: 'electronics',
    label: 'Electronics details',
    intro: 'Optional context for the device or system.',
    fields: [
      { id: 'use_case', label: 'Main use', placeholder: 'e.g. home entertainment, security, power backup' },
      { id: 'power', label: 'Power requirements', placeholder: 'e.g. solar, battery, mains' },
      { id: 'size', label: 'Size or capacity', placeholder: 'e.g. 55-inch display, 1kVA inverter' },
    ],
  },
  'software-digital': {
    id: 'software-digital',
    label: 'Software details',
    intro: 'Optional information about licensing and use.',
    fields: [
      { id: 'platform', label: 'Platform', placeholder: 'e.g. Windows, macOS, web' },
      { id: 'licence_type', label: 'Licence type', placeholder: 'e.g. one-off, annual subscription' },
      { id: 'users', label: 'Number of users', placeholder: 'e.g. 5' },
      { id: 'integration', label: 'Integration needs', placeholder: 'e.g. must work with existing accounting software' },
    ],
  },
  'computer-components': {
    id: 'computer-components',
    label: 'Component details',
    intro: 'Optional compatibility details for the component.',
    fields: [
      { id: 'component_type', label: 'Component type', placeholder: 'e.g. graphics card, motherboard, power supply' },
      { id: 'compatibility', label: 'Compatibility', placeholder: 'e.g. model of the existing computer' },
      { id: 'capacity', label: 'Capacity or rating', placeholder: 'e.g. 750W, 32GB' },
    ],
  },
}

export const requestProduct = {
  meta: {
    title: 'Request a Product | TechStuff Sourcing',
    description:
      'Tell TechStuff what you need, upload a reference document or image, and let our team source the right product and prepare a quotation.',
  },
  hero: {
    eyebrow: 'Product sourcing',
    title: 'What are you looking for?',
    intro:
      'Tell us what you need. Whether you know the exact product or just have an idea, our team will help you find the right solution.',
  },
  steps: [
    { id: 'need', label: 'Your need', description: 'Product and category' },
    { id: 'references', label: 'References', description: 'Files and images' },
    { id: 'budget', label: 'Budget', description: 'Timing and preferences' },
    { id: 'contact', label: 'Contact', description: 'How we reach you' },
    { id: 'review', label: 'Review', description: 'Check and submit' },
  ],
  introduction: {
    heading: 'Start with what you know.',
    body:
      'You do not need model numbers or technical specifications. Describe the product in your own words and add a reference if you have one.',
  },
  review: {
    heading: 'Review your request',
    intro:
      'Check the details below before submitting. You can edit any section without losing the rest of your request.',
  },
  confirmation: {
    heading: 'Your product request has been received!',
    body:
      'Thank you for reaching out to TechStuff. Our team will review your request and contact you with feedback, availability, and pricing information.',
    referenceLabel: 'Your Request Reference',
    nextSteps: [
      'We review the request and any files you uploaded.',
      'We check availability, specifications and sourcing options.',
      'We contact you with feedback and a quotation or clarifying questions.',
    ],
  },
  aside: {
    heading: 'How this works',
    points: [
      'Describe the product in everyday language — no technical knowledge required.',
      'Upload a photo, screenshot, quotation or specification sheet if you have one.',
      'Our team reviews the request and responds with availability and pricing.',
      'Budget and reference files are optional.',
    ],
    privacy:
      'Your request and files are stored securely and are only available to the TechStuff team. They are never published on the website.',
  },
} as const
