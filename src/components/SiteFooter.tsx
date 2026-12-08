import { brand, contact } from '../data/content'
import { industries } from '../data/industries'
import RollText from './RollText'

const solutionLinks = [
  'Business Websites',
  'Cloud & Local POS',
  'E-Commerce Systems',
  'Creative Portfolios',
  'Native iOS Apps',
  'Digital Menus & Invitations',
  'AI & 3D Web',
]

const wordmarkChars = 'ceylonforce'.split('')

export default function SiteFooter() {
  return (
    <footer className="cf-footer" id="footer">
      <div className="cf-container">
        <div className="cf-footer__grid">
          <div>
            <a href="#top" className="cf-logo-link" aria-label="CeylonForce home">
              <img
                src="/ceylonforce-wordmark.png"
                alt="CeylonForce"
                className="cf-logo-img"
                width={136}
                height={48}
              />
            </a>
            <p className="cf-footer__tagline">
              {brand.subtitle}. Based in Sri Lanka, delivering websites, POS software, e-commerce,
              iOS apps, and 3D web experiences worldwide.
            </p>
            <a
              href="https://ceylonforce.com"
              className="cf-eyebrow"
              style={{ color: 'var(--accent)' }}
            >
              ceylonforce.com
            </a>
          </div>

          <div>
            <h3 className="cf-footer__col-title">SOLUTIONS</h3>
            <ul className="cf-footer__list">
              {solutionLinks.map((item) => (
                <li key={item}>
                  <a href="#solutions">
                    <RollText text={item} />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="cf-footer__col-title">SECTORS</h3>
            <ul className="cf-footer__list">
              {industries.map((ind) => (
                <li key={ind.index}>
                  <a href="#capabilities">
                    <RollText text={ind.name.charAt(0) + ind.name.slice(1).toLowerCase()} />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="cf-footer__col-title">CONNECT</h3>
            <ul className="cf-footer__list">
              <li>
                <a href={`tel:${contact.phone.replace(/\s/g, '')}`}>{contact.phone}</a>
              </li>
              <li>
                <a href={`mailto:${contact.email}`}>{contact.email}</a>
              </li>
              <li>
                <a href={contact.whatsapp} target="_blank" rel="noreferrer">
                  WhatsApp Direct
                </a>
              </li>
              <li>
                <a href={contact.instagram} target="_blank" rel="noreferrer">
                  Instagram (@ceylonforce)
                </a>
              </li>
              <li>
                <a href={contact.tiktok} target="_blank" rel="noreferrer">
                  TikTok (@ceylonforce)
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="cf-footer__bottom">
          <span>{brand.copyright}</span>
          <span>Sri Lanka · Delivering Worldwide</span>
        </div>
      </div>

      <div className="cf-footer__wordmark-wrap" aria-hidden="true">
        <div className="cf-footer__wordmark">
          {wordmarkChars.map((ch, idx) => (
            <span key={idx} className="cf-footer-char">
              {ch}
            </span>
          ))}
        </div>
      </div>
    </footer>
  )
}
