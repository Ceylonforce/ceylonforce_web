import { lazy, Suspense } from 'react'
import { hero, studioStats, trustedBy } from '../data/content'
import HeroConcentricCanvas from './HeroConcentricCanvas'
import { useReducedMotion } from '../hooks/useReducedMotion'

const HeroLogo3D = lazy(() => import('./HeroLogo3D'))

export interface EditorialHeroProps {
  heroReady: boolean
  onNavigateHref: (href: string) => void
  onSelectCategory?: (categoryId: string) => void
}

export default function EditorialHero({
  heroReady,
  onNavigateHref,
}: EditorialHeroProps) {
  const reducedMotion = useReducedMotion()

  return (
    <section
      id="top"
      className={`ed-hero ${heroReady ? 'is-ready' : ''}`}
      aria-label="CeylonForce introduction"
    >
      {/* True 100svh First-Screen Rounded Hero Card */}
      <div className="ed-hero__canvas">
        <div className="ed-hero__backdrop" aria-hidden="true">
          <HeroConcentricCanvas active={heroReady} />
        </div>

        {/* Visually hidden H1 preserves document outline & SEO while keeping hero purely visual */}
        <h1 className="sr-only">Custom Websites, POS &amp; Software Built to Scale</h1>

        {/* Centered logo framed inside the concentric core */}
        <div className="ed-hero__center">
          <div
            className="ed-hero__logo-wrap"
            role="img"
            aria-label="CeylonForce 3D logo"
          >
            <Suspense fallback={<div className="ed-hero__logo-loading" />}>
              <HeroLogo3D active={heroReady} reducedMotion={reducedMotion} />
            </Suspense>
          </div>
        </div>

        {/* Bottom-Left Subcopy & Single Solid CTA */}
        <div className="ed-hero__content">
          <div className="ed-hero__top" aria-hidden="true" />

          <div
            className="ed-hero__bottom ed-reveal-item"
            style={{ '--r-delay': '340ms' } as React.CSSProperties}
          >
            <p className="ed-hero__body">{hero.body}</p>
            <div className="ed-hero__cta-row">
              <a
                href="#contact"
                className="ed-hero__cta-btn"
                onClick={(e) => {
                  e.preventDefault()
                  onNavigateHref('#contact')
                }}
              >
                <span>Start a project</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Identia-Matched Below-the-Fold Trusted By & 4-Column Vertical-Hairline Metric Strip */}
      <div className="ed-trusted" aria-label="Trusted sectors and studio metrics">
        <div className="ed-trusted__logos-wrap">
          <span className="ed-trusted__eyebrow">{trustedBy.eyebrow}</span>
          <div className="ed-trusted__logos-viewport">
            <div className="ed-trusted__logos-track">
              {[0, 1, 2].map((sequence) => {
                const duplicate = sequence > 0

                return (
                  <ul
                    key={sequence}
                    className="ed-trusted__logos"
                    role="list"
                    aria-hidden={duplicate || undefined}
                  >
                    {trustedBy.items.map((item) => (
                      <li
                        key={`${duplicate ? 'duplicate' : 'primary'}-${item.name}`}
                        className="ed-trusted__item"
                      >
                        <img
                          src={item.logo}
                          alt={duplicate ? '' : item.name}
                          className="ed-trusted__logo"
                          loading="eager"
                        />
                      </li>
                    ))}
                  </ul>
                )
              })}
            </div>
          </div>
        </div>

        <dl className="ed-trusted__stats">
          {studioStats.map((stat) => (
            <div key={stat.label} className="ed-trusted__stat">
              <dd className="ed-trusted__num">{stat.num}</dd>
              <dt className="ed-trusted__label">{stat.label}</dt>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
