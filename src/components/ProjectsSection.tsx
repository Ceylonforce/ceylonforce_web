import { useMemo, useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { industries, type ServiceCard } from '../data/industries'

const techCards: ServiceCard[] = industries.find((i) => i.index === '01')?.pricingCards ?? []

export default function ProjectsSection({
  showPackages,
  onTogglePackages,
  onSelectPackage,
}: {
  showPackages: boolean
  onTogglePackages: () => void
  onSelectPackage: (title: string) => void
}) {
  const categories = useMemo(() => {
    const seen = new Set<string>()
    const list: string[] = ['All']
    for (const card of techCards) {
      if (card.category && !seen.has(card.category)) {
        seen.add(card.category)
        list.push(card.category)
      }
    }
    return list
  }, [])

  const [activeCat, setActiveCat] = useState('All')

  const filteredCards = useMemo(
    () => techCards.filter((c) => activeCat === 'All' || c.category === activeCat),
    [activeCat],
  )

  return (
    <section id="solutions" className="cf-section">
      <div className="cf-container">
        <div className="cf-section-head">
          <h2 className="cf-section-title">
            How we help
            <br />
            businesses scale
          </h2>
          <button type="button" className="cf-pill cf-pill--white" onClick={onTogglePackages}>
            {showPackages ? 'Hide Pricing' : 'View LKR Pricing'}{' '}
            <ArrowRight size={14} aria-hidden="true" />
          </button>
        </div>

        <div className="cf-subbar">
          <div className="cf-subbar__left">
            <span className="cf-subbar__label">Projects &amp; Live Suite</span>
            <span className="cf-subbar__note">
              Transparent LKR packages for websites, POS software, e-commerce, and iOS builds
            </span>
          </div>
          <button type="button" className="cf-pill cf-pill--dark" onClick={onTogglePackages}>
            {showPackages ? 'Collapse Packages' : 'All 19 Packages'} <ArrowRight size={14} aria-hidden="true" />
          </button>
        </div>

        <div className="cf-projects-grid">
          {/* Card 1: CeylonForce Technology Suite */}
          <article className="cf-project-card">
            <div className="cf-project-card__stage" aria-hidden="true">
              <div className="cf-ui-window">
                <div className="cf-ui-window__bar">
                  <div className="cf-ui-dots">
                    <span />
                    <span />
                    <span />
                  </div>
                  <span>ceylonforce.com/solutions</span>
                  <span>LKR LIVE</span>
                </div>
                <div className="cf-ui-split">
                  <div className="cf-ui-preview-box">
                    <svg viewBox="0 0 84 84" className="w-[74px] h-[74px]">
                      <polygon
                        points="42,10 72,26 72,58 42,74 12,58 12,26"
                        fill="rgba(184,220,255,0.08)"
                        stroke="#b8dcff"
                        strokeWidth="1.2"
                      />
                      <polyline
                        points="12,26 42,42 72,26"
                        fill="none"
                        stroke="rgba(255,255,255,0.6)"
                        strokeWidth="1.1"
                      />
                      <line
                        x1="42"
                        y1="42"
                        x2="42"
                        y2="74"
                        stroke="rgba(255,255,255,0.6)"
                        strokeWidth="1.1"
                      />
                    </svg>
                  </div>
                  <div className="cf-ui-spec">
                    <div>
                      <div className="cf-ui-spec__title">Technology Suite</div>
                      <div className="cf-ui-spec__row">
                        <span>Websites (10p)</span>
                        <span>LKR 25,900</span>
                      </div>
                      <div className="cf-ui-spec__row">
                        <span>E-Commerce</span>
                        <span>LKR 55,900+</span>
                      </div>
                      <div className="cf-ui-spec__row">
                        <span>Native iOS</span>
                        <span>LKR 175,900+</span>
                      </div>
                    </div>
                    <div className="cf-ui-spec__btn">Request Quote →</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="cf-project-card__body">
              <span className="cf-eyebrow">01 // LIVE SUITE</span>
              <h3 className="cf-project-card__title">CeylonForce Technology Suite</h3>
              <p className="cf-project-card__desc">
                Production-grade business websites, tiered online stores (100 to 1,000+ SKUs),
                creative portfolios, digital invitations, and native Swift iOS applications.
              </p>
              <div className="cf-tag-row">
                <span className="cf-tag">Websites</span>
                <span className="cf-tag">E-Commerce</span>
                <span className="cf-tag">Native iOS</span>
              </div>
            </div>
          </article>

          {/* Card 2: Offline-ready POS */}
          <article className="cf-project-card">
            <div className="cf-project-card__stage" aria-hidden="true">
              <div className="cf-ui-window">
                <div className="cf-ui-window__bar">
                  <div className="cf-ui-dots">
                    <span />
                    <span />
                    <span />
                  </div>
                  <span>CEYLONFORCE POS // TERMINAL</span>
                  <span>OFFLINE + CLOUD</span>
                </div>
                <div className="cf-ui-split">
                  <div className="cf-pos-grid">
                    <div className="cf-pos-tile">
                      SKU-101
                      <strong>LKR 1,450</strong>
                    </div>
                    <div className="cf-pos-tile">
                      SKU-102
                      <strong>LKR 2,900</strong>
                    </div>
                    <div className="cf-pos-tile">
                      SKU-103
                      <strong>LKR 850</strong>
                    </div>
                    <div className="cf-pos-tile">
                      SKU-104
                      <strong>LKR 4,200</strong>
                    </div>
                    <div className="cf-pos-tile">
                      SKU-105
                      <strong>LKR 1,950</strong>
                    </div>
                    <div className="cf-pos-tile">
                      SKU-106
                      <strong>LKR 3,100</strong>
                    </div>
                  </div>
                  <div className="cf-ui-spec">
                    <div>
                      <div className="cf-ui-spec__title">Active Checkout</div>
                      <div className="cf-ui-spec__row">
                        <span>Local Standard</span>
                        <span>LKR 24,900</span>
                      </div>
                      <div className="cf-ui-spec__row">
                        <span>Cloud Standard</span>
                        <span>LKR 44,900</span>
                      </div>
                      <div className="cf-ui-spec__row">
                        <span>Cloud Hosting</span>
                        <span>5 Years Incl.</span>
                      </div>
                    </div>
                    <div className="cf-ui-spec__btn">Complete Sale · F9</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="cf-project-card__body">
              <span className="cf-eyebrow">02 // POINT OF SALE</span>
              <h3 className="cf-project-card__title">Offline-ready POS</h3>
              <p className="cf-project-card__desc">
                Fast one-time local installations and 5-year cloud-hosted POS systems featuring
                keyboard shortcuts, multi-device management, and real-time stock tracking.
              </p>
              <div className="cf-tag-row">
                <span className="cf-tag">Cloud POS</span>
                <span className="cf-tag">Local POS</span>
                <span className="cf-tag">Inventory Sync</span>
              </div>
            </div>
          </article>
        </div>

        {/* Expandable Full 19-Package LKR Explorer */}
        {showPackages && (
          <div className="cf-packages-drawer" id="packages-catalog">
            <div className="cf-packages-drawer__top">
              <div>
                <span className="cf-eyebrow">TRANSPARENT LKR PRICING</span>
                <h3 className="cf-project-card__title" style={{ marginBottom: 0 }}>
                  All Production Packages ({filteredCards.length})
                </h3>
              </div>
              <button type="button" className="cf-pill cf-pill--dark" onClick={onTogglePackages}>
                Close Catalog
              </button>
            </div>

            <div className="cf-cat-tabs" role="tablist" aria-label="Package categories">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={activeCat === cat}
                  className={`cf-cat-tab ${activeCat === cat ? 'is-active' : ''}`}
                  onClick={() => setActiveCat(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="cf-pricing-grid">
              {filteredCards.map((card) => (
                <div key={`${card.category}-${card.title}`} className="cf-price-card">
                  <div>
                    <div className="cf-price-card__cat">{card.category}</div>
                    <h4 className="cf-price-card__title">{card.title}</h4>
                    <div className="cf-price-card__amount">
                      <span>{card.badge ?? 'LKR'}</span>
                      {card.price}
                    </div>
                  </div>

                  <ul className="cf-price-card__list">
                    {card.features.map((feat) => (
                      <li key={feat}>{feat}</li>
                    ))}
                  </ul>

                  <a
                    href="#contact"
                    className="cf-pill cf-pill--dark"
                    onClick={() => onSelectPackage(card.title)}
                  >
                    Select Package <ArrowRight size={13} aria-hidden="true" />
                  </a>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
