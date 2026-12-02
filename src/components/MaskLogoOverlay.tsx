import { forwardRef } from 'react'

const WORDMARK = 'CEYLONFORCE'
const GLYPHS = Array.from(WORDMARK)

export interface MaskLogoOverlayProps {
  className?: string
  initialPhase?: 'idle' | 'active' | 'settled'
}

export const MaskLogoOverlay = forwardRef<HTMLDivElement, MaskLogoOverlayProps>(
  function MaskLogoOverlay({ className, initialPhase = 'idle' }, ref) {
    return (
      <div
        ref={ref}
        className={className ? `cf-logo-overlay ${className}` : 'cf-logo-overlay'}
        data-phase={initialPhase}
      >
        {/* Hairline vertical spine bridging the Raksha mask's central axis to the wordmark */}
        <span className="cf-logo-overlay__axis" aria-hidden="true" />

        <div className="cf-logo-overlay__wordmark" role="img" aria-label={WORDMARK}>
          {GLYPHS.map((char, index) => (
            <span
              key={`${char}-${index}`}
              className="cf-logo-overlay__glyph-mask"
              aria-hidden="true"
            >
              <span className="cf-logo-overlay__glyph">{char}</span>
            </span>
          ))}
        </div>
      </div>
    )
  },
)
