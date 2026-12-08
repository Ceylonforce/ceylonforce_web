import { useRef } from 'react'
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
  useEditorialReveal(sectionRef)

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
        <div className="ed-col-label" data-reveal="">
          <span className="ed-section-label">(Solutions &amp; LKR pricing)</span>
        </div>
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
    </section>
  )
}
