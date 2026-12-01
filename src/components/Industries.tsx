import { useEffect, useLayoutEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import {
  Aperture,
  ArrowRight,
  ArrowUpRight,
  Bell,
  Building2,
  Car,
  ChartCandlestick,
  Check,
  ChevronDown,
  Clapperboard,
  Cpu,
  CreditCard,
  Download,
  Gem,
  Globe,
  Layers,
  Mail,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Store,
  type LucideIcon,
} from 'lucide-react'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { industries, type ServiceCard } from '../data/industries'
import './Industries.css'

gsap.registerPlugin(ScrollTrigger)

const tech = industries.find((i) => i.index === '01')
const cards: ServiceCard[] = tech?.pricingCards ?? []
const upcoming = industries.filter((i) => i.index !== '01')

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  Websites: Globe,
  'Point-of-Sale': CreditCard,
  'E-Commerce': ShoppingBag,
  Portfolios: Aperture,
  'Digital Invitations': Mail,
  'Mobile Apps (iOS)': Smartphone,
}

const INDUSTRY_ICONS: Record<string, LucideIcon> = {
  '01': Cpu,
  '02': Store,
  '03': ChartCandlestick,
  '04': Car,
  '05': Building2,
  '06': Clapperboard,
  '07': Gem,
}

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')

function tierOf(title: string): string | null {
  if (/premium/i.test(title)) return 'Premium'
  if (/standard/i.test(title)) return 'Standard'
  if (/basic/i.test(title)) return 'Basic'
  const tier = title.match(/tier\s*(\d)/i)
  return tier ? `Tier ${tier[1]}` : null
}

function startingPrice(): string {
  const nums = cards
    .map((c) => Number((c.price.match(/[\d,]+/)?.[0] ?? '').replace(/,/g, '')))
    .filter((n) => n > 0)
  if (!nums.length) return '—'
  const min = Math.min(...nums)
  return min >= 1000 ? `${Math.round(min / 1000)}K` : String(min)
}

const FROM_PRICE = startingPrice()

/** Pointer-tracked spotlight + subtle 3D tilt for glass cards. */
function handleSpot(e: ReactPointerEvent<HTMLElement>) {
  if (e.pointerType !== 'mouse') return
  const el = e.currentTarget
  const r = el.getBoundingClientRect()
  const x = e.clientX - r.left
  const y = e.clientY - r.top
  el.style.setProperty('--mx', `${x}px`)
  el.style.setProperty('--my', `${y}px`)
  el.style.setProperty('--ry', `${((x / r.width) - 0.5) * 6}deg`)
  el.style.setProperty('--rx', `${((y / r.height) - 0.5) * -6}deg`)
}

function resetSpot(e: ReactPointerEvent<HTMLElement>) {
  const el = e.currentTarget
  el.style.setProperty('--rx', '0deg')
  el.style.setProperty('--ry', '0deg')
}

