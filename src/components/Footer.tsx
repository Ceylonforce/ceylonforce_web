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
              <picture className="ed-footer__flag-pic">
                <source srcSet="/sri-lanka-flag.webp" type="image/webp" />
                <img
                  src="/sri-lanka-flag.png"
                  alt="Sri Lanka"
                  width={64}
                  height={43}
                  loading="lazy"
                  className="ed-footer__flag"
                />
              </picture>
              <span className="ed-footer__origin-text">
                <span>
                  Based in <span className="ed-footer__sri-lanka">Sri Lanka.</span>
                </span>
                <span>Delivering worldwide</span>
              </span>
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
              <li>
                <a href={contact.linkedin} target="_blank" rel="noreferrer">
                  LinkedIn ↗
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
