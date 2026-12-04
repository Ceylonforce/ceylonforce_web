import { useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { industries, type ServiceCard } from '../data/industries'
import { soundEngine } from '../audio/soundEngine'

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger)
}

const tech = industries.find((i) => i.index === '01')
const cards: ServiceCard[] = tech?.pricingCards ?? []

function updateCardSpotlight(e: ReactPointerEvent<HTMLElement>) {
  const el = e.currentTarget
  const rect = el.getBoundingClientRect()
  const x = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 100
  const y = ((e.clientY - rect.top) / Math.max(rect.height, 1)) * 100
  el.style.setProperty('--mx', `${x.toFixed(1)}%`)
  el.style.setProperty('--my', `${y.toFixed(1)}%`)
}

export default function Industries() {
  const categories = useMemo(() => {
    const seen = new Set<string>()
    const list: string[] = []
    for (const c of cards) {
      if (c.category && !seen.has(c.category)) {
        seen.add(c.category)
        list.push(c.category)
      }
    }
    return list
  }, [])

  const sectionRef = useRef<HTMLElement>(null)
  const [activeCategory, setActiveCategory] = useState<string>('All')
  const reduced = useReducedMotion()

  const filtered = cards.filter((c) => activeCategory === 'All' || c.category === activeCategory)

  const categoryIcon = (category: string): string => {
    const icons: Record<string, string> = {
      Websites: '🌐',
      'Point-of-Sale': '💳',
      'E-Commerce': '🛒',
      Portfolios: '📸',
      'Digital Invitations': '💌',
      'Mobile Apps (iOS)': '📱',
    }
    return icons[category] || '✦'
  }

  useEffect(() => {
    const section = sectionRef.current
    if (!section || reduced) return

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.cf-industries__heading',
        { yPercent: 60, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 1,
          ease: 'power3.out',
          scrollTrigger: { trigger: '.cf-industries__heading', start: 'top 85%', once: true },
        },
      )

      gsap.fromTo(
        '.cf-industry-card',
        { y: 36, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.55,
          ease: 'power3.out',
          stagger: 0.06,
          scrollTrigger: { trigger: '.cf-industries__grid', start: 'top 82%', once: true },
        },
      )
    }, section)

    return () => ctx.revert()
  }, [reduced, filtered.length])

  return (
    <section ref={sectionRef} id="industries" className="cf-industries cf-section-cosmic">
      <div className="cf-industries__inner">
        <div className="cf-section-tag-row">
          <span className="cf-neon-pill">02 // LIVE PLATFORMS & VERTICALS</span>
          <span className="cf-section-coord">01 ACTIVE · 06 LAUNCHING</span>
        </div>

        <header className="cf-industries__header">
          <div className="cf-industries__heading-wrap">
            <h2 className="cf-industries__heading">
              07
              <br />
              <em className="cf-serif cf-gradient-text">Industries.</em>
            </h2>
          </div>
          <div className="cf-industries__header-aside">
            <p className="cf-industries__sub">
              CeylonForce operates across seven distinct industry verticals, delivering tailored
              digital systems for each.
            </p>
          </div>
        </header>

        {/* Technology — live with pricing cards */}
        {tech && (
          <>
            <div className="cf-industry-row">
              <div className="cf-industry-row__meta">
                <span className="cf-industry-row__index">{tech.index} // LIVE VERTICAL</span>
                <span className="cf-industry-row__name">{tech.name}</span>
                <p className="cf-industry-row__desc">{tech.description}</p>
              </div>

              <div className="cf-industry-row__caps">
                {tech.capabilities.map((cap) => (
                  <span key={cap} className="cf-industry-row__cap">
                    {cap}
                  </span>
                ))}
              </div>

              {/* Category filter pills */}
              <div className="cf-industries__filters" role="tablist" aria-label="Technology service categories">
                {['All', ...categories].map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={activeCategory === cat}
                    className={`cf-industries__filter ${activeCategory === cat ? 'is-active' : ''}`}
                    onMouseEnter={() => soundEngine.playHoverTick()}
                    onClick={() => {
                      soundEngine.playClick()
                      setActiveCategory(cat)
                    }}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {/* Pricing cards grid */}
              <ul className="cf-industries__grid" role="list">
                {filtered.map((card) => (
                  <li
                    key={`${card.category ?? 'default'}-${card.title}`}
                    className="cf-industry-card"
                    onPointerMove={updateCardSpotlight}
                    onMouseEnter={() => soundEngine.playHoverTick()}
                  >
                    <div className="cf-industry-card__inner">
                      <div className="cf-industry-card__badge">{card.badge}</div>
                      <div className="cf-industry-card__price">
                        <span className="cf-industry-card__price-main">{card.price}</span>
                      </div>
                      <h3 className="cf-industry-card__title">{card.title}</h3>
                      {card.category && (
                        <span className="cf-industry-card__category">{card.category}</span>
                      )}
                      <div className="cf-industry-card__image-wrap">
                        {card.image ? (
                          <img
                            src={card.image}
                            alt={`${card.title} preview`}
                            className="cf-industry-card__image"
                            loading="lazy"
                          />
                        ) : (
                          <div
                            className={`cf-industry-card__placeholder cf-industry-card__placeholder--${(card.category ?? 'default').toLowerCase().replace(/\s+/g, '-')}`}
                          >
                            <span className="cf-industry-card__placeholder-icon">
                              {categoryIcon(card.category ?? 'default')}
                            </span>
                          </div>
                        )}
                      </div>
                      <ul className="cf-industry-card__features" role="list">
                        {card.features.map((f, i) => (
                          <li key={i} className="cf-industry-card__feature">
                            <span aria-hidden="true">›</span> {f}
                          </li>
                        ))}
                      </ul>
                      <a
                        href="#contact"
                        className="cf-industry-card__cta"
                        onClick={() => soundEngine.playClick()}
                      >
                        Get Quote
                      </a>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <a
              href="#contact"
              className="cf-industry-row__cta"
              onClick={() => soundEngine.playClick()}
            >
              START A PROJECT →
            </a>
          </>
        )}

        {/* Coming Soon — upcoming verticals */}
        <div className="cf-coming-soon">
          <h3 className="cf-coming-soon__heading">
            Coming Soon
            <span className="cf-coming-soon__badge">06 Verticals</span>
          </h3>
          <p className="cf-coming-soon__sub">
            New industry platforms launching shortly. Join the waitlist to be first in line.
          </p>

          <ul className="cf-coming-soon__grid" role="list">
            {industries
              .filter((ind) => ind.index !== '01')
              .map((ind) => (
                <li
                  key={ind.index}
                  className="cf-coming-soon__card"
                  onPointerMove={updateCardSpotlight}
                  onMouseEnter={() => soundEngine.playHoverTick()}
                >
                  <div className="cf-coming-soon__card-inner">
                    <div className="cf-coming-soon__badge">{ind.index}. COMING SOON</div>
                    <h3 className="cf-coming-soon__card-title">{ind.name}</h3>
                    <p className="cf-coming-soon__card-desc">{ind.description}</p>
                    <div className="cf-coming-soon__caps">
                      {ind.capabilities.map((cap) => (
                        <span key={cap} className="cf-coming-soon__cap">
                          {cap}
                        </span>
                      ))}
                    </div>
                    <a
                      href="#contact"
                      className="cf-coming-soon__cta"
                      onClick={() => soundEngine.playClick()}
                    >
                      Notify Me →
                    </a>
                  </div>
                </li>
              ))}
          </ul>
        </div>

        <div className="cf-industries__cta-wrap">
          <a
            href="#contact"
            className="cf-industries__cta"
            onClick={() => soundEngine.playClick()}
          >
            START A PROJECT →
          </a>
        </div>
      </div>
    </section>
  )
}
