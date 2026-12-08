import { ArrowRight } from 'lucide-react'

export default function StatementBanner({ onOpenPackages }: { onOpenPackages: () => void }) {
  return (
    <section className="cf-banner" aria-label="Studio statement">
      <svg
        className="cf-banner__waves"
        viewBox="0 0 1440 420"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="cfWaveGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="rgba(184,220,255,0)" />
            <stop offset="55%" stopColor="rgba(184,220,255,0.28)" />
            <stop offset="100%" stopColor="rgba(255,255,255,0.16)" />
          </linearGradient>
        </defs>
        {[0, 18, 36, 54, 72].map((offset, i) => (
          <path
            key={offset}
            d={`M 360 ${390 - offset * 0.4} C 680 ${380 - offset}, 920 ${130 + offset * 0.6}, 1460 ${190 + (i - 2) * 14}`}
            fill="none"
            stroke="url(#cfWaveGrad)"
            strokeWidth={1.3 - i * 0.14}
          />
        ))}
      </svg>

      <div className="cf-container">
        <div className="cf-banner__content">
          <p className="cf-banner__lead">
            We are a Sri Lanka&ndash;based digital engineering &amp; growth studio delivering worldwide.
          </p>
          <p className="cf-banner__sub">
            We build fast web platforms, offline-ready POS systems, native Swift iOS apps, and
            interactive 3D experiences that streamline operations and accelerate revenue.
          </p>
          <div className="cf-hero__cta-row">
            <a href="#contact" className="cf-pill cf-pill--accent">
              Start a Project <ArrowRight size={14} aria-hidden="true" />
            </a>
            <button type="button" className="cf-pill cf-pill--dark" onClick={onOpenPackages}>
              View Packages <ArrowRight size={14} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
