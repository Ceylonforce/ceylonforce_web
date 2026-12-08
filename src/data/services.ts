import type { DisciplineTrack } from './industries'

export interface ServiceItem {
  number: string
  group: DisciplineTrack
  title: string
  scopeTag: string
  description: string
  capabilities: string[]
}

export const services: ServiceItem[] = [
  {
    number: '01',
    group: 'engineering',
    title: 'Business Websites',
    scopeTag: 'Business Website',
    description:
      'Fast, SEO-ready websites engineered to establish credibility and turn visitors into qualified inquiries.',
    capabilities: [
      'Editorial & conversion UI/UX',
      'Responsive multi-device engineering',
      'Technical SEO & schema architecture',
      'CMS & content workflows',
      'Core Web Vitals optimization',
      'WhatsApp & analytics integration',
    ],
  },
  {
    number: '02',
    group: 'engineering',
    title: 'E-Commerce Systems',
    scopeTag: 'E-Commerce',
    description:
      'Conversion-led online stores with reliable checkout flows, inventory management, and room to scale.',
    capabilities: [
      'Scalable catalog architecture',
      'Frictionless cart & payment gateway flows',
      'Real-time inventory & stock alerts',
      'Order & customer dashboards',
      'Category search & filtering',
      'Automated fulfillment hooks',
    ],
  },
  {
    number: '03',
    group: 'engineering',
    title: 'Business Management Systems',
    scopeTag: 'Point-of-Sale (POS)',
    description:
      'Custom dashboards, POS tooling, and CRM workflows that cut manual admin and clarify daily operations.',
    capabilities: [
      'Cloud & local offline POS tooling',
      'Executive KPI & sales dashboards',
      'CRM & lead pipeline workflows',
      'Role-based staff permissions',
      'Automated invoicing & receipts',
      'Multi-branch reporting',
    ],
  },
  {
    number: '04',
    group: 'engineering',
    title: 'Custom Software',
    scopeTag: 'Mobile / Custom Software',
    description:
      'Purpose-built web apps, native mobile apps, APIs, and internal tools tailored around your exact business logic.',
    capabilities: [
      'Native Swift iOS & cross-platform apps',
      'REST & GraphQL API engineering',
      'Custom booking & ERP workflows',
      'Third-party payment & ERP integrations',
      'Security & access control hardening',
      'Long-term SLA & maintenance',
    ],
  },
  {
    number: '05',
    group: 'engineering',
    title: 'AI-Powered Solutions',
    scopeTag: 'AI & Automation',
    description:
      'Practical AI assistants, document workflows, and process automation that save team hours every week.',
    capabilities: [
      'Customer support & lead triage agents',
      'Automated document & data extraction',
      'Internal knowledge base assistants',
      'Workflow & CRM automation pipelines',
      'Predictive reporting & alerts',
      'Human-in-the-loop review controls',
    ],
  },
  {
    number: '06',
    group: 'creative',
    title: 'Digital Menus & Hospitality',
    scopeTag: 'AR / VR & Digital Menus',
    description:
      'Mobile-first interactive menus with instant price updates and smooth ordering for restaurants and hotels.',
    capabilities: [
      'QR & table-side mobile menus',
      'Instant dish, price & availability edits',
      'Multi-language guest support',
      'Visual dish merchandising',
      'Direct kitchen / WhatsApp order routing',
      'Zero-app-download guest UX',
    ],
  },
  {
    number: '07',
    group: 'creative',
    title: '3D, AR & Spatial Web',
    scopeTag: '3D / Creative Portfolio',
    description:
      'Interactive 3D and spatial product showcases that let buyers inspect products, vehicles, and spaces online.',
    capabilities: [
      'Interactive WebGL & 3D showcases',
      'AR camera virtual try-on experiences',
      'Real estate & showroom walkthroughs',
      'Scroll-driven editorial storytelling',
      'Bespoke digital event experiences',
      'GPU-conscious asset optimization',
    ],
  },
  {
    number: '08',
    group: 'creative',
    title: 'Digital Marketing & Technical SEO',
    scopeTag: 'Business Website',
    description:
      'Technical SEO, high-converting landing pages, and analytics-backed campaigns built for measurable ROI.',
    capabilities: [
      'Technical SEO audits & structured data',
      'High-converting campaign landing pages',
      'Search intent & keyword architecture',
      'Conversion funnel & event tracking',
      'Speed & mobile UX remediation',
      'Iterative conversion testing',
    ],
  },
]
