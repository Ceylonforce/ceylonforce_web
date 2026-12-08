export type DisciplineTrack = 'engineering' | 'creative'

export interface PricingTier {
  id: string
  title: string
  subBadge: string
  price: string
  currency?: string
  bestFor: string
  features: string[]
  scopeTag: string
  featured?: boolean
}

export interface PricingAddOn {
  label: string
  price: string
}

export interface PricingCategory {
  id: string
  index: string
  group: DisciplineTrack
  title: string
  fromLabel: string
  summary: string
  scopeTag: string
  footnote?: string
  addOns?: PricingAddOn[]
  packages: PricingTier[]
}

export interface PartnerSector {
  index: string
  name: string
  description: string
  deliverables: string[]
}

export const PRICING_CATEGORIES: PricingCategory[] = [
  {
    id: 'websites',
    index: '01',
    group: 'engineering',
    title: 'Business Websites',
    fromLabel: 'From LKR 25,900',
    summary:
      'Fast, mobile-responsive websites structured for search visibility, brand authority, and direct customer inquiries.',
    scopeTag: 'Business Website',
    packages: [
      {
        id: 'web-standard',
        title: 'Standard Website (Up to 10 Pages)',
        subBadge: 'BUSINESS WEB',
        price: '25,900',
        currency: 'LKR',
        bestFor: 'Growing companies establishing a fast, credible online presence.',
        features: [
          'Clean, conversion-focused multi-page layout',
          'Fully responsive across desktop, tablet & mobile',
          'Fast-loading, technical SEO-ready structure',
          'Direct WhatsApp & inquiry lead integration',
        ],
        scopeTag: 'Business Website',
      },
      {
        id: 'web-premium',
        title: 'Premium Custom Website',
        subBadge: 'BUSINESS WEB · FEATURED',
        price: '50,900',
        currency: 'LKR',
        featured: true,
        bestFor: 'Ambitious brands requiring bespoke UI direction and refined motion.',
        features: [
          'Custom high-impact brand UI/UX system',
          'Smooth scroll & restrained editorial choreography',
          'Full multi-device responsiveness & Core Web Vitals tuning',
          'Modern performance & technical SEO stack',
        ],
        scopeTag: 'Business Website',
      },
    ],
  },
  {
    id: 'pos',
    index: '02',
    group: 'engineering',
    title: 'Point-of-Sale (POS) Systems',
    fromLabel: 'From LKR 24,900',
    summary:
      'Choose between cloud-synced multi-device retail management or zero-internet local counter installations.',
    scopeTag: 'Point-of-Sale (POS)',
    packages: [
      {
        id: 'pos-cloud-standard',
        title: 'Cloud POS — Standard',
        subBadge: 'CLOUD · 5-YR HOSTING',
        price: '44,900',
        currency: 'LKR',
        bestFor: 'Retail counters wanting cloud backup and live stock tracking.',
        features: [
          'Clean desktop billing & inventory interface',
          '5-year cloud database hosting included',
          'Real-time sales & stock tracking',
        ],
        scopeTag: 'Point-of-Sale (POS)',
      },
      {
        id: 'pos-cloud-premium',
        title: 'Cloud POS — Premium',
        subBadge: 'CLOUD · MULTI-DEVICE',
        price: '74,900',
        currency: 'LKR',
        featured: true,
        bestFor: 'Busy stores managing counters and live reporting across desktop & mobile.',
        features: [
          'Cashier-friendly multi-device interface',
          'Full desktop & mobile owner management access',
          'Smart keyboard shortcuts for rapid checkout',
          '5-year cloud database hosting included',
        ],
        scopeTag: 'Point-of-Sale (POS)',
      },
      {
        id: 'pos-local-standard',
        title: 'Local POS (Offline) — Standard',
        subBadge: 'OFFLINE · ONE-TIME SETUP',
        price: '24,900',
        currency: 'LKR',
        bestFor: 'Single-counter shops operating without continuous internet.',
        features: [
          'Fast offline-ready local installation',
          'Streamlined daily billing & printed receipts',
          'One-time software setup with zero cloud dependency',
        ],
        scopeTag: 'Point-of-Sale (POS)',
      },
      {
        id: 'pos-local-premium',
        title: 'Local POS (Offline) — Premium',
        subBadge: 'OFFLINE · HIGH-SPEED',
        price: '35,900',
        currency: 'LKR',
        bestFor: 'High-volume checkout counters running locally.',
        features: [
          'Enhanced ergonomic cashier interface',
          'Smart shortcut keys for rapid high-volume billing',
          'Offline-ready local database installation',
        ],
        scopeTag: 'Point-of-Sale (POS)',
      },
    ],
  },
  {
    id: 'ecommerce',
    index: '03',
    group: 'engineering',
    title: 'E-Commerce Platforms',
    fromLabel: 'From LKR 55,900',
    summary:
      'Conversion-engineered online storefronts scaled around your catalog size, inventory workflow, and checkout volume.',
    scopeTag: 'E-Commerce',
    footnote: 'Payment gateway integration & ongoing gateway maintenance: LKR 3,900 / month across all E-Commerce tiers.',
    packages: [
      {
        id: 'ecom-tier-1',
        title: 'E-Commerce — Tier 1',
        subBadge: 'STARTER · UP TO 100 SKUS',
        price: '55,900',
        currency: 'LKR',
        bestFor: 'Boutiques and D2C brands launching their first online store.',
        features: [
          'Catalog capacity up to 100 products',
          'Mobile-first storefront & cart checkout',
          'Order & customer management dashboard',
        ],
        scopeTag: 'E-Commerce',
      },
      {
        id: 'ecom-tier-2',
        title: 'E-Commerce — Tier 2',
        subBadge: 'GROWTH · UP TO 500 SKUS',
        price: '85,900',
        currency: 'LKR',
        featured: true,
        bestFor: 'Growing retailers expanding across multiple categories.',
        features: [
          'Catalog capacity up to 500 products',
          'Category filters, search & inventory sync',
          'Conversion-optimized checkout flow',
        ],
        scopeTag: 'E-Commerce',
      },
      {
        id: 'ecom-tier-3',
        title: 'E-Commerce — Tier 3',
        subBadge: 'PRO · UP TO 1,000 SKUS',
        price: '164,900',
        currency: 'LKR',
        bestFor: 'Established retail catalogs with high daily order volume.',
        features: [
          'Catalog capacity up to 1,000 products',
          'Advanced filtering, stock alerts & sales reporting',
          'Engineered for high-volume retail growth',
        ],
        scopeTag: 'E-Commerce',
      },
      {
        id: 'ecom-tier-4',
        title: 'E-Commerce — Tier 4 (Scale)',
        subBadge: 'SCALE · UNLIMITED SKUS',
        price: '195,900',
        currency: 'LKR',
        bestFor: 'Flagship storefronts requiring custom architecture & automation.',
        features: [
          'Unlimited product catalog (1,000+ products)',
          'Custom storefront architecture & performance tuning',
          'Full payment gateway & fulfillment automation',
        ],
        scopeTag: 'E-Commerce',
      },
    ],
  },
  {
    id: 'mobile',
    index: '04',
    group: 'engineering',
    title: 'Mobile & Custom Software',
    fromLabel: 'From LKR 175,900',
    summary:
      'Native Swift iOS applications and custom-scoped Android, cross-platform, or enterprise web platforms.',
    scopeTag: 'Mobile / Custom Software',
    packages: [
      {
        id: 'ios-game',
        title: 'iOS — Standalone Game App',
        subBadge: 'NATIVE SWIFT',
        price: '175,900',
        currency: 'LKR',
        bestFor: 'Smooth, self-contained iOS mobile games with offline play.',
        features: [
          'Built natively in Swift for high frame rates',
          'Self-contained offline-capable gameplay',
          'App Store submission-ready build',
        ],
        scopeTag: 'Mobile / Custom Software',
      },
      {
        id: 'ios-booking',
        title: 'iOS — Booking & Reservation App',
        subBadge: 'NATIVE SWIFT',
        price: '290,000',
        currency: 'LKR',
        bestFor: 'Clinics, salons, hospitality, and scheduled service businesses.',
        features: [
          'Native Swift customer booking experience',
          'Real-time availability, scheduling & confirmations',
          'Admin booking management backend',
        ],
        scopeTag: 'Mobile / Custom Software',
      },
      {
        id: 'ios-tryon',
        title: 'iOS — Virtual Try-On / Fit-On App',
        subBadge: 'NATIVE SWIFT · AR',
        price: '670,000',
        currency: 'LKR',
        bestFor: 'Fashion, eyewear, and retail brands reducing buyer hesitation.',
        features: [
          'Native Swift AR/camera virtual try-on experience',
          'Interactive real-time product preview',
          'Engineered for higher buyer confidence & fewer returns',
        ],
        scopeTag: 'Mobile / Custom Software',
      },
      {
        id: 'ios-erp',
        title: 'iOS — Company Management System',
        subBadge: 'NATIVE SWIFT · ENTERPRISE',
        price: '900,000',
        currency: 'LKR',
        bestFor: 'Organizations mobilizing field teams, approvals, and reporting.',
        features: [
          'End-to-end native Swift enterprise operations app',
          'Role-based dashboards, workflows & reporting',
          'Custom backend tailored to your organization',
        ],
        scopeTag: 'Mobile / Custom Software',
      },
      {
        id: 'custom-enterprise',
        title: 'Custom Android, Web App & Enterprise Systems',
        subBadge: 'ANDROID · WEB · API',
        price: 'Custom Scope',
        bestFor: 'Cross-platform Flutter/React Native apps, SaaS products, APIs & AI workflows.',
        features: [
          'Scoped around your exact architecture & integrations',
          'Android, cross-platform mobile, or full-stack web platform',
          'Direct founding-team architecture, milestones & post-launch SLA',
        ],
        scopeTag: 'Mobile / Custom Software',
      },
    ],
  },
  {
    id: 'portfolios',
    index: '05',
    group: 'creative',
    title: '3D & Creative Portfolios',
    fromLabel: 'From LKR 35,900',
    summary:
      'Editorial showcases and interactive WebGL experiences crafted for agencies, architects, photographers, and founders.',
    scopeTag: '3D / Creative Portfolio',
    packages: [
      {
        id: 'portfolio-standard',
        title: 'Portfolio — Standard (Up to 10 Pages)',
        subBadge: 'EDITORIAL · GSAP',
        price: '35,900',
        currency: 'LKR',
        bestFor: 'Designers, studios, and professionals curating visual work.',
        features: [
          'Editorial modern UI direction',
          'GSAP scroll reveals & tactile hover states',
          'Fast mobile-responsive showcase layout',
        ],
        scopeTag: '3D / Creative Portfolio',
      },
      {
        id: 'portfolio-premium',
        title: 'Portfolio — Premium (10+ Pages)',
        subBadge: '3D WEBGL · BESPOKE',
        price: '44,900',
        currency: 'LKR',
        featured: true,
        bestFor: 'Flagship interactive storytelling and spatial brand showcases.',
        features: [
          'Bespoke visual direction & custom typography',
          'Interactive WebGL & subtle motion choreography',
          'Scroll-driven storytelling engineered for speed',
        ],
        scopeTag: '3D / Creative Portfolio',
      },
    ],
  },
  {
    id: 'events',
    index: '06',
    group: 'creative',
    title: 'CeylonForce Events — Invitations',
    fromLabel: 'From LKR 5,000',
    summary:
      'Bespoke animated digital wedding and event invitations with maps, music, multi-language support, and live RSVP tracking.',
    scopeTag: 'Digital Wedding Invitation',
    footnote: 'Hosted free for 1 year after the event, then LKR 1,000 – 2,000 / year if kept online.',
    addOns: [
      { label: 'Extra language', price: 'LKR 2,000 – 3,500' },
      { label: 'Extra revision round', price: 'LKR 1,500 – 2,500' },
      { label: 'Personalized guest links (per 100 guests)', price: 'LKR 3,000' },
      { label: 'Print-ready QR card design', price: 'LKR 1,500 – 2,500' },
      { label: 'Rush delivery (under 3 days)', price: '+25% – 50%' },
    ],
    packages: [
      {
        id: 'invite-basic',
        title: 'Digital Invitation — Basic',
        subBadge: 'CURATED TEMPLATE',
        price: '5,000 – 8,000',
        currency: 'LKR',
        bestFor: 'Clean, shareable digital event invites with instant RSVP.',
        features: [
          'Curated editorial template design',
          'Event schedule & Google Maps directions',
          'Direct WhatsApp or email RSVP (English)',
        ],
        scopeTag: 'Digital Wedding Invitation',
      },
      {
        id: 'invite-standard',
        title: 'Digital Invitation — Standard',
        subBadge: 'ANIMATED · LIVE RSVP',
        price: '12,000 – 20,000',
        currency: 'LKR',
        featured: true,
        bestFor: 'Weddings wanting custom motion, music, and automated guest lists.',
        features: [
          'Animated opening sequence & background music',
          'Full itinerary, venue maps & dress code guide',
          'Live Google Sheets RSVP tracking (1 language)',
        ],
        scopeTag: 'Digital Wedding Invitation',
      },
      {
        id: 'invite-premium',
        title: 'Digital Invitation — Premium',
        subBadge: 'CINEMA · MULTI-LANGUAGE',
        price: '28,000 – 50,000+',
        currency: 'LKR',
        bestFor: 'Signature multi-language celebrations with personalized guest links.',
        features: [
          'Bespoke cinema-style web animation',
          '2–3 languages (English, Sinhala, Tamil)',
          'Personalized guest links, live RSVP dashboard & 2 revisions',
        ],
        scopeTag: 'Digital Wedding Invitation',
      },
    ],
  },
]

