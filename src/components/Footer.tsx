import { brand, contact, nav } from '../data/content'
import { scrollToPosition } from '../hooks/useLenis'
import { soundEngine } from '../audio/soundEngine'

export default function Footer() {
  return (
    <footer className="cf-footer" id="footer">
      <div className="cf-footer__inner">
        <div className="cf-footer__top">
          <div className="cf-footer__brand">
            <a
              href="#top"
              className="cf-footer__wordmark"
              aria-label="CeylonForce home"
              onClick={(e) => {
                e.preventDefault()
                soundEngine.playClick()
                scrollToPosition(0)
              }}
            >
              <img src="/ceylonforce-logo.png" alt="CeylonForce" className="cf-footer__logo" />
            </a>
            <p className="cf-footer__sub">{brand.subtitle}</p>
          </div>

          <nav className="cf-footer__nav" aria-label="Footer navigation">
            {nav.map((item) => (
              <a
                key={item.label}
                href={item.href}
                className="cf-footer__nav-link"
                onMouseEnter={() => soundEngine.playHoverTick()}
              >
                {item.label}
              </a>
            ))}
            <a
              href="#archive"
              className="cf-footer__nav-link"
              onMouseEnter={() => soundEngine.playHoverTick()}
            >
              VERTICALS
            </a>
          </nav>

          <div className="cf-footer__contact">
            <a href={`mailto:${contact.email}`} className="cf-footer__contact-link">
              {contact.email}
            </a>
            <a
              href={contact.whatsapp}
              target="_blank"
              rel="noreferrer"
              className="cf-footer__contact-link"
            >
              {contact.whatsappDisplay} (WhatsApp)
            </a>
            <a
              href={`tel:${contact.phone.replace(/\s/g, '')}`}
              className="cf-footer__contact-link"
            >
              {contact.phone}
            </a>
            <div className="cf-footer__socials">
              <a
                href={contact.instagram}
                target="_blank"
                rel="noreferrer"
                className="cf-footer__social"
              >
                INSTAGRAM ↗
              </a>
              <a
                href={contact.tiktok}
                target="_blank"
                rel="noreferrer"
                className="cf-footer__social"
              >
                TIKTOK ↗
              </a>
            </div>
          </div>
        </div>

        <div className="cf-footer__bottom">
          <span>{brand.copyright}</span>
          <button
            type="button"
            className="cf-footer__top-btn"
            onClick={() => {
              soundEngine.playClick()
              scrollToPosition(0)
            }}
          >
            BACK TO PHASE 01 ↑
          </button>
          <span>{brand.company}</span>
        </div>
      </div>
    </footer>
  )
}
