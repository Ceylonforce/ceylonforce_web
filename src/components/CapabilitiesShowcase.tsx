import { useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { services } from '../data/services'
import { industries } from '../data/industries'
import { WireframeCube, WireframeTorus, WireframeWaveMesh } from './WireframeVisuals'

const pillarCards = [
  {
    code: '01 // WEB & COMMERCE',
    title: 'Web, E-Commerce & Digital Menus',
    description:
      'Fast, SEO-ready business websites, conversion-led e-commerce platforms (100 to 1,000+ products) with payment gateways, and interactive QR digital menus.',
    Visual: WireframeTorus,
  },
  {
    code: '02 // SYSTEMS & MOBILE',
    title: 'Custom Software, POS & Native iOS',
    description:
      'Cloud and offline Point-of-Sale systems, operational dashboards, API integrations, and native Swift iOS apps for booking, AR try-on, and enterprise operations.',
    Visual: WireframeCube,
  },
  {
    code: '03 // INTELLIGENCE & GROWTH',
    title: 'AI Automation, 3D Web & Growth',
    description:
      'Practical AI customer assistants, workflow automation, interactive 3D WebGL & AR/VR product showcases, technical SEO, and AI search visibility (GEO).',
    Visual: WireframeWaveMesh,
  },
]

export default function CapabilitiesShowcase() {
  const [expanded, setExpanded] = useState(false)

  return (
    <section id="capabilities" className="cf-section">
      <div className="cf-container">
        <div className="cf-section-head">
          <h2 className="cf-section-title">
            Transforming ideas into
            <br />
            digital systems
          </h2>
          <button
            type="button"
            className="cf-pill cf-pill--white"
            onClick={() => setExpanded((v) => !v)}
          >
            {expanded ? 'Hide Full Matrix' : 'All 8 Capabilities'}{' '}
            <ArrowRight size={14} aria-hidden="true" />
          </button>
        </div>

        <div className="cf-cap-stack">
          {pillarCards.map(({ title, description, Visual }) => (
            <article key={title} className="cf-cap-wide">
              <div>
                <h3 className="cf-cap-wide__title" style={{ marginTop: 0 }}>
                  {title}
                </h3>
                <p className="cf-cap-wide__desc">{description}</p>
              </div>
              <div className="cf-cap-wide__visual">
                <Visual />
              </div>
            </article>
          ))}
        </div>

        {expanded && (
          <div style={{ marginTop: 28 }}>
            <div className="cf-subbar">
              <div className="cf-subbar__left">
                <span className="cf-subbar__label">All 8 Capabilities &amp; 7 Core Sectors</span>
                <span className="cf-subbar__note">
                  Full-stack delivery engineered around how your sector sells
                </span>
              </div>
            </div>

            <div className="cf-all-caps-grid">
              {services.map((svc) => (
                <div key={svc.number} className="cf-mini-cap-card">
                  <span className="cf-eyebrow">{svc.number} // CAPABILITY</span>
                  <h4>{svc.title.replace(/\n/g, ' ')}</h4>
                  <p>{svc.description}</p>
                  <div className="cf-tag-row">
                    {svc.capabilities.slice(0, 3).map((c) => (
                      <span key={c} className="cf-tag">
                        {c}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="cf-tag-row" style={{ marginTop: 18 }} aria-label="Sectors served">
              {industries.map((ind) => (
                <span key={ind.index} className="cf-tag">
                  {ind.index} · {ind.name}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
