export type ServiceCard = {
  title: string
  price: string
  fromPrice?: string
  features: string[]
  badge?: string
  category?: string
  image?: string
}

export type Industry = {
  index: string
  name: string
  shortName: string
  href: string
  description: string
  capabilities: string[]
  accent: string
  pricingCards?: ServiceCard[]
}

export const industries: Industry[] = [
  {
    index: '01',
    name: 'TECHNOLOGY',
    shortName: 'TECH',
    href: '#industries',
    description:
      'Production-grade business websites, cloud & offline POS systems, e-commerce platforms, creative portfolios, and native iOS applications.',
    capabilities: [
      'Custom Web Development',
      'Point-of-Sale Systems',
      'E-Commerce Platforms',
      'Creative Portfolios',
      'Native iOS Apps',
      'Events & Digital Invitations',
    ],
    accent: '#D4D4D4',
    pricingCards: [
      {
        category: 'Websites',
        title: 'Standard Website (Up to 10 Pages)',
        price: '25,900',
        badge: 'LKR',
        features: [
          'Clean, conversion-focused layout',
          'Fully responsive across desktop & mobile',
          'Fast-loading, SEO-ready structure',
          'WhatsApp & contact lead integration',
        ],
      },
      {
        category: 'Websites',
        title: 'Premium Website',
        price: '50,900',
        badge: 'LKR',
        features: [
          'Custom high-impact brand UI/UX',
          'Smooth scroll & motion choreography',
          'Full multi-device responsiveness',
          'Modern performance & technical SEO stack',
        ],
      },
      {
        category: 'Point-of-Sale',
        title: 'Cloud POS — Standard',
        price: '44,900',
        badge: 'LKR',
        features: [
          'Clean desktop billing & inventory UI',
          '5-year cloud database hosting included',
          'Real-time sales & stock tracking',
        ],
      },
      {
        category: 'Point-of-Sale',
        title: 'Cloud POS — Premium',
        price: '74,900',
        badge: 'LKR',
        features: [
          'Cashier-friendly multi-device interface',
          'Full desktop & mobile management access',
          'Smart keyboard shortcuts for rapid checkout',
        ],
      },
      {
        category: 'Point-of-Sale',
        title: 'Local POS (Offline) — Standard',
        price: '24,900',
        badge: 'LKR',
        features: [
          'Fast offline-ready local installation',
          'Streamlined daily billing & receipts',
          'One-time software setup, no cloud required',
        ],
      },
      {
        category: 'Point-of-Sale',
        title: 'Local POS (Offline) — Premium',
        price: '35,900',
        badge: 'LKR',
        features: [
          'Enhanced ergonomic cashier interface',
          'Smart shortcut keys for high-volume counters',
          'Offline-ready local installation',
        ],
      },
      {
        category: 'E-Commerce',
        title: 'E-Commerce — Tier 1',
        price: '55,900',
        badge: 'LKR',
        features: [
          'Catalog capacity up to 100 products',
          'Mobile-first storefront & cart checkout',
          'Order management dashboard',
          'Payment gateway: LKR 3,900/month',
        ],
      },
      {
        category: 'E-Commerce',
        title: 'E-Commerce — Tier 2',
        price: '85,900',
        badge: 'LKR',
        features: [
          'Catalog capacity up to 500 products',
          'Category filters, search & inventory sync',
          'Conversion-optimized checkout flow',
          'Payment gateway: LKR 3,900/month',
        ],
      },
      {
        category: 'E-Commerce',
        title: 'E-Commerce — Tier 3',
        price: '164,900',
        badge: 'LKR',
        features: [
          'Catalog capacity up to 1,000 products',
          'Advanced filtering, stock alerts & reporting',
          'Built for high-volume retail growth',
          'Payment gateway: LKR 3,900/month',
        ],
      },
      {
        category: 'E-Commerce',
        title: 'E-Commerce — Tier 4 (Scale)',
        price: '195,900',
        badge: 'LKR',
        features: [
          'Unlimited catalog (1,000+ products)',
          'Custom storefront architecture & performance tuning',
          'Full payment gateway & order automation',
          'Payment gateway: LKR 3,900/month',
        ],
      },
      {
        category: 'Portfolios',
        title: 'Portfolio — Standard (10 Pages)',
        price: '35,900',
        badge: 'LKR',
        features: [
          'Editorial modern UI design',
          'GSAP scroll reveals & interactive hover states',
          'Mobile-responsive showcase layout',
        ],
      },
      {
        category: 'Portfolios',
        title: 'Portfolio — Premium (10+ Pages)',
        price: '44,900',
        badge: 'LKR',
        features: [
          'Bespoke visual direction & custom UI',
          'Interactive WebGL & holographic motion effects',
          'Scroll-driven storytelling engineered for speed',
        ],
      },
      {
        category: 'Mobile Apps (iOS)',
        title: 'iOS — Standalone Game App',
        price: '175,900',
        badge: 'LKR',
        features: [
          'Built natively in Swift for smooth frame rates',
          'Self-contained offline-capable gameplay',
          'App Store submission-ready build',
        ],
      },
      {
        category: 'Mobile Apps (iOS)',
        title: 'iOS — Booking & Reservation App',
        price: '290,000',
        badge: 'LKR',
        features: [
          'Native Swift customer booking experience',
          'Real-time availability, scheduling & confirmations',
          'Admin booking management backend',
        ],
      },
      {
        category: 'Mobile Apps (iOS)',
        title: 'iOS — Virtual Try-On / Fit-On App',
        price: '670,000',
        badge: 'LKR',
        features: [
          'Native Swift AR/camera virtual try-on experience',
          'Interactive product preview for fashion or retail',
          'Built for higher buyer confidence & fewer returns',
        ],
      },
      {
        category: 'Mobile Apps (iOS)',
        title: 'iOS — Company Management System',
        price: '900,000',
        badge: 'LKR',
        features: [
          'End-to-end native Swift enterprise operations app',
          'Role-based dashboards, workflows & reporting',
          'Custom backend tailored to your organization',
        ],
      },
      {
        category: 'Events & Invitations',
        title: 'Wedding Invitation — Basic',
        price: '5,000 – 8,000',
        badge: 'LKR',
        image: '/images/digital-invitations/wedding-basic.jpg',
        features: [
          'Curated template design',
          'Event details & Google Maps directions',
          'Direct WhatsApp or email RSVP (English)',
        ],
      },
      {
        category: 'Events & Invitations',
        title: 'Wedding Invitation — Standard',
        price: '12,000 – 20,000',
        badge: 'LKR',
        image: '/images/digital-invitations/wedding-standard.jpg',
        features: [
          'Animated opening scene & background music',
          'Full schedule & dress code details',
          'Live Google Sheets RSVP tracking (1 language)',
        ],
      },
      {
        category: 'Events & Invitations',
        title: 'Wedding Invitation — Premium',
        price: '28,000 – 50,000+',
        badge: 'LKR',
        image: '/images/digital-invitations/wedding-premium.jpg',
        features: [
          'Bespoke cinema-style web animation',
          '2–3 languages (English, Sinhala, Tamil)',
          'Personalized guest links & live RSVP dashboard',
          '2 revision rounds included',
        ],
      },
    ],
  },
  {
    index: '02',
    name: 'RETAIL',
    shortName: 'RETAIL',
    href: '#industries',
    description: 'POS systems, live inventory sync, loyalty tools, and online ordering.',
    capabilities: [
      'Omnichannel Commerce',
      'Inventory Management',
      'Loyalty Systems',
      'Digital Menus',
      'POS Integration',
    ],
    accent: '#575757',
  },
  {
    index: '03',
    name: 'TRADING',
    shortName: 'TRADING',
    href: '#industries',
    description: 'Fast market interfaces, order tracking, and operational risk dashboards.',
    capabilities: [
      'Trading Platforms',
      'Market Data Feeds',
      'Order Management',
      'Risk Systems',
      'Execution Tools',
    ],
    accent: '#4a4a4a',
  },
  {
    index: '04',
    name: 'AUTOMOBILE',
    shortName: 'AUTO',
    href: '#industries',
    description: 'Dealership inventory portals, 3D vehicle showcases, and lead capture.',
    capabilities: [
      'Inventory Platforms',
      '3D Configurators',
      'Lead Management',
      'AR Experiences',
      'Digital Showrooms',
    ],
    accent: '#ABABAB',
  },
  {
    index: '05',
    name: 'REAL ESTATE',
    shortName: 'REAL ESTATE',
    href: '#industries',
    description: 'Property listing portals, virtual walkthroughs, and CRM lead funnels.',
    capabilities: [
      'Property Portals',
      'Virtual Tours',
      'Lead Systems',
      'CRM Integration',
      'Marketing Funnels',
    ],
    accent: '#C0C0C0',
  },
  {
    index: '06',
    name: 'MEDIA & CREATIVE',
    shortName: 'MEDIA',
    href: '#industries',
    description: 'Distinctive brand websites, interactive campaigns, and portfolio platforms.',
    capabilities: [
      'Brand Systems',
      'Content Platforms',
      'Creative Direction',
      'Immersive Experiences',
      'Campaign Systems',
    ],
    accent: '#818181',
  },
  {
    index: '07',
    name: 'DIGITAL ASSETS',
    shortName: 'DIGITAL',
    href: '#industries',
    description: 'Digital storefronts, payment systems, and automated fulfillment flows.',
    capabilities: [
      'E-Commerce',
      'Digital Storefronts',
      'Payment Systems',
      'Asset Management',
      'Growth Funnels',
    ],
    accent: '#969696',
  },
]
