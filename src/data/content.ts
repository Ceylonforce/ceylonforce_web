export const brand = {
  name: 'CEYLONFORCE',
  tagline: 'Custom Websites, POS & Software Built to Scale',
  subtitle: 'Digital Engineering & Growth Studio',
  company: 'CeylonForce Pvt Ltd',
  origin: 'Based in Sri Lanka. Delivering worldwide.',
  copyright: '© 2026 CeylonForce Pvt Ltd. All rights reserved.',
}

export const contact = {
  email: 'ceylonforce.holdings@gmail.com',
  phone: '+94 76 888 6044',
  whatsapp: 'https://wa.me/94768886044',
  whatsappDisplay: '+94 76 888 6044',
  instagram: 'https://www.instagram.com/ceylonforce',
  tiktok: 'https://www.tiktok.com/@ceylonforce',
  linkedin: 'https://www.linkedin.com/in/ceylonforce-pvt-ltd-450161452',
}

export interface HeroShowcaseItem {
  index: string
  discipline: string
  title: string
  summary: string
  priceHint: string
  categoryId: string
  motif: 'grid' | 'pos' | 'commerce'
}

export const hero = {
  kicker: 'Sri Lanka’s Digital Engineering & Software Studio',
  wordmark: 'CEYLONFORCE',
  headline: 'Custom Websites, POS & Software Built to Scale',
  body: 'Engineered digital systems — built for clarity, commerce, and scale.',
  ctaLabel: 'Explore packages',
  ctaHref: '#industries',
  showcase: [
    {
      index: '01',
      discipline: 'Web & Interactive',
      title: 'Business Websites & 3D Web',
      summary: 'SEO-ready corporate sites, conversion landing pages, and scroll-driven GSAP/WebGL showcases.',
      priceHint: 'From LKR 25,900',
      categoryId: 'websites',
      motif: 'grid',
    },
    {
      index: '02',
      discipline: 'Retail Operations',
      title: 'Cloud & Offline POS Systems',
      summary: 'Rapid counter billing, smart keyboard shortcuts, real-time stock sync, and 5-year cloud hosting.',
      priceHint: 'From LKR 24,900',
      categoryId: 'pos',
      motif: 'pos',
    },
    {
      index: '03',
      discipline: 'Commerce & Mobile',
      title: 'E-Commerce & Native iOS Apps',
      summary: 'Scalable storefronts up to unlimited SKUs, payment gateway flows, and native Swift applications.',
      priceHint: 'From LKR 55,900',
      categoryId: 'ecommerce',
      motif: 'commerce',
    },
  ] satisfies HeroShowcaseItem[],
}

export const about = {
  label: '(About us)',
  heading: 'One Studio.',
  headingAccent: 'Built to Ship.',
  body: 'CeylonForce is a Sri Lanka–based digital engineering and growth studio. We combine clean software engineering, conversion-focused design, practical automation, and interactive web technology to build systems that pay for themselves.',
  statement: "WE DON'T JUST MAKE WEBSITES. WE BUILD DIGITAL SYSTEMS THAT HELP BUSINESSES GROW.",
}

export const trustedBy = {
  eyebrow: 'TRUSTED BY',
  items: [
    { name: 'Pepperbee', sub: 'Cafe & Brew', logo: '/images/partners/pepperbee.png' },
    { name: 'Devasurendra Jewellers', sub: 'Jewellers', logo: '/images/partners/devasurendra-jewellers.png' },
    { name: 'Siora Tea & Spices', sub: 'Tea & Spices', logo: '/images/partners/siora-tea-spices.png' },
  ],
}

export const studioStats = [
  {
    num: '20',
    label: 'Structured LKR packages',
  },
  {
    num: '08',
    label: 'Core digital disciplines',
  },
  {
    num: '06',
    label: 'Partner industry sectors',
  },
  {
    num: '14 days',
    label: 'Typical website launch',
  },
]

export const nav = [
  { index: '01', label: 'Solutions', href: '#industries' },
  { index: '02', label: 'Capabilities', href: '#capabilities' },
  { index: '03', label: 'About', href: '#about' },
  { index: '04', label: 'Leadership', href: '#leadership' },
]

export const process = [
  {
    index: '01',
    title: 'DISCOVER',
    body: 'Audit your business model, customers, operational bottlenecks, and revenue goals.',
  },
  {
    index: '02',
    title: 'STRATEGIZE',
    body: 'Map the site architecture, user journeys, SEO foundation, and technical stack before building.',
  },
  {
    index: '03',
    title: 'ENGINEER',
    body: 'Build fast, responsive, maintainable software with clear UX and measurable conversion paths.',
  },
  {
    index: '04',
    title: 'SCALE',
    body: 'Track real-world performance, refine conversion bottlenecks, and expand features as demand grows.',
  },
]