/* ─── Category mockups (pure CSS illustrations) ─────────────── */
function Mockup({ category }: { category: string }) {
  switch (category) {
    case 'Websites':
      return (
        <div className="mk mk--web">
          <div className="mk-web__bar">
            <i /><i /><i />
            <span className="mk-web__url" />
          </div>
          <div className="mk-web__body">
            <div className="mk-web__hero">
              <span className="mk-l mk-l--xl" />
              <span className="mk-l mk-l--md" />
              <span className="mk-pill" />
            </div>
            <div className="mk-web__orb" />
            <div className="mk-web__grid"><span /><span /><span /></div>
          </div>
        </div>
      )
    case 'Point-of-Sale':
      return (
        <div className="mk mk--pos">
          <div className="mk-pos__screen">
            <span className="mk-l mk-l--sm" />
            {[78, 62, 70, 54].map((w, i) => (
              <div key={i} className="mk-pos__row">
                <span className="mk-l" style={{ width: `${w}%` }} />
                <span className="mk-l mk-l--xs" />
              </div>
            ))}
            <div className="mk-pos__total"><span /><b /></div>
          </div>
          <div className="mk-pos__pad">
            {Array.from({ length: 12 }).map((_, i) => <span key={i} />)}
          </div>
        </div>
      )
    case 'E-Commerce':
      return (
        <div className="mk mk--shop">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="mk-shop__item">
              <div className="mk-shop__img" />
              <span className="mk-l" />
              <span className="mk-l mk-l--xs" />
            </div>
          ))}
          <div className="mk-shop__cart"><ShoppingBag size={14} strokeWidth={1.8} /><b>3</b></div>
        </div>
      )
    case 'Portfolios':
      return (
        <div className="mk mk--folio">
          <div className="mk-folio__col"><span style={{ height: '58%' }} /><span style={{ height: '42%' }} /></div>
          <div className="mk-folio__col"><span style={{ height: '36%' }} /><span style={{ height: '64%' }} /></div>
          <div className="mk-folio__col"><span style={{ height: '70%' }} /><span style={{ height: '30%' }} /></div>
          <div className="mk-folio__lens" />
        </div>
      )
    case 'Digital Invitations':
      return (
        <div className="mk mk--invite">
          <div className="mk-invite__env" />
          <div className="mk-invite__card">
            <span className="mk-invite__kicker">Together with their families</span>
            <span className="mk-invite__title">Save the Date</span>
            <span className="mk-invite__heart">♥</span>
            <span className="mk-l mk-l--sm" />
            <span className="mk-pill mk-pill--sm" />
          </div>
        </div>
      )
    case 'Mobile Apps (iOS)':
      return (
        <div className="mk mk--phone">
          <div className="mk-phone__device">
            <span className="mk-phone__island" />
            <div className="mk-phone__apps">
              {Array.from({ length: 12 }).map((_, i) => <span key={i} />)}
            </div>
            <div className="mk-phone__dock"><span /><span /><span /><span /></div>
          </div>
        </div>
      )
    default:
      return (
        <div className="mk mk--default">
          <Layers size={40} strokeWidth={1} />
        </div>
      )
  }
}

function CardVisual({ card }: { card: ServiceCard }) {
  const [failed, setFailed] = useState(false)
  const category = card.category ?? 'default'
  const showImage = card.image && !failed

  return (
    <div className={`cf-ind-card__visual cf-ind-card__visual--${slug(category)}`} aria-hidden={!showImage}>
      <div className="cf-ind-card__visual-grid" />
      {showImage ? (
        <img
          src={card.image}
          alt={`${card.title} preview`}
          className="cf-ind-card__image"
          loading="lazy"
          onError={() => setFailed(true)}
        />
      ) : (
        <Mockup category={category} />
      )}
    </div>
  )
}

