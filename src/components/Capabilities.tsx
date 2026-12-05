import { useRef } from 'react'
import { services } from '../data/services'
import { soundEngine } from '../audio/soundEngine'
import { useHatomReveal } from '../hooks/useHatomReveal'
import ScrambleText from './ScrambleText'

export default function Capabilities() {
  const sectionRef = useRef<HTMLElement>(null)
  useHatomReveal(sectionRef)

  return (
    <section ref={sectionRef} id="capabilities" className="cf-cap cf-story-chapter">
      <div className="cf-cap__inner">
        <div className="cf-chapter-meta" data-hatom-fade="">
          <span className="cf-exp__badge">PHASE 08</span>
          <span className="cf-chapter-coord">08 CAPABILITIES // NEON SKYLINE CANYON</span>
        </div>

        <header className="cf-cap__header">
          <h2 className="cf-cap__heading" data-hatom-heading="">
            EIGHT
            <br />
            <em className="cf-serif">Capabilities.</em>
          </h2>
        </header>

        <ul className="cf-services-list" data-hatom-group="" role="list" aria-label="Our services">
          {services.map((svc) => {
            const titleText = svc.title.replace(/\n/g, ' ')
            return (
              <li
                key={svc.number}
                className="cf-service-row"
                data-hatom-item=""
                onMouseEnter={() => soundEngine.playHoverTick()}
              >
                <span className="cf-service-row__num">{svc.number}</span>
                <div className="cf-service-row__body">
                  <ScrambleText
                    as="h3"
                    text={titleText}
                    className="cf-service-row__title cf-hatom-wipe"
                  />
                  <p className="cf-service-row__desc">{svc.description}</p>
                  <ul className="cf-service-row__caps" aria-label={`${titleText} capabilities`}>
                    {svc.capabilities.map((cap) => (
                      <li key={cap}>{cap}</li>
                    ))}
                  </ul>
                </div>
                <span className="cf-service-row__arrow" aria-hidden="true">
                  ↗
                </span>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
