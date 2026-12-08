import { useRef, useState } from 'react'
import { services, type ServiceItem } from '../data/services'
import { PARTNER_SECTORS } from '../data/industries'
import { useEditorialReveal } from '../hooks/useEditorialReveal'
import { useFluidVerticalLens } from '../hooks/useFluidVerticalLens'

export interface CapabilitiesProps {
  onSelectScope?: (scopeTag: string) => void
}

export default function Capabilities({ onSelectScope }: CapabilitiesProps) {
  const sectionRef = useRef<HTMLElement>(null)
  const [activeNumber, setActiveNumber] = useState<string>(services[0].number)
  useEditorialReveal(sectionRef)

  const engineeringServices = services.filter((s) => s.group === 'engineering')
  const creativeServices = services.filter((s) => s.group === 'creative')
  const activeService: ServiceItem =
    services.find((s) => s.number === activeNumber) ?? services[0]
  const { containerRef, lensRef, dropRef, registerItem } = useFluidVerticalLens(activeService.number)

  const renderServiceButton = (svc: ServiceItem) => {
    const isActive = svc.number === activeService.number
    return (
      <button
        key={svc.number}
        ref={(el) => registerItem(svc.number, el)}
        type="button"
        className={`ed-split__btn ${isActive ? 'is-active' : ''}`}
        aria-expanded={isActive}
        aria-controls="ed-capability-detail-panel"
        onClick={() => setActiveNumber(svc.number)}
      >
        <span className="ed-split__btn-left">
          <span className="ed-idx">({svc.number})</span>
          <span className="ed-split__btn-title">{svc.title}</span>
        </span>
        <span className="ed-split__btn-right">
          <span className="ed-split__arrow" aria-hidden="true">
            ↗
          </span>
        </span>
      </button>
    )
  }

  return (
    <section ref={sectionRef} id="capabilities" className="ed-section ed-capabilities">
      <div className="ed-grid ed-section__head">
        <div className="ed-col-label" data-reveal="">
          <span className="ed-section-label">(Capabilities)</span>
        </div>
        <div className="ed-col-main" data-reveal="">
          <h2 className="ed-heading">
            Eight Core <em className="ed-serif">Disciplines.</em>
          </h2>
          <p className="ed-sub">
            From SEO-ready business websites and retail POS workflows to interactive 3D showcases
            and practical AI automation — executed under one studio roof.
          </p>
        </div>
      </div>

      <div className="ed-split" data-reveal="">
        <div ref={containerRef} className="ed-split__master" role="region" aria-label="Studio capabilities">
          <span ref={lensRef} className="ed-split__lens" aria-hidden="true">
            <span ref={dropRef} className="ed-split__lens-drop" />
          </span>
          <div className="ed-split__group">
            <span className="ed-group-eyebrow">
              <i className="ed-dot ed-dot--solid" aria-hidden="true" />
              Engineering &amp; Platforms
            </span>
            <div className="ed-split__list">{engineeringServices.map(renderServiceButton)}</div>
          </div>

          <div className="ed-split__group">
            <span className="ed-group-eyebrow">
              <i className="ed-dot ed-dot--hollow" aria-hidden="true" />
              Creative, Spatial &amp; Growth
            </span>
            <div className="ed-split__list">{creativeServices.map(renderServiceButton)}</div>
          </div>
        </div>

        <div
          id="ed-capability-detail-panel"
          key={activeService.number}
          className="ed-split__detail ed-cap-panel"
          aria-live="polite"
        >
          <div className="ed-detail-head">
            <div className="ed-detail-head__meta">
              <span className="ed-pill">
                {activeService.group === 'engineering'
                  ? 'Engineering & Platforms'
                  : 'Creative, Spatial & Growth'}
              </span>
              <span className="ed-idx">({activeService.number} / 08)</span>
            </div>
            <h3 className="ed-cap-panel__title">{activeService.title}</h3>
            <p className="ed-cap-panel__desc">{activeService.description}</p>
          </div>

          <ul
            className="ed-cap-panel__list"
            role="list"
            aria-label={`${activeService.title} deliverables`}
          >
            {activeService.capabilities.map((cap) => (
              <li key={cap} className="ed-cap-panel__item">
                {cap}
              </li>
            ))}
          </ul>

          <div className="ed-cap-panel__foot">
            <a
              href="#contact"
              className="ed-btn"
              onClick={(e) => {
                if (!onSelectScope) return
                e.preventDefault()
                onSelectScope(activeService.scopeTag)
              }}
            >
              <span>Start a project</span>
              <span className="ed-arrow" aria-hidden="true">
                ↗
              </span>
            </a>
          </div>
        </div>
      </div>

      {/* Combined Partner Sectors Grid Inside Capabilities */}
      <div className="ed-sectors" data-reveal="">
        <div className="ed-sectors__head">
          <span className="ed-group-eyebrow">
            <i className="ed-dot ed-dot--solid" aria-hidden="true" />
            Industries We Engineer For
          </span>
          <p className="ed-sectors__sub">
            Tailored software architecture aligned around how your sector operates and sells.
          </p>
        </div>

        <ul className="ed-sectors__grid" role="list">
          {PARTNER_SECTORS.map((sector) => (
            <li key={sector.index} className="ed-sector-card">
              <div className="ed-sector-card__top">
                <span className="ed-idx">({sector.index})</span>
                <h3 className="ed-sector-card__name">{sector.name}</h3>
              </div>
              <p className="ed-sector-card__desc">{sector.description}</p>
              <div className="ed-sector-card__tags">
                {sector.deliverables.map((d) => (
                  <span key={d} className="ed-tag">
                    {d}
                  </span>
                ))}
              </div>
              <a
                href="#contact"
                className="ed-inline-link ed-inline-link--muted"
                onClick={(e) => {
                  if (!onSelectScope) return
                  e.preventDefault()
                  onSelectScope('Mobile / Custom Software')
                }}
              >
                <span>Scope for {sector.name}</span>
                <span className="ed-arrow" aria-hidden="true">
                  ↗
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