/* ─── Component ─────────────────────────────────────────────── */
export default function Industries() {
  const sectionRef = useRef<HTMLElement>(null)
  const gridRef = useRef<HTMLUListElement>(null)
  const filterRefs = useRef<Record<string, HTMLButtonElement | null>>({})
  const [activeCategory, setActiveCategory] = useState<string>('All')
  const [indicator, setIndicator] = useState({ left: 0, width: 0, ready: false })
  const [gridVisible, setGridVisible] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const reduced = useReducedMotion()

  const categories = useMemo(() => {
    const counts = new Map<string, number>()
    for (const c of cards) {
      if (c.category) counts.set(c.category, (counts.get(c.category) ?? 0) + 1)
    }
    return [{ name: 'All', count: cards.length }, ...[...counts].map(([name, count]) => ({ name, count }))]
  }, [])

  const COLLAPSED_COUNT = 6
  const matching = cards.filter((c) => activeCategory === 'All' || c.category === activeCategory)
  const canCollapse = activeCategory === 'All' && matching.length > COLLAPSED_COUNT
  const filtered = canCollapse && !expanded ? matching.slice(0, COLLAPSED_COUNT) : matching

  /* Sliding filter indicator */
  useLayoutEffect(() => {
    const update = () => {
      const btn = filterRefs.current[activeCategory]
      if (!btn) return
      setIndicator({ left: btn.offsetLeft, width: btn.offsetWidth, ready: true })
    }
    update()
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [activeCategory])

  /* Reveal the pricing grid once it enters the viewport */
  useEffect(() => {
    const grid = gridRef.current
    if (!grid) return
    if (reduced || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setGridVisible(true)
          io.disconnect()
        }
      },
      { rootMargin: '0px 0px -12% 0px' },
    )
    io.observe(grid)
    return () => io.disconnect()
  }, [reduced])

  /* Section entrance choreography */
  useEffect(() => {
    const section = sectionRef.current
    if (!section || reduced) return

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.cf-ind-heading__line',
        { yPercent: 110 },
        {
          yPercent: 0,
          duration: 1.2,
          ease: 'expo.out',
          stagger: 0.12,
          scrollTrigger: { trigger: '.cf-ind-heading', start: 'top 85%', once: true },
        },
      )

      gsap.fromTo(
        '.cf-ind-reveal',
        { y: 36, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.9,
          ease: 'power3.out',
          stagger: 0.08,
          scrollTrigger: { trigger: '.cf-ind-header', start: 'top 80%', once: true },
        },
      )

      gsap.fromTo(
        '.cf-ind-live',
        { y: 60, opacity: 0, scale: 0.98 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 1.1,
          ease: 'expo.out',
          clearProps: 'transform',
          scrollTrigger: { trigger: '.cf-ind-live', start: 'top 85%', once: true },
        },
      )

      gsap.fromTo(
        '.cf-ind-soon__card',
        { y: 50, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.9,
          ease: 'power3.out',
          stagger: 0.08,
          clearProps: 'transform',
          scrollTrigger: { trigger: '.cf-ind-soon__grid', start: 'top 82%', once: true },
        },
      )

      gsap.fromTo(
        '.cf-ind-cta',
        { y: 50, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 1,
          ease: 'power3.out',
          scrollTrigger: { trigger: '.cf-ind-cta', start: 'top 88%', once: true },
        },
      )
    }, section)

    return () => ctx.revert()
  }, [reduced])

  const marqueeItems = industries.map((i) => i.name)

  return (
    <section ref={sectionRef} id="industries" className="cf-ind" aria-labelledby="cf-ind-title">
      <div className="cf-ind__glow cf-ind__glow--a" aria-hidden="true" />
      <div className="cf-ind__glow cf-ind__glow--b" aria-hidden="true" />

      <div className="cf-ind__inner">
        {/* ── Header ─────────────────────────────────────── */}
        <header className="cf-ind-header">
          <div className="cf-ind-eyebrow cf-ind-reveal">
            <span className="cf-ind-eyebrow__num">(07)</span>
            <span className="cf-ind-eyebrow__line" />
            <span>Sectors we engineer for</span>
          </div>

          <div className="cf-ind-header__grid">
            <h2 id="cf-ind-title" className="cf-ind-heading">
              <span className="cf-ind-heading__mask">
                <span className="cf-ind-heading__line cf-ind-heading__num">07</span>
              </span>
              <span className="cf-ind-heading__mask">
                <em className="cf-ind-heading__line cf-ind-heading__word cf-serif">Industries.</em>
              </span>
            </h2>

            <div className="cf-ind-header__aside">
              <p className="cf-ind-header__sub cf-ind-reveal">
                CeylonForce operates across seven distinct industry verticals, delivering tailored digital
                systems for each — engineered, not templated.
              </p>
              <dl className="cf-ind-stats cf-ind-reveal">
                <div className="cf-ind-stat">
                  <dt>Verticals</dt>
                  <dd>{String(industries.length).padStart(2, '0')}</dd>
                </div>
                <div className="cf-ind-stat">
                  <dt>Packages</dt>
                  <dd>{cards.length}</dd>
                </div>
                <div className="cf-ind-stat">
                  <dt>From LKR</dt>
                  <dd>{FROM_PRICE}</dd>
                </div>
              </dl>
            </div>
          </div>
        </header>
      </div>

      {/* ── Marquee ──────────────────────────────────────── */}
      <div className="cf-ind-marquee cf-ind-reveal" aria-hidden="true">
        <div className="cf-ind-marquee__track">
          {[0, 1].map((dup) => (
            <div className="cf-ind-marquee__group" key={dup}>
              {marqueeItems.map((name, i) => (
                <span key={`${dup}-${name}`} className={`cf-ind-marquee__item ${i % 2 ? 'is-outline' : ''}`}>
                  {name}
                  <Sparkles size={18} strokeWidth={1.4} className="cf-ind-marquee__star" />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      <div className="cf-ind__inner">
        {/* ── Live vertical: Technology ──────────────────── */}
        {tech && (
          <article className="cf-ind-live cf-spot" onPointerMove={handleSpot}>
            <div className="cf-ind-live__content">
              <div className="cf-ind-live__meta">
                <div className="cf-ind-live__tags">
                  <span className="cf-ind-status">
                    <span className="cf-ind-status__dot" />
                    Live now
                  </span>
                  <span className="cf-ind-live__index">{tech.index} / {String(industries.length).padStart(2, '0')}</span>
                </div>

                <div className="cf-ind-live__title-row">
                  <span className="cf-ind-live__icon"><Cpu size={26} strokeWidth={1.4} /></span>
                  <h3 className="cf-ind-live__name">{tech.name}</h3>
                </div>
                <p className="cf-ind-live__desc">{tech.description}</p>

                <a href="#contact" className="cf-ind-btn cf-ind-btn--light">
                  Start a project
                  <span className="cf-ind-btn__icon"><ArrowUpRight size={16} strokeWidth={2} /></span>
                </a>
              </div>

              <ul className="cf-ind-live__caps" role="list">
                {tech.capabilities.map((cap, i) => (
                  <li key={cap} className="cf-ind-live__cap">
                    <span className="cf-ind-live__cap-num">{String(i + 1).padStart(2, '0')}</span>
                    <span className="cf-ind-live__cap-name">{cap}</span>
                    <ArrowUpRight size={14} strokeWidth={1.6} className="cf-ind-live__cap-arrow" />
                  </li>
                ))}
              </ul>
            </div>
          </article>
        )}

        {/* ── Pricing ─────────────────────────────────────── */}
        <div className="cf-ind-pricing">
          <div className="cf-ind-pricing__head">
            <div>
              <span className="cf-ind-kicker">Transparent pricing</span>
              <h3 className="cf-ind-pricing__title">
                Packages, <em className="cf-serif">priced honestly.</em>
              </h3>
            </div>
            <p className="cf-ind-pricing__note">All amounts in LKR. Custom scopes quoted on request.</p>
          </div>

          <div className="cf-ind-filters" role="tablist" aria-label="Filter packages by category">
            <div className="cf-ind-filters__track">
              <span
                className={`cf-ind-filters__indicator ${indicator.ready ? 'is-ready' : ''}`}
                style={{ transform: `translateX(${indicator.left}px)`, width: indicator.width }}
                aria-hidden="true"
              />
              {categories.map(({ name, count }) => {
                const Icon = name === 'All' ? Layers : CATEGORY_ICONS[name] ?? Layers
                const active = activeCategory === name
                return (
                  <button
                    key={name}
                    ref={(el) => { filterRefs.current[name] = el }}
                    role="tab"
                    aria-selected={active}
                    className={`cf-ind-filter ${active ? 'is-active' : ''}`}
                    onClick={() => {
                      setActiveCategory(name)
                      setExpanded(false)
                    }}
                  >
                    <Icon size={14} strokeWidth={1.8} />
                    <span>{name}</span>
                    <span className="cf-ind-filter__count">{count}</span>
                  </button>
                )
              })}
            </div>
          </div>

          <ul
            ref={gridRef}
            className={`cf-ind-grid ${gridVisible || reduced || typeof IntersectionObserver === 'undefined' ? 'is-visible' : ''}`}
            role="list"
          >
            {filtered.map((card, i) => {
              const tier = tierOf(card.title)
              const featured = tier === 'Premium' || tier === 'Tier 4'
              const Icon = CATEGORY_ICONS[card.category ?? ''] ?? Layers
              return (
                <li
                  key={`${activeCategory}-${card.category ?? 'default'}-${card.title}`}
                  className="cf-ind-card"
                  style={{ ['--i' as string]: Math.min(i, 8) }}
                >
                  <div
                    className={`cf-ind-card__inner cf-spot ${featured ? 'is-featured' : ''}`}
                    onPointerMove={handleSpot}
                    onPointerLeave={resetSpot}
                  >
                    <div className="cf-ind-card__body">
                      <div className="cf-ind-card__top">
                        <span className="cf-ind-card__cat">
                          <Icon size={13} strokeWidth={1.8} />
                          {card.category}
                        </span>
                        {tier && (
                          <span className={`cf-ind-card__tier ${featured ? 'is-featured' : ''}`}>
                            {featured && <Sparkles size={11} strokeWidth={2} />}
                            {tier}
                          </span>
                        )}
                      </div>

                      <CardVisual card={card} />

                      <h4 className="cf-ind-card__title">{card.title}</h4>

                      <div className="cf-ind-card__price">
                        <span className="cf-ind-card__currency">{card.badge ?? 'LKR'}</span>
                        <span className="cf-ind-card__amount">{card.price}</span>
                      </div>

                      <ul className="cf-ind-card__features" role="list">
                        {card.features.map((f) => (
                          <li key={f} className="cf-ind-card__feature">
                            <span className="cf-ind-card__check"><Check size={10} strokeWidth={3} /></span>
                            {f}
                          </li>
                        ))}
                      </ul>

                      <a href="#contact" className="cf-ind-card__cta">
                        <span>Get a quote</span>
                        <ArrowRight size={15} strokeWidth={2} />
                      </a>
                    </div>
                  </div>
                </li>
              )
            })}
          </ul>

          {canCollapse && (
            <div className="cf-ind-more">
              <button
                type="button"
                className="cf-ind-btn cf-ind-btn--ghost"
                aria-expanded={expanded}
                onClick={() => setExpanded((v) => !v)}
              >
                {expanded ? 'Show fewer packages' : `View all ${matching.length} packages`}
                <ChevronDown size={16} strokeWidth={1.8} className={`cf-ind-more__chev ${expanded ? 'is-open' : ''}`} />
              </button>
            </div>
          )}
        </div>

        {/* ── Coming soon verticals ───────────────────────── */}
        <div className="cf-ind-soon">
          <div className="cf-ind-soon__head">
            <div>
              <span className="cf-ind-kicker">
                <span className="cf-ind-status__dot cf-ind-status__dot--amber" /> In development
              </span>
              <h3 className="cf-ind-soon__title">
                Launching <em className="cf-serif">next.</em>
              </h3>
            </div>
            <div className="cf-ind-soon__aside">
              <span className="cf-ind-soon__count">{String(upcoming.length).padStart(2, '0')} Verticals</span>
              <p>New industry platforms launching shortly. Join the waitlist to be first in line.</p>
            </div>
          </div>

          <ul className="cf-ind-soon__grid" role="list">
            {upcoming.map((ind) => {
              const Icon = INDUSTRY_ICONS[ind.index] ?? Layers
              return (
                <li
                  key={ind.index}
                  className="cf-ind-soon__card cf-spot"
                  style={{ ['--accent' as string]: ind.accent }}
                  onPointerMove={handleSpot}
                  onPointerLeave={resetSpot}
                >
                  <span className="cf-ind-soon__bg-num" aria-hidden="true">{ind.index}</span>
                  <div className="cf-ind-soon__body">
                    <div className="cf-ind-soon__top">
                      <span className="cf-ind-soon__icon"><Icon size={22} strokeWidth={1.4} /></span>
                      <span className="cf-ind-soon__badge">{ind.index} · Coming soon</span>
                    </div>

                    <h4 className="cf-ind-soon__name">{ind.name}</h4>
                    <p className="cf-ind-soon__desc">{ind.description}</p>

                    <div className="cf-ind-soon__caps">
                      {ind.capabilities.map((cap) => (
                        <span key={cap} className="cf-ind-soon__cap">{cap}</span>
                      ))}
                    </div>

                    <div className="cf-ind-soon__progress" aria-hidden="true"><span /></div>

                    <a href="#contact" className="cf-ind-soon__cta">
                      <Bell size={13} strokeWidth={1.8} />
                      Notify me
                      <ArrowRight size={13} strokeWidth={2} className="cf-ind-soon__cta-arrow" />
                    </a>
                  </div>
                </li>
              )
            })}
          </ul>
        </div>

        {/* ── Closing CTA ─────────────────────────────────── */}
        <div className="cf-ind-cta">
          <div className="cf-ind-cta__inner">
            <div>
              <span className="cf-ind-kicker">Not seeing your industry?</span>
              <p className="cf-ind-cta__title">
                Your industry. <em className="cf-serif">Engineered.</em>
              </p>
            </div>
            <div className="cf-ind-cta__actions">
              <a href="#contact" className="cf-ind-btn cf-ind-btn--light">
                Start a project
                <span className="cf-ind-btn__icon"><ArrowUpRight size={16} strokeWidth={2} /></span>
              </a>
              <a href="/Service_Pricing_Guide.pdf" className="cf-ind-btn cf-ind-btn--ghost" download>
                <Download size={15} strokeWidth={1.8} />
                Pricing guide
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
