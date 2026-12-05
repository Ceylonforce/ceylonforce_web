import { useRef } from 'react'
import { process as processSteps } from '../data/content'
import { soundEngine } from '../audio/soundEngine'
import { useHatomReveal } from '../hooks/useHatomReveal'
import ScrambleText from './ScrambleText'

export default function ForceSection() {
  const sectionRef = useRef<HTMLElement>(null)
  useHatomReveal(sectionRef)

  return (
    <section ref={sectionRef} id="about" className="cf-force cf-story-chapter">
      <div className="cf-force__inner">
        <div className="cf-chapter-meta" data-hatom-fade="">
          <span className="cf-exp__badge">PHASE 06</span>
          <span className="cf-chapter-coord">THE FORCE // SIGIRIYA &amp; ANURADHAPURA HORIZON</span>
        </div>

        <div className="cf-force__heading-wrap">
          <h2 className="cf-force__heading" data-hatom-heading="">
            7 Industries.
            <br />
            <em className="cf-serif">One Force.</em>
          </h2>
        </div>

        <p className="cf-force__body" data-hatom-fade="">
          We are performing across Technology, Media, Trading, Real Estate, Automobile, Digital
          Assets and Retail.
        </p>

        <p
          className="cf-force__statement"
          data-hatom-fade=""
          aria-label="We don't just make websites. We build digital systems that help businesses grow."
        >
          WE DON'T JUST MAKE WEBSITES. WE BUILD DIGITAL SYSTEMS THAT HELP BUSINESSES GROW.
        </p>

        <div className="cf-process" data-hatom-group="" aria-label="Our process">
          {processSteps.map((step) => (
            <div
              key={step.index}
              className="cf-process__item cf-hatom-glass"
              data-hatom-item=""
              onMouseEnter={() => soundEngine.playHoverTick()}
            >
              <span className="cf-process__index">{step.index}</span>
              <div className="cf-process__content">
                <ScrambleText as="h3" text={step.title} className="cf-process__title" />
                <p className="cf-process__body">{step.body}</p>
              </div>
              <span className="cf-process__arrow" aria-hidden="true">
                ↗
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
