export interface ArchiveItem {
  id: string;
  year: string;
  shortLabel: string;
  title: string;
  subtitle: string;
  code: string;
  capabilities: string[];
  image: string;
  imageAlt: string;
  hueShift: number;
}

export const ARCHIVE_ITEMS: ArchiveItem[] = [
  {
    id: "001",
    year: "01",
    shortLabel: "TECH",
    title: "TECHNOLOGY",
    subtitle: "Digital products, platforms and systems built to scale.",
    code: "TECH / WEB · POS · MOBILE APPS / 001",
    capabilities: [
      "Custom Web Development",
      "Point-of-Sale Systems",
      "E-Commerce Solutions",
      "Portfolio Websites",
      "Mobile Application Development",
      "Digital Event Invitations",
    ],
    image: "/images/archive/01-technology.jpg",
    imageAlt: "Anodized aluminum and frosted glass modular computing monolith representing CeylonForce Technology",
    hueShift: 0,
  },
  {
    id: "002",
    year: "02",
    shortLabel: "RETAIL",
    title: "RETAIL",
    subtitle: "End-to-end retail platforms connecting physical and digital.",
    code: "RETAIL / OMNICHANNEL · POS / 002",
    capabilities: [
      "Omnichannel Commerce",
      "Inventory Management",
      "Loyalty Systems",
      "Digital Menus",
      "POS Integration",
    ],
    image: "/images/archive/02-retail.jpg",
    imageAlt: "Minimalist stone pedestal with monochrome retail packaging and point-of-sale object representing CeylonForce Retail",
    hueShift: 24,
  },
  {
    id: "003",
    year: "03",
    shortLabel: "TRADING",
    title: "TRADING",
    subtitle: "Trading platforms and execution systems built for speed and precision.",
    code: "TRADING / EXECUTION · RISK / 003",
    capabilities: [
      "Trading Platforms",
      "Market Data Feeds",
      "Order Management",
      "Risk Systems",
      "Execution Tools",
    ],
    image: "/images/archive/03-trading.jpg",
    imageAlt: "Precision brushed-steel kinetic sculpture and smoked-glass prism representing CeylonForce Trading",
    hueShift: 48,
  },
  {
    id: "004",
    year: "04",
    shortLabel: "AUTO",
    title: "AUTOMOBILE",
    subtitle: "Showroom-to-sale digital systems for modern dealerships.",
    code: "AUTO / 3D · AR SHOWROOMS / 004",
    capabilities: [
      "Inventory Platforms",
      "3D Configurators",
      "Lead Management",
      "AR Experiences",
      "Digital Showrooms",
    ],
    image: "/images/archive/04-automobile.jpg",
    imageAlt: "Sculptural silver and carbon aerodynamic speedform model representing CeylonForce Automobile",
    hueShift: 72,
  },
  {
    id: "005",
    year: "05",
    shortLabel: "ESTATE",
    title: "REAL ESTATE",
    subtitle: "Property platforms and digital experiences that move inventory.",
    code: "REAL ESTATE / PORTALS · TOURS / 005",
    capabilities: [
      "Property Portals",
      "Virtual Tours",
      "Lead Systems",
      "CRM Integration",
      "Marketing Funnels",
    ],
    image: "/images/archive/05-real-estate.jpg",
    imageAlt: "Monochrome architectural scale model of a cantilevered pavilion representing CeylonForce Real Estate",
    hueShift: 96,
  },
  {
    id: "006",
    year: "06",
    shortLabel: "MEDIA",
    title: "MEDIA & CREATIVE",
    subtitle: "Brand experiences and creative platforms that capture attention.",
    code: "MEDIA / BRAND · IMMERSIVE / 006",
    capabilities: [
      "Brand Systems",
      "Content Platforms",
      "Creative Direction",
      "Immersive Experiences",
      "Campaign Systems",
    ],
    image: "/images/archive/06-media-creative.jpg",
    imageAlt: "Matte-black cinema lens barrel and optical glass cylinder representing CeylonForce Media and Creative",
    hueShift: 120,
  },
  {
    id: "007",
    year: "07",
    shortLabel: "DIGITAL",
    title: "DIGITAL ASSETS",
    subtitle: "Commerce and asset management platforms for the digital economy.",
    code: "DIGITAL / STOREFRONTS · GROWTH / 007",
    capabilities: [
      "E-Commerce",
      "Digital Storefronts",
      "Payment Systems",
      "Asset Management",
      "Growth Funnels",
    ],
    image: "/images/archive/07-digital-assets.jpg",
    imageAlt: "Precision-milled obsidian and brushed chrome polyhedron artifact representing CeylonForce Digital Assets",
    hueShift: 144,
  },
];
