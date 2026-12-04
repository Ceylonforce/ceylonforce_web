import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { EXPERIENCE_PHASES } from '../data/phases'
import { nav } from '../data/content'
import { soundEngine } from '../audio/soundEngine'

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger)
}

export interface HatomHUDProps {
  activePhase: number
  inHeroStage: boolean
  soundEnabled: boolean
  menuOpen: boolean
  onToggleSound: () => void
  onToggleMenu: () => void
  onSelectPhase: (phaseIndex: number) => void
  onNavigateHref: (href: string) => void
}

export default function HatomHUD({
  activePhase,
  inHeroStage,
  soundEnabled,
  menuOpen,
  onToggleSound,
  onToggleMenu,
  onSelectPhase,
  onNavigateHref,
}: HatomHUDProps) {
  const progressRef = useRef<HTMLSpanElement>(null)
  const [scrolledPastTop, setScrolledPastTop] = useState(false)

  useEffect(() => {
    const bar = progressRef.current
    if (!bar) return
    const setScale = gsap.quickSetter(bar, 'scaleX') as (v: number) => void
    const st = ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: (self) => {
        setScale(self.progress)
        setScrolledPastTop(self.scroll() > 40)
      },
    })
    return () => st.kill()
  }, [])

  return (
    <header
      className={`cf-hud ${!inHeroStage ? 'cf-hud--sections' : ''} ${scrolledPastTop ? 'cf-hud--scrolled' : ''} ${menuOpen ? 'cf-hud--menu-open' : ''}`}
      role="banner"
    >
      <span ref={progressRef} className="cf-hud__progress" aria-hidden="true" />

      <div className="cf-hud__inner">
        {/* Left: CeylonForce Brand Mark */}
        <a
          href="#top"
          className="cf-hud__brand"
          aria-label="CeylonForce home"
          onClick={(e) => {
            e.preventDefault()
            soundEngine.playClick()
            onNavigateHref('#top')
          }}
        >
          <img src="/ceylonforce-logo.png" alt="CeylonForce" className="cf-hud__logo" />
        </a>

        {/* Center: 5-Phase Dot Stepper in Hero OR Glass Section Nav below */}
        <div className="cf-hud__center">
          {inHeroStage && !menuOpen ? (
            <nav className="cf-hud__phases" aria-label="Experience phases">
              {EXPERIENCE_PHASES.map((phase) => {
                const isActive = phase.index === activePhase
                return (
                  <button
                    key={phase.code}
                    type="button"
                    className={`cf-hud__phase-dot ${isActive ? 'is-active' : ''}`}
                    aria-label={`Jump to ${phase.code}: ${phase.headline}`}
                    aria-current={isActive ? 'step' : undefined}
                    onMouseEnter={() => soundEngine.playHoverTick()}
                    onClick={() => {
                      soundEngine.playClick()
                      onSelectPhase(phase.index)
                    }}
                  >
                    <span className="cf-hud__phase-core" />
                    <span className="cf-hud__phase-tip">{phase.code}</span>
                  </button>
                )
              })}
            </nav>
          ) : !menuOpen ? (
            <nav className="cf-hud__links" aria-label="Section navigation">
              {nav.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  className="cf-hud__link"
                  onMouseEnter={() => soundEngine.playHoverTick()}
                  onClick={(e) => {
                    e.preventDefault()
                    soundEngine.playClick()
                    onNavigateHref(item.href)
                  }}
                >
                  {item.label}
                </a>
              ))}
              <a
                href="#archive"
                className="cf-hud__link"
                onMouseEnter={() => soundEngine.playHoverTick()}
                onClick={(e) => {
                  e.preventDefault()
                  soundEngine.playClick()
                  onNavigateHref('#archive')
                }}
              >
                VERTICALS
              </a>
            </nav>
          ) : null}
        </div>

        {/* Right: Sound Toggle + Menu Trigger */}
        <div className="cf-hud__controls">
          <button
            type="button"
            className={`cf-hud__sound ${soundEnabled ? 'is-on' : ''}`}
            aria-label={soundEnabled ? 'Mute sound' : 'Enable sound'}
            aria-pressed={soundEnabled}
            onClick={() => {
              onToggleSound()
            }}
          >
            <span className="cf-hud__control-label">Sound</span>
            <span className="cf-hud__eq" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
          </button>

          <button
            type="button"
            className={`cf-hud__menu-btn ${menuOpen ? 'is-open' : ''}`}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            aria-controls="cf-cosmic-menu"
            onClick={() => {
              soundEngine.playClick()
              onToggleMenu()
            }}
          >
            <span className="cf-hud__control-label">{menuOpen ? 'CLOSE' : 'MENU'}</span>
            <span className="cf-hud__menu-icon" aria-hidden="true">
              <i />
              <i />
            </span>
          </button>
        </div>
      </div>
    </header>
  )
}
