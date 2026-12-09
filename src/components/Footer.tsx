import { brand, contact, nav } from '../data/content'

export interface FooterProps {
  onNavigateHref?: (href: string) => void
}

export default function Footer({ onNavigateHref }: FooterProps) {
  const handleNav = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (!onNavigateHref) return
    e.preventDefault()
    onNavigateHref(href)
  }

  return (
    <footer className="ed-footer" id="footer">
      <div className="ed-footer__inner">
        <div className="ed-footer__grid">
          <div className="ed-footer__col">
            <picture className="ed-footer__logo-pic">
              <source srcSet="/ceylonforce-logo-white.webp" type="image/webp" />
              <img
                src="/ceylonforce-logo-white.png"
                alt="CeylonForce"
                width={154}
                height={56}
                loading="lazy"
                className="ed-footer__logo"
              />
            </picture>
            <p className="ed-footer__sub">{brand.subtitle}</p>
            <div className="ed-footer__origin">
              <svg
                viewBox="0 0 36 18"
                width="26"
                height="13"
                className="ed-footer__flag"
                role="img"
                aria-label="Sri Lanka"
              >
                {/* Gold outer border */}
                <rect x="0" y="0" width="36" height="18" rx="2" fill="#FFBE29" />
                {/* Left green & saffron vertical stripes */}
                <rect x="1.5" y="1.5" width="4.4" height="15" fill="#00534E" />
                <rect x="6.6" y="1.5" width="4.4" height="15" fill="#EB7400" />
                {/* Maroon field */}
                <rect x="12.5" y="1.5" width="22" height="15" fill="#8D153A" />
                {/* 4 subtle corner Bo leaves */}
                <circle cx="14.5" cy="3.5" r="0.9" fill="#FFBE29" />
                <circle cx="32.5" cy="3.5" r="0.9" fill="#FFBE29" />
                <circle cx="14.5" cy="14.5" r="0.9" fill="#FFBE29" />
                <circle cx="32.5" cy="14.5" r="0.9" fill="#FFBE29" />
                {/* Minimal golden lion & sword emblem */}
                <path
                  d="M18.2 12.2h9.2v-1.2h-1.2l-0.6-3.1c-0.3-1.4-1.5-2.2-2.9-2.2h-2.1l-0.9 1.6h1.7l0.4 1.8h-2.6l-0.7 1.9h-0.3v1.2z"
                  fill="#FFBE29"
                />
                <rect x="16.4" y="4.9" width="1.1" height="6.2" rx="0.4" fill="#FFBE29" />
              </svg>
              <span>{brand.origin}</span>
            </div>
          </div>

          <nav className="ed-footer__col" aria-label="Footer navigation">
            <span className="ed-footer__eyebrow">Directory</span>
            <ul className="ed-footer__list" role="list">
              {nav.map((item) => (
                <li key={item.href}>
                  <a href={item.href} onClick={(e) => handleNav(e, item.href)}>
                    ({item.index}) {item.label}
                  </a>
                </li>
              ))}
              <li>
                <a href="#contact" onClick={(e) => handleNav(e, '#contact')}>
                  (05) Contact
                </a>
              </li>
            </ul>
          </nav>

          <div className="ed-footer__col">
            <span className="ed-footer__eyebrow">Direct Contact</span>
            <ul className="ed-footer__list" role="list">
              <li>
                <a href={`mailto:${contact.email}`}>{contact.email}</a>
              </li>
              <li>
                <a href={contact.whatsapp} target="_blank" rel="noreferrer">
                  WhatsApp: {contact.whatsappDisplay} ↗
                </a>
              </li>
              <li>
                <a href={`tel:${contact.phone.replace(/\s/g, '')}`}>
                  Phone: {contact.phone}
                </a>
              </li>
            </ul>
          </div>

          <div className="ed-footer__col">
            <span className="ed-footer__eyebrow">Social</span>
            <ul className="ed-footer__list" role="list">
              <li>
                <a href={contact.instagram} target="_blank" rel="noreferrer">
                  Instagram ↗
                </a>
              </li>
              <li>
                <a href={contact.tiktok} target="_blank" rel="noreferrer">
                  TikTok ↗
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="ed-footer__wordmark" aria-hidden="true">
          CEYLONFORCE.
        </div>

        <div className="ed-footer__bottom">
          <span>{brand.copyright}</span>
          <a
            href="#top"
            className="ed-footer__top"
            onClick={(e) => handleNav(e, '#top')}
          >
            Back to top ↑
          </a>
        </div>
      </div>
    </footer>
  )
}
