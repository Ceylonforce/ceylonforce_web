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
    code: 'PHASE 01',
    headline: 'BUILDING DIGITAL SYSTEMS THAT SCALE',
    align: 'left',
    ctaLabel: 'Find Out More',
    ctaTarget: '#about',
    caption: 'Discover CeylonForce — Digital Technology & Growth Studio',
    drawerTitle: 'THE FORCE // DIGITAL ARCHITECTURE',
    drawerBody:
      'CeylonForce combines software, design, automation and immersive technology to create digital experiences that help businesses operate better and sell more.',
    highlights: [
      'Custom Software & Web Engineering',
      'Immersive 3D & Motion Direction',
      'Automation & Operational Clarity',
      'Conversion-Focused Growth Engines',
    ],
  },
  {
    index: 1,
    code: 'PHASE 02',
    headline: 'SEVEN INDUSTRIES. ONE FORCE.',
    align: 'right',
    ctaLabel: 'Explore Verticals',
    ctaTarget: '#industries',
    caption: 'Explore CeylonForce — Operating Across Seven Distinct Verticals',
    drawerTitle: '07 INDUSTRY VERTICALS',
    drawerBody:
      'CeylonForce operates across Technology, Retail, Trading, Automobile, Real Estate, Media & Creative, and Digital Assets — delivering tailored digital infrastructure for each.',
    highlights: [
      'Technology — Live Platform Suite',
      'Retail & Omnichannel Commerce',
      'Trading & High-Speed Execution',
      'Automobile, Real Estate, Media & Digital Assets',
    ],
  },
  {
    index: 2,
    code: 'PHASE 03',
    headline: 'PRECISION SOFTWARE, DESIGN & AI',
    align: 'left',
    ctaLabel: 'View Capabilities',
    ctaTarget: '#capabilities',
    caption: 'Experience The Engine — Eight Specialized Capabilities',
    drawerTitle: 'EIGHT CORE CAPABILITIES',
    drawerBody:
      'From high-performance business websites, e-commerce platforms and management systems to digital menus, AR/VR experiences, custom software, digital marketing and AI-powered solutions.',
    highlights: [
      'Business Websites & E-Commerce Systems',
      'Business Management & POS Tooling',
      'AR / VR Spatial Experiences',
      'AI-Powered Workflows & Growth',
    ],
  },
  {
    index: 3,
    code: 'PHASE 04',
    headline: 'WEBSITES, POS, APPS & IMMERSIVE TECH',
    align: 'right',
    ctaLabel: 'See Live Solutions',
    ctaTarget: '#industries',
    caption: 'CeylonForce Technology — Transparent LKR Packages Built To Perform',
    drawerTitle: 'LIVE TECHNOLOGY PLATFORMS',
    drawerBody:
      'Explore live CeylonForce Technology offerings spanning Standard & Premium websites, Cloud & Local POS systems, four E-Commerce tiers, WebGL portfolios, animated digital wedding invitations, and Swift iOS apps.',
    highlights: [
      'Standard & Premium Responsive Websites',
      'Cloud & Local Point-of-Sale Systems',
      'Tiered E-Commerce & WebGL Portfolios',
      'Animated Digital Invitations & iOS Apps',
    ],
  },
  {
    index: 4,
    code: 'PHASE 05',
    headline: 'EXPANDING WITHOUT BORDERS',
    align: 'left',
    ctaLabel: 'Start A Project',
    ctaTarget: '#contact',
    caption: 'Witness CeylonForce — Based in Sri Lanka. Working Globally.',
    drawerTitle: 'CEYLONFORCE PVT LTD // GLOBAL DELIVERY',
    drawerBody:
      "We don't just make websites. We build digital systems that help businesses grow — guided by Discover, Strategize, Engineer and Scale from Sri Lanka to ambitious partners worldwide.",
    highlights: [
      'Discover & Strategize Product Direction',
      'Engineer For Speed & Visual Clarity',
      'Scale & Optimize Continuously',
      'Direct Executive Partnership',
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
  "We don't just make websites. We build digital systems that help businesses grow.",
  'CeylonForce unites software, design, automation and immersive 3D technology into one force.',
  'Performing across Technology, Retail, Trading, Automobile, Real Estate, Media and Digital Assets.',
  'Discover. Strategize. Engineer. Scale — built for clarity, velocity and lasting market impact.',
  'Rooted in Sri Lanka, engineered for ambitious enterprises expanding across the globe.',
]
