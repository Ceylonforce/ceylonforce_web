import { useEffect, useRef, useState } from 'react'
import {
  PRICING_CATEGORIES,
  type PricingCategory,
  type PricingTier,
} from '../data/industries'
import type { SelectedPackageRef } from '../utils/inquiryBrief'
import { useEditorialReveal } from '../hooks/useEditorialReveal'
import { useFluidVerticalLens } from '../hooks/useFluidVerticalLens'

export interface IndustriesProps {
  activeCategoryId?: string
  onCategoryChange?: (categoryId: string) => void
  onSelectPackage?: (pkg: SelectedPackageRef, scopeTag: string) => void
}

export default function Industries({
  activeCategoryId = PRICING_CATEGORIES[0].id,
  onCategoryChange,
  onSelectPackage,
}: IndustriesProps) {
  const sectionRef = useRef<HTMLElement>(null)
  const [filterOpen, setFilterOpen] = useState(false)
  const [sectionVisible, setSectionVisible] = useState(false)
  useEditorialReveal(sectionRef)

  useEffect(() => {
    const el = sectionRef.current
    if (!el || typeof window === 'undefined' || !('IntersectionObserver' in window)) return

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0]
        if (!entry) return
        setSectionVisible(entry.isIntersecting)
        if (!entry.isIntersecting) {
          setFilterOpen(false)
        }
      },
      { threshold: 0, rootMargin: '-10% 0px -10% 0px' },
    )

    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!filterOpen || typeof window === 'undefined') return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setFilterOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [filterOpen])

  const handleMobileCategorySelect = (categoryId: string) => {
    onCategoryChange?.(categoryId)
    setFilterOpen(false)
    if (typeof window === 'undefined') return
    const panel = document.getElementById('ed-pricing-detail-panel')
    if (!panel) return
    const rect = panel.getBoundingClientRect()
    if (rect.top < 84) {
      window.scrollTo({
        top: Math.max(0, rect.top + window.scrollY - 84),
        behavior: 'smooth',
      })
    }
  }

  const engineeringCats = PRICING_CATEGORIES.filter((c) => c.group === 'engineering')
  const creativeCats = PRICING_CATEGORIES.filter((c) => c.group === 'creative')
  const activeCat: PricingCategory =
    PRICING_CATEGORIES.find((c) => c.id === activeCategoryId) ?? PRICING_CATEGORIES[0]
  const { containerRef, lensRef, dropRef, registerItem } = useFluidVerticalLens(activeCat.id)

  const renderIndexButton = (cat: PricingCategory) => {
    const isActive = cat.id === activeCat.id
    return (
      <button
        key={cat.id}
        ref={(el) => registerItem(cat.id, el)}
        type="button"
        className={`ed-split__btn ${isActive ? 'is-active' : ''}`}
        aria-expanded={isActive}
        aria-controls="ed-pricing-detail-panel"
        onClick={() => onCategoryChange?.(cat.id)}
      >
        <span className="ed-split__btn-left">
          <span className="ed-idx">({cat.index})</span>
          <span className="ed-split__btn-title">{cat.title}</span>
        </span>
        <span className="ed-split__btn-right">
          <span className="ed-split__from">{cat.fromLabel}</span>
          <span className="ed-split__arrow" aria-hidden="true">
            ↗
          </span>
        </span>
      </button>
    )
  }

  const handleChooseTier = (pkg: PricingTier) => {
    onSelectPackage?.(
      {
        title: pkg.title,
        price: pkg.price,
        currency: pkg.currency,
        categoryTitle: activeCat.title,
      },
      pkg.scopeTag,
    )
  }

  return (
    <section ref={sectionRef} id="industries" className="ed-section ed-solutions">
      <div className="ed-grid ed-section__head">
        <div className="ed-col-label" aria-hidden="true" />
        <div className="ed-col-main" data-reveal="">
          <h2 className="ed-heading">
            Solutions &amp; <em className="ed-serif">Pricing.</em>
          </h2>
          <p className="ed-sub">
            Production-ready packages in LKR for Sri Lankan businesses, with custom scoping
            available for enterprise and international teams.
          </p>
        </div>
      </div>

      {/* Master-Detail Split: Left Grouped Discipline Index / Right Tier Panel */}
      <div className="ed-split" data-reveal="">
        <div ref={containerRef} className="ed-split__master" role="region" aria-label="Solution categories">
          <span ref={lensRef} className="ed-split__lens" aria-hidden="true">
            <span ref={dropRef} className="ed-split__lens-drop" />
          </span>
          <div className="ed-split__group">
            <span className="ed-group-eyebrow">
              <i className="ed-dot ed-dot--solid" aria-hidden="true" />
              Engineering &amp; Commerce
            </span>
            <div className="ed-split__list">{engineeringCats.map(renderIndexButton)}</div>
          </div>

          <div className="ed-split__group">
            <span className="ed-group-eyebrow">
              <i className="ed-dot ed-dot--hollow" aria-hidden="true" />
              Creative, 3D &amp; Events
            </span>
            <div className="ed-split__list">{creativeCats.map(renderIndexButton)}</div>
          </div>
        </div>

        <div
          id="ed-pricing-detail-panel"
          key={activeCat.id}
          className="ed-split__detail"
          aria-live="polite"
        >
          <div className="ed-detail-head">
            <div className="ed-detail-head__meta">
              <span className="ed-pill">
                {activeCat.group === 'engineering'
                  ? 'Engineering & Commerce'
                  : 'Creative, 3D & Events'}
              </span>
              <span className="ed-idx">({activeCat.index} / 06)</span>
            </div>
            <p className="ed-detail-head__summary">{activeCat.summary}</p>
            {activeCat.footnote && (
              <p className="ed-detail-head__notice">{activeCat.footnote}</p>
            )}
          </div>

          <ul className="ed-tier-list" role="list">
            {activeCat.packages.map((pkg) => (
              <li
                key={pkg.id}
                className={`ed-tier-row ${pkg.featured ? 'is-featured' : ''}`}
              >
                <div className="ed-tier-row__top">
                  <span className="ed-tier-row__badge">{pkg.subBadge}</span>
                  <div className="ed-tier-row__price">
                    {pkg.currency && !pkg.price.toLowerCase().includes('custom') && (
                      <span className="ed-tier-row__currency">{pkg.currency}</span>
                    )}
                    <span className="ed-tier-row__amount">{pkg.price}</span>
                  </div>
                </div>

                <div className="ed-tier-row__title-bar">
                  <h3 className="ed-tier-row__title">{pkg.title}</h3>
                  <p className="ed-tier-row__best-for">{pkg.bestFor}</p>
                </div>

                <ul className="ed-tier-row__features" role="list">
                  {pkg.features.map((feat) => (
                    <li key={feat}>{feat}</li>
                  ))}
                </ul>

                <div className="ed-tier-row__foot">
                  <a
                    href="#contact"
                    className="ed-inline-link"
                    onClick={(e) => {
                      if (!onSelectPackage) return
                      e.preventDefault()
                      handleChooseTier(pkg)
                    }}
                  >
                    <span>Select package</span>
                    <span className="ed-arrow" aria-hidden="true">
                      ↗
                    </span>
                  </a>
                </div>
              </li>
            ))}
          </ul>

          {activeCat.addOns && activeCat.addOns.length > 0 && (
            <div className="ed-addons" aria-label="Optional event add-ons">
              <span className="ed-addons__label">Optional Event Add-Ons</span>
              <dl className="ed-addons__grid">
                {activeCat.addOns.map((addon) => (
                  <div key={addon.label} className="ed-addons__item">
                    <dt>{addon.label}</dt>
                    <dd>{addon.price}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </div>
      </div>

      {/* Mobile-only right-side transparent liquid-glass circle filter + category popover */}
      <div
        className={`ed-pkg-backdrop ${filterOpen ? 'is-open' : ''}`}
        onClick={() => setFilterOpen(false)}
        aria-hidden="true"
      />

      <div
        id="ed-pkg-mobile-popover"
        className={`ed-pkg-popover ${filterOpen ? 'is-open' : ''}`}
        role="dialog"
        aria-label="Filter solution categories"
        aria-hidden={!filterOpen}
      >
        <div className="ed-pkg-popover__head">
          <span className="ed-pkg-popover__label">Categories</span>
          <span className="ed-idx">({activeCat.index} / 06)</span>
        </div>

        <div className="ed-pkg-popover__group">
          <span className="ed-pkg-popover__eyebrow">
            <i className="ed-dot ed-dot--solid" aria-hidden="true" />
            Engineering &amp; Commerce
          </span>
          <div className="ed-pkg-popover__list">
            {engineeringCats.map((cat) => {
              const isActive = cat.id === activeCat.id
              return (
                <button
                  key={cat.id}
                  type="button"
                  className={`ed-pkg-popover__item ${isActive ? 'is-active' : ''}`}
                  onClick={() => handleMobileCategorySelect(cat.id)}
                >
                  <span className="ed-idx">({cat.index})</span>
                  <span className="ed-pkg-popover__title">{cat.title}</span>
                  <span className="ed-pkg-popover__from">{cat.fromLabel}</span>
                </button>
              )
            })}
          </div>
        </div>

        <div className="ed-pkg-popover__group">
          <span className="ed-pkg-popover__eyebrow">
            <i className="ed-dot ed-dot--hollow" aria-hidden="true" />
            Creative, 3D &amp; Events
          </span>
          <div className="ed-pkg-popover__list">
            {creativeCats.map((cat) => {
              const isActive = cat.id === activeCat.id
              return (
                <button
                  key={cat.id}
                  type="button"
                  className={`ed-pkg-popover__item ${isActive ? 'is-active' : ''}`}
                  onClick={() => handleMobileCategorySelect(cat.id)}
                >
                  <span className="ed-idx">({cat.index})</span>
                  <span className="ed-pkg-popover__title">{cat.title}</span>
                  <span className="ed-pkg-popover__from">{cat.fromLabel}</span>
                </button>
              )
            })}
          </div>
        </div>
      </div>

      <button
        type="button"
        className={`ed-pkg-fab ${sectionVisible || filterOpen ? 'is-visible' : ''} ${filterOpen ? 'is-open' : ''}`}
        aria-label={filterOpen ? 'Close category filter' : 'Filter solution categories'}
        aria-expanded={filterOpen}
        aria-controls="ed-pkg-mobile-popover"
        onClick={() => setFilterOpen((prev) => !prev)}
      >
        {filterOpen ? (
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        ) : (
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <line x1="4" y1="7" x2="20" y2="7" />
            <line x1="4" y1="12" x2="20" y2="12" />
            <line x1="4" y1="17" x2="20" y2="17" />
            <circle cx="9" cy="7" r="2" fill="currentColor" />
            <circle cx="15" cy="12" r="2" fill="currentColor" />
            <circle cx="10" cy="17" r="2" fill="currentColor" />
          </svg>
        )}
      </button>
    </section>
  )
}
