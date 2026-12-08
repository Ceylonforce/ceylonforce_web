import { useState } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { process as processSteps } from '../data/content'
import { StarburstCompass } from './WireframeVisuals'

const stepDetails = [
  'We audit your business model, customers, operational bottlenecks, and revenue goals so every technical decision serves a clear commercial outcome.',
  'We map site architecture, user journeys, technical SEO foundation, and the exact software stack before writing a single line of production code.',
  'We build fast, responsive, maintainable software—from websites and POS terminals to native iOS apps and 3D WebGL experiences—with measurable conversion paths.',
  'We track real-world performance, refine conversion bottlenecks, and expand features and automation workflows as your demand grows.',
]

export default function ProcessSection() {
  const [activeIndex, setActiveIndex] = useState(0)
  const step = processSteps[activeIndex] ?? processSteps[0]

  const goPrev = () =>
    setActiveIndex((prev) => (prev - 1 + processSteps.length) % processSteps.length)
  const goNext = () => setActiveIndex((prev) => (prev + 1) % processSteps.length)

  return (
    <section id="process" className="cf-section">
      <div className="cf-container">
        <div className="cf-section-head">
          <h2 className="cf-section-title">How we bring systems to life</h2>
          <a href="#contact" className="cf-pill cf-pill--white">
            Start a Project <ArrowRight size={14} aria-hidden="true" />
          </a>
        </div>

        <div className="cf-process-card">
          <div className="cf-process-card__main">
            <div>
              <h3 className="cf-process-card__step-title" style={{ marginTop: 0 }}>
                {step.index}. {step.title.charAt(0) + step.title.slice(1).toLowerCase()}
              </h3>
              <p className="cf-process-card__step-desc">
                {step.body} {stepDetails[activeIndex]}
              </p>
            </div>

            <div className="cf-process-card__emblem-wrap">
              <span className="cf-process-card__counter">
                {step.index} / 0{processSteps.length}
              </span>
              <StarburstCompass activeIndex={activeIndex} />
              <div className="cf-process-card__arrows">
                <button
                  type="button"
                  className="cf-arrow-btn"
                  aria-label="Previous process step"
                  onClick={goPrev}
                >
                  <ArrowLeft size={15} />
                </button>
                <button
                  type="button"
                  className="cf-arrow-btn cf-arrow-btn--next"
                  aria-label="Next process step"
                  onClick={goNext}
                >
                  <ArrowRight size={15} />
                </button>
              </div>
            </div>
          </div>

          <div className="cf-process-tabs" role="tablist" aria-label="Delivery process stages">
            {processSteps.map((s, idx) => (
              <button
                key={s.index}
                type="button"
                role="tab"
                aria-selected={idx === activeIndex}
                className={`cf-process-tab ${idx === activeIndex ? 'is-active' : ''}`}
                onClick={() => setActiveIndex(idx)}
              >
                <span className="cf-process-dot" aria-hidden="true" />
                <span>
                  {s.index} {s.title.charAt(0) + s.title.slice(1).toLowerCase()}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
