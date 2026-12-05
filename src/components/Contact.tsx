import { useRef } from 'react'
import { contact } from '../data/content'
import { soundEngine } from '../audio/soundEngine'
import { useHatomReveal } from '../hooks/useHatomReveal'
import ScrambleText from './ScrambleText'
import sriLankaFlag from '../assets/sri-lanka-waving-flag.webp'

export default function Contact() {
  const sectionRef = useRef<HTMLElement>(null)
  useHatomReveal(sectionRef)

  return (
    <section ref={sectionRef} id="contact" className="cf-contact cf-story-chapter">
      <div className="cf-contact__inner">
        <div className="cf-chapter-meta" data-hatom-fade="">
          <span className="cf-exp__badge">PHASE 10</span>
          <span className="cf-chapter-coord">INITIATE CONTACT // GLOBAL DELIVERY</span>
        </div>

        <h2 className="cf-contact__heading" data-hatom-heading="" aria-label="Let's build what's next">
          <span className="cf-contact__line-wrap">
            <span className="cf-contact__line">LET'S BUILD</span>
          </span>
          <span className="cf-contact__line-wrap cf-contact__line-wrap--indent">
            <span className="cf-contact__line cf-serif">what's next.</span>
          </span>
        </h2>

        <div className="cf-contact__links" data-hatom-group="">
          <a
            href={contact.whatsapp}
            target="_blank"
            rel="noreferrer"
            className="cf-contact__link cf-contact__link--primary cf-hatom-glass"
            data-hatom-item=""
            aria-label="Chat on WhatsApp"
            onMouseEnter={() => soundEngine.playHoverTick()}
            onClick={() => soundEngine.playClick()}
          >
            <ScrambleText text="WHATSAPP" className="cf-contact__link-label" />
            <span className="cf-contact__link-value">{contact.whatsappDisplay}</span>
            <span className="cf-contact__link-arrow" aria-hidden="true">
              ↗
            </span>
          </a>

          <a
            href={`mailto:${contact.email}`}
            className="cf-contact__link cf-hatom-glass"
            data-hatom-item=""
            aria-label="Send an email"
            onMouseEnter={() => soundEngine.playHoverTick()}
            onClick={() => soundEngine.playClick()}
          >
            <ScrambleText text="EMAIL" className="cf-contact__link-label" />
            <span className="cf-contact__link-value">{contact.email}</span>
            <span className="cf-contact__link-arrow" aria-hidden="true">
              ↗
            </span>
          </a>

          <a
            href={`tel:${contact.phone.replace(/\s/g, '')}`}
            className="cf-contact__link cf-hatom-glass"
            data-hatom-item=""
            aria-label="Call us"
            onMouseEnter={() => soundEngine.playHoverTick()}
            onClick={() => soundEngine.playClick()}
          >
            <ScrambleText text="PHONE" className="cf-contact__link-label" />
            <span className="cf-contact__link-value">{contact.phone}</span>
            <span className="cf-contact__link-arrow" aria-hidden="true">
              ↗
            </span>
          </a>
        </div>

        <div className="cf-contact__origin-bar" data-hatom-fade="">
          <p className="cf-contact__note">Based in Sri Lanka. Working globally.</p>
          <span className="cf-contact__flag" role="img" aria-label="Sri Lanka flag">
            <img src={sriLankaFlag} alt="Sri Lanka flag" className="cf-contact__flag-img" />
          </span>
        </div>
      </div>
    </section>
  )
}
