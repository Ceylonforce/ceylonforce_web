import { useEffect, useMemo, useRef, useState } from 'react'
import gsap from 'gsap'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { useHatomReveal } from '../hooks/useHatomReveal'
import { industries, type ServiceCard } from '../data/industries'
import { soundEngine } from '../audio/soundEngine'
import ScrambleText from './ScrambleText'

const tech = industries.find((i) => i.index === '01')
const cards: ServiceCard[] = tech?.pricingCards ?? []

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
  const gridRef = useRef<HTMLUListElement>(null)
  const [activeCategory, setActiveCategory] = useState<string>('All')
  const reduced = useReducedMotion()

  useHatomReveal(sectionRef)

  const filtered = cards.filter((c) => activeCategory === 'All' || c.category === activeCategory)

  const categoryIcon = (category: string): string => {
    const icons: Record<string, string> = {
      Websites: '🌐',
      'Point-of-Sale': '💳',
      'E-Commerce': '🛒',
      Portfolios: '📸',
      'Events & Invitations': '💌',
      'Mobile Apps (iOS)': '📱',
    }
    return icons[category] || '✦'
  }

  // Exact Hatom blur-fade transition when switching categories (no scale bounce)
  useEffect(() => {
    const grid = gridRef.current
    if (!grid || reduced) return
    const items = grid.querySelectorAll('.cf-industry-card')
    if (!items.length) return

    const tween = gsap.fromTo(
      items,
      { opacity: 0, y: 18, filter: 'blur(5px)' },
      {
        opacity: 1,
        y: 0,
        filter: 'blur(0px)',
        duration: 0.65,
        ease: 'power3.out',
        stagger: 0.045,
        clearProps: 'filter,transform,willChange',
      },
    )
    return () => {
      tween.kill()
    }
  }, [activeCategory, reduced])

  return (
    <section ref={sectionRef} id="industries" className="cf-industries cf-story-chapter">
      <div className="cf-industries__inner">
        <div className="cf-chapter-meta" data-hatom-fade="">
          <span className="cf-exp__badge">SOLUTIONS &amp; PRICING // LIVE SUITE</span>
          <span className="cf-chapter-coord">SOLUTIONS // LOTUS TOWER &amp; COLOMBO HORIZON</span>
        </div>

        <header className="cf-industries__header">
          <div className="cf-industries__heading-wrap">
            <h2 className="cf-industries__heading" data-hatom-heading="">
              Solutions
              <br />
              <em className="cf-serif">&amp; Pricing.</em>
            </h2>
          </div>
          <div className="cf-industries__header-aside" data-hatom-fade="">
            <p className="cf-industries__sub">
              Production-ready packages in LKR for Sri Lankan businesses—with custom scoping
              available for enterprise and international teams.
            </p>
          </div>
        </header>

        {tech && (
          <>
            <div className="cf-industry-row">
              <div className="cf-industry-row__meta" data-hatom-fade="">
                <span className="cf-industry-row__index">{tech.index} // LIVE VERTICAL</span>
                <span className="cf-industry-row__name">{tech.name}</span>
                <p className="cf-industry-row__desc">{tech.description}</p>
              </div>

              <div className="cf-industry-row__caps" data-hatom-fade="">
                {tech.capabilities.map((cap) => (
                  <span key={cap} className="cf-industry-row__cap">
                    {cap}
                  </span>
                ))}
              </div>

              <div
                className="cf-industries__filters"
                role="tablist"
                aria-label="Technology service categories"
                data-hatom-fade=""
              >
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

              <ul ref={gridRef} className="cf-industries__grid" role="list">
                {filtered.map((card) => (
                  <li
                    key={`${card.category ?? 'default'}-${card.title}`}
                    className="cf-industry-card cf-hatom-glass"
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
                        className="cf-hatom-btn cf-industry-card__cta"
                        onClick={() => soundEngine.playClick()}
                      >
                        <span className="cf-exp__find-icon" aria-hidden="true">
                          ↳
                        </span>
                        <ScrambleText text="+ Get Quote" />
                      </a>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <a
              href="#contact"
              className="cf-hatom-btn cf-industry-row__cta"
              onClick={() => soundEngine.playClick()}
            >
              <span className="cf-exp__find-icon" aria-hidden="true">
                ↳
              </span>
              <ScrambleText text="+ Start A Project" />
            </a>
          </>
        )}

        <div className="cf-coming-soon">
          <div data-hatom-fade="">
            <h3 className="cf-coming-soon__heading">
              Industries We Serve
              <span className="cf-coming-soon__badge">06 Sectors</span>
            </h3>
            <p className="cf-coming-soon__sub">
              Tailored digital architecture engineered around how each sector sells and operates.
            </p>
          </div>

          <ul className="cf-coming-soon__grid" data-hatom-group="" role="list">
            {industries
              .filter((ind) => ind.index !== '01')
              .map((ind) => (
                <li
                  key={ind.index}
                  className="cf-coming-soon__card cf-hatom-glass"
                  data-hatom-item=""
                  onMouseEnter={() => soundEngine.playHoverTick()}
                >
                  <div className="cf-coming-soon__card-inner">
                    <div className="cf-coming-soon__badge">{ind.index} // SECTOR FOCUS</div>
                    <ScrambleText
                      as="h3"
                      text={ind.name}
                      className="cf-coming-soon__card-title"
                    />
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
                      className="cf-coming-soon__cta cf-hatom-wipe"
                      onClick={() => soundEngine.playClick()}
                    >
                      <ScrambleText text="Discuss Your Sector →" />
                    </a>
                  </div>
                </li>
              ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
