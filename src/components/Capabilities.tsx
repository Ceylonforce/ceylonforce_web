import { useRef, useState } from 'react'
import { services, type ServiceItem } from '../data/services'
import { PARTNER_SECTORS, type DisciplineTrack } from '../data/industries'
import { useEditorialReveal } from '../hooks/useEditorialReveal'
import { useFluidVerticalLens } from '../hooks/useFluidVerticalLens'

export interface CapabilitiesProps {
  onSelectScope?: (scopeTag: string) => void
}

type TrackFilter = 'all' | DisciplineTrack

const TRACK_TABS: Array<{ id: TrackFilter; label: string; count: string }> = [
  { id: 'all', label: 'All Disciplines', count: '08' },
  { id: 'engineering', label: 'Engineering & Platforms', count: '05' },
  { id: 'creative', label: 'Creative, Spatial & Growth', count: '03' },
]

export default function Capabilities({ onSelectScope }: CapabilitiesProps) {
  const sectionRef = useRef<HTMLElement>(null)
  const [activeTrack, setActiveTrack] = useState<TrackFilter>('all')
  useEditorialReveal(sectionRef)
  const { containerRef, lensRef, dropRef, registerItem } = useFluidVerticalLens(activeTrack)

  const visibleServices: ServiceItem[] =
    activeTrack === 'all' ? services : services.filter((s) => s.group === activeTrack)

  const handleCardPointerMove = (e: React.PointerEvent<HTMLLIElement>) => {
    const el = e.currentTarget
    const rect = el.getBoundingClientRect()
    if (!rect.width || !rect.height) return
    const x = ((e.clientX - rect.left) / rect.width) * 100
    const y = ((e.clientY - rect.top) / rect.height) * 100
    el.style.setProperty('--gx', `${x.toFixed(1)}%`)
    el.style.setProperty('--gy', `${y.toFixed(1)}%`)
  }

  return (
    <section ref={sectionRef} id="capabilities" className="ed-section ed-capabilities">
      {/* Ambient studio light orbs behind refractive glass surfaces */}
      <div className="ed-cap-ambient" aria-hidden="true">
        <span className="ed-cap-orb ed-cap-orb--a" />
        <span className="ed-cap-orb ed-cap-orb--b" />
      </div>

      <div className="ed-grid ed-section__head">
        <div className="ed-col-label" aria-hidden="true" />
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

      <div
        ref={containerRef}
        className="ed-process-bubbles ed-cap-bubbles"
        data-reveal=""
        role="tablist"
        aria-label="Filter disciplines by track"
      >
        <span ref={lensRef} className="ed-process-bubble__lens" aria-hidden="true">
          <span ref={dropRef} className="ed-process-bubble__drop" />
        </span>
        {TRACK_TABS.map((tab) => {
          const isSelected = activeTrack === tab.id
          return (
            <button
              key={tab.id}
              ref={(el) => registerItem(tab.id, el)}
              type="button"
              role="tab"
              aria-selected={isSelected}
              className={`ed-process-bubble ${isSelected ? 'is-active' : ''}`}
              onClick={() => setActiveTrack(tab.id)}
            >
              <span className="ed-process-bubble__idx">({tab.count})</span>
              <span className="ed-process-bubble__title">{tab.label}</span>
            </button>
          )
        })}
      </div>

      <ul className="ed-cap-grid" role="list" data-reveal="">
        {visibleServices.map((svc) => (
          <li
            key={svc.number}
            className="ed-cap-card"
            onPointerMove={handleCardPointerMove}
          >
            <div className="ed-cap-card__inner">
              <div className="ed-cap-card__top">
                <h3 className="ed-cap-card__title">{svc.title}</h3>
                <span className="ed-cap-card__ghost" aria-hidden="true">
                  {svc.number}
                </span>
              </div>
              <p className="ed-cap-card__desc">{svc.description}</p>

              <ul
                className="ed-cap-card__list"
                role="list"
                aria-label={`${svc.title} deliverables`}
              >
                {svc.capabilities.map((cap) => (
                  <li key={cap} className="ed-cap-card__item">
                    {cap}
                  </li>
                ))}
              </ul>

              <div className="ed-cap-card__foot">
                <span className="ed-cap-card__scope">{svc.scopeTag}</span>
                <a
                  href="#contact"
                  className="ed-cap-card__cta"
                  onClick={(e) => {
                    if (!onSelectScope) return
                    e.preventDefault()
                    onSelectScope(svc.scopeTag)
                  }}
                >
                  <span>Start a project</span>
                  <span className="ed-arrow" aria-hidden="true">
                    ↗
                  </span>
                </a>
              </div>
            </div>
          </li>
        ))}
      </ul>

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