export const PARTNER_SECTORS: PartnerSector[] = [
  {
    index: '01',
    name: 'Retail',
    description: 'POS systems, live inventory sync, loyalty tools, and online ordering.',
    deliverables: ['Cloud & Offline POS', 'Inventory Sync', 'Omnichannel Storefronts'],
  },
  {
    index: '02',
    name: 'Trading',
    description: 'Fast market interfaces, order tracking, and operational risk dashboards.',
    deliverables: ['Order Dashboards', 'Data Feeds', 'Operational Reporting'],
  },
  {
    index: '03',
    name: 'Automobile',
    description: 'Dealership inventory portals, interactive vehicle showcases, and lead capture.',
    deliverables: ['Inventory Portals', 'Vehicle Configurators', 'Lead Funnels'],
  },
  {
    index: '04',
    name: 'Real Estate',
    description: 'Property listing portals, virtual walkthroughs, and CRM lead funnels.',
    deliverables: ['Property Portals', 'Virtual Tours', 'CRM Integration'],
  },
  {
    index: '05',
    name: 'Media & Creative',
    description: 'Distinctive brand websites, interactive campaigns, and portfolio platforms.',
    deliverables: ['Editorial Websites', 'Interactive Campaigns', 'Showcase Systems'],
  },
  {
    index: '06',
    name: 'Digital Assets',
    description: 'Digital storefronts, payment gateway systems, and automated fulfillment flows.',
    deliverables: ['Digital Storefronts', 'Payment Gateways', 'Automated Delivery'],
  },
]
