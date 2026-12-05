import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { EXPERIENCE_PHASES } from '../data/phases'
import { soundEngine } from '../audio/soundEngine'

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger)
}

interface StoryNode {
  index: number
  code: string
  label: string
  phaseIndex?: number
  href?: string
}

const STORY_NODES: StoryNode[] = [
  ...EXPERIENCE_PHASES.map((p) => ({
    index: p.index,
    code: p.code,
    label: p.headline,
    phaseIndex: p.index,
  })),
  { index: 5, code: 'PHASE 06', label: 'THE FORCE', href: '#about' },
  { index: 6, code: 'PHASE 07', label: '07 INDUSTRIES', href: '#industries' },
  { index: 7, code: 'PHASE 08', label: '08 CAPABILITIES', href: '#capabilities' },
  { index: 8, code: 'PHASE 09', label: 'LEADERSHIP', href: '#leadership' },
  { index: 9, code: 'PHASE 10', label: 'CONTACT', href: '#contact' },
]

export interface HatomHUDProps {
  activeStoryIndex: number
  soundEnabled: boolean
  menuOpen: boolean
  onToggleSound: () => void
  onToggleMenu: () => void
  onSelectPhase: (phaseIndex: number) => void
  onNavigateHref: (href: string) => void
}

export default function HatomHUD({
  activeStoryIndex,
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
      className={`cf-hud ${scrolledPastTop ? 'cf-hud--scrolled' : ''} ${menuOpen ? 'cf-hud--menu-open' : ''}`}
      role="banner"
    >
      <span ref={progressRef} className="cf-hud__progress" aria-hidden="true" />

      <div className="cf-hud__inner">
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

        {/* Single Persistent 10-Phase Hatom Story Stepper across the ENTIRE website */}
        <div className="cf-hud__center">
          {!menuOpen && (
            <nav className="cf-hud__phases" aria-label="CeylonForce 10-phase story">
              {STORY_NODES.map((node) => {
                const isActive = node.index === activeStoryIndex
                return (
                  <span key={node.code} className="cf-hud__phase-slot">
                    {node.index === 5 && <span className="cf-hud__phase-sep" aria-hidden="true" />}
                    <button
                      type="button"
                      className={`cf-hud__phase-dot ${isActive ? 'is-active' : ''}`}
                      aria-label={`Jump to ${node.code}: ${node.label}`}
                      aria-current={isActive ? 'step' : undefined}
                      onMouseEnter={() => soundEngine.playHoverTick()}
                      onClick={() => {
                        soundEngine.playClick()
                        if (typeof node.phaseIndex === 'number') {
                          onSelectPhase(node.phaseIndex)
                        } else if (node.href) {
                          onNavigateHref(node.href)
                        }
                      }}
                    >
                      <span className="cf-hud__phase-core" />
                      <span className="cf-hud__phase-tip">
                        {node.code} · {node.label}
                      </span>
                    </button>
                  </span>
                )
              })}
            </nav>
          )}
        </div>

        <div className="cf-hud__controls">
          <button
            type="button"
            className={`cf-hud__sound ${soundEnabled ? 'is-on' : ''}`}
            aria-label={soundEnabled ? 'Mute sound' : 'Enable sound'}
            aria-pressed={soundEnabled}
            onClick={onToggleSound}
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
