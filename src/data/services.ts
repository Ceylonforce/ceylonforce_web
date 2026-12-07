export type ServiceItem = {
  number: string
  title: string
  description: string
  capabilities: string[]
  accent: string
}

export const services: ServiceItem[] = [
  {
    number: '01',
    title: 'BUSINESS\nWEBSITES',
    description:
      'Fast, SEO-ready websites engineered to establish credibility and turn visitors into qualified inquiries.',
    capabilities: [
      'Conversion-focused UI/UX',
      'Responsive development',
      'Technical SEO architecture',
      'CMS integration',
      'Analytics & tracking',
      'Lead capture flows',
    ],
    accent: '#d4d4d4',
  },
  {
    number: '02',
    title: 'E-COMMERCE\nSYSTEMS',
    description:
      'Conversion-led online stores with reliable checkout flows, inventory management, and room to scale.',
    capabilities: [
      'Storefront architecture',
      'Checkout optimization',
      'Inventory & SKU sync',
      'Payment gateways',
      'Order management',
      'Scalable frontend',
    ],
    accent: '#b8b8b8',
  },
  {
    number: '03',
    title: 'BUSINESS\nMANAGEMENT\nSYSTEMS',
    description:
      'Custom dashboards, POS tooling, and CRM workflows that cut manual admin and clarify daily operations.',
    capabilities: [
      'Cloud & local POS',
      'Operational dashboards',
      'CRM workflows',
      'Internal tooling',
      'Business automation',
      'Real-time reporting',
    ],
    accent: '#a0a0a0',
  },
  {
    number: '04',
    title: 'DIGITAL\nMENUS',
    description:
      'Mobile-first interactive menus with instant price updates and smooth ordering for restaurants and hotels.',
    capabilities: [
      'Interactive QR menus',
      'Instant price updates',
      'Mobile-first UX',
      'Direct ordering flows',
      'Visual merchandising',
      'Multi-language support',
    ],
    accent: '#8d8d8d',
  },
  {
    number: '05',
    title: 'AR / VR\nEXPERIENCES',
    description:
      'Interactive 3D and spatial product showcases that let buyers inspect products, vehicles, and spaces online.',
    capabilities: [
      '3D WebGL showcases',
      'Virtual try-on / fit-on',
      'Interactive product demos',
      'Virtual walkthroughs',
      'Spatial prototypes',
      'Creative direction',
    ],
    accent: '#7a7a7a',
  },
  {
    number: '06',
    title: 'CUSTOM\nSOFTWARE',
    description:
      'Purpose-built web apps, APIs, and internal tools tailored around your exact business logic.',
    capabilities: [
      'Custom web applications',
      'API & system integrations',
      'Native iOS development',
      'Workflow automation',
      'Security & reliability',
      'Ongoing maintenance',
    ],
    accent: '#676767',
  },
  {
    number: '07',
    title: 'DIGITAL\nMARKETING\n& GROWTH',
    description:
      'Technical SEO, high-converting landing pages, and analytics-backed campaigns built for measurable ROI.',
    capabilities: [
      'Technical & on-page SEO',
      'Landing page systems',
      'Conversion rate testing',
      'Campaign strategy',
      'Performance analytics',
      'Search visibility (GEO)',
    ],
    accent: '#585858',
  },
  {
    number: '08',
    title: 'AI-POWERED\nSOLUTIONS',
    description:
      'Practical AI assistants, document workflows, and process automation that save team hours every week.',
    capabilities: [
      'Workflow automation',
      'AI customer assistants',
      'Document & data pipelines',
      'Decision support tools',
      'Smart content systems',
      'CRM & API integration',
    ],
    accent: '#484848',
  },
]
