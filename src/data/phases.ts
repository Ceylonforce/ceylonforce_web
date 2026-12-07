export interface ExperiencePhase {
  index: number
  code: string
  headline: string
  align: 'left' | 'right'
  ctaLabel: string
  ctaTarget: string
  caption: string
  drawerTitle: string
  drawerBody: string
  highlights: string[]
  sectorCallout?: string[]
}

export const EXPERIENCE_PHASES: ExperiencePhase[] = [
  {
    index: 0,
    code: '01 // DIGITAL ENGINEERING STUDIO',
    headline: 'CUSTOM WEBSITES, POS & SOFTWARE BUILT TO SCALE',
    align: 'left',
    ctaLabel: 'Explore Packages',
    ctaTarget: '#industries',
    caption: 'CeylonForce — Digital Technology & Growth Studio in Sri Lanka',
    drawerTitle: 'DIGITAL SYSTEMS THAT DRIVE REVENUE',
    drawerBody:
      'We design and engineer fast business websites, cloud and offline POS systems, e-commerce stores, and custom software that help companies operate cleaner and close more sales.',
    highlights: [
      'Conversion-Focused Business Websites',
      'Cloud & Offline Point-of-Sale Systems',
      'Scalable E-Commerce & Payment Integration',
      'Custom Software, Mobile Apps & 3D Web',
    ],
  },
  {
    index: 1,
    code: '02 // LIVE SOLUTIONS',
    headline: 'TRANSPARENT PACKAGES. PRODUCTION DELIVERY.',
    align: 'right',
    ctaLabel: 'View LKR Pricing',
    ctaTarget: '#industries',
    caption: 'Clear LKR pricing for websites, POS, e-commerce, and iOS apps',
    drawerTitle: 'BUILT FOR REAL BUSINESS OPERATIONS',
    drawerBody:
      'Skip vague agency retainers. Choose from structured LKR packages for responsive websites, retail POS software, tiered online stores, and native iOS applications—or scope a custom build.',
    highlights: [
      '10-Page & Custom Animated Websites',
      'Cloud & Local POS with Smart Shortcuts',
      'E-Commerce Tiers from 100 to 1,000+ Products',
      'Native Swift iOS Applications',
    ],
  },
  {
    index: 2,
    code: '03 // CAPABILITIES',
    headline: 'ENGINEERING, DESIGN & APPLIED AI',
    align: 'left',
    ctaLabel: 'View Capabilities',
    ctaTarget: '#capabilities',
    caption: 'Eight specialized digital disciplines under one team',
    drawerTitle: 'FULL-STACK DIGITAL EXECUTION',
    drawerBody:
      'From SEO-ready websites and checkout flows to internal dashboards, digital hospitality menus, interactive 3D showcases, and practical AI workflow automation.',
    highlights: [
      'Business Websites & Technical SEO',
      'E-Commerce & Operational Dashboards',
      'Interactive 3D & AR/VR Product Demos',
      'AI Workflow Automation & Growth',
    ],
  },
  {
    index: 3,
    code: '04 // SECTOR FOCUS',
    headline: 'BUILT FOR SEVEN CORE SECTORS',
    align: 'right',
    ctaLabel: 'See Sector Focus',
    ctaTarget: '#about',
    caption: 'Tailored software architecture for how your industry sells',
    drawerTitle: 'INDUSTRY-SPECIFIC DIGITAL SYSTEMS',
    drawerBody:
      'Starting with our live Technology suite, we engineer digital infrastructure for Retail, Trading, Automobile, Real Estate, Media & Creative, and Digital Assets.',
    highlights: [
      'Technology — Live Platforms & Packages',
      'Retail — POS, Inventory & Omnichannel',
      'Real Estate & Auto — Portals & 3D Showrooms',
      'Trading, Media & Digital Commerce',
    ],
  },
  {
    index: 4,
    code: '05 // GLOBAL DELIVERY',
    headline: 'BASED IN SRI LANKA. DELIVERING WORLDWIDE.',
    align: 'left',
    ctaLabel: 'Start A Project',
    ctaTarget: '#contact',
    caption: 'Direct leadership. Disciplined engineering. Clear timelines.',
    drawerTitle: 'CEYLONFORCE PVT LTD // DIRECT PARTNERSHIP',
    drawerBody:
      'Every project is led directly by our founding executives—from discovery and architecture through engineering, launch, and post-launch optimization.',
    highlights: [
      '4-Stage Process: Discover, Strategize, Engineer, Scale',
      'Performance-First, Mobile-Responsive Builds',
      'Direct WhatsApp, Email & Phone Access',
      'Serving Sri Lanka & International Clients',
    ],
    sectorCallout: [
      'Technology',
      'Retail',
      'Trading',
      'Automobile',
      'Real Estate',
      'Media & Creative',
      'Digital Assets',
    ],
  },
]

export const HYPER_NARRATIVE_LINES: string[] = [
  "We don't just design websites. We engineer digital systems that help businesses sell more.",
  'Websites, cloud POS, e-commerce, mobile apps, and 3D web—built by one dedicated studio.',
  'Transparent LKR packages for growing teams, and custom software for complex operations.',
  'Discover. Strategize. Engineer. Scale.',
  'Built in Sri Lanka. Shipping production software worldwide.',
]
