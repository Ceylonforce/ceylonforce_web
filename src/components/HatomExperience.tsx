import { useCallback, useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { EXPERIENCE_PHASES, HYPER_NARRATIVE_LINES } from '../data/phases'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { soundEngine } from '../audio/soundEngine'
import type { CeylonForceWorld } from '../experience/CeylonForceWorld'

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger)
}

export interface HatomExperienceProps {
  entered: boolean
  activePhase: number
  onPhaseChange: (phaseIndex: number) => void
  onLoadProgress: (percent: number) => void
  onLoadComplete: () => void
  onStageVisibilityChange: (inHero: boolean) => void
  onNavigateHref: (href: string) => void
  scrollTrackRef: React.RefObject<HTMLElement | null>
}

export default function HatomExperience({
  entered,
  activePhase,
  onPhaseChange,
  onLoadProgress,
  onLoadComplete,
  onStageVisibilityChange,
  onNavigateHref,
  scrollTrackRef,
}: HatomExperienceProps) {
  const canvasHostRef = useRef<HTMLDivElement>(null)
  const worldRef = useRef<CeylonForceWorld | null>(null)
  const holdTweenRef = useRef<gsap.core.Tween | null>(null)
  const holdObjRef = useRef({ value: 0 })
  const reduced = useReducedMotion()

  const [holdPct, setHoldPct] = useState(0)
  const [hyperMode, setHyperMode] = useState(false)
  const [subtitleIdx, setSubtitleIdx] = useState(0)
  const [drawerPhase, setDrawerPhase] = useState<number | null>(null)
  const [heroHovered, setHeroHovered] = useState(false)
  const drawerOpen = drawerPhase === activePhase

  // Dev-mode 3D Free-Cam & Axis/Coordinate Inspector (from commit ad91549)
  const [devFreeCam, setDevFreeCam] = useState(false)
  const [devTelemetry, setDevTelemetry] = useState<{
    cam: [number, number, number]
    target: [number, number, number]
    hit: { x: number; y: number; z: number; dist: number; name: string } | null
  }>({ cam: [0, 0.35, 6.2], target: [0, 0.15, 0], hit: null })
  const [devCopied, setDevCopied] = useState(false)

  useEffect(() => {
    if (!import.meta.env.DEV) return
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey && e.code === 'KeyD') {
        e.preventDefault()
        setDevFreeCam((prev) => !prev)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  useEffect(() => {
    if (!import.meta.env.DEV) return
    void worldRef.current?.setDevFreeCam(devFreeCam)
    if (!devFreeCam) return
    const id = window.setInterval(() => {
      const t = worldRef.current?.getDevTelemetry()
      if (t) setDevTelemetry(t)
    }, 100)
    return () => window.clearInterval(id)
  }, [devFreeCam])

  const emitHoldProgress = useCallback((val: number) => {
    setHoldPct(Math.round(val * 100))
    worldRef.current?.setHoldProgress(val)
    soundEngine.setHoldIntensity(val)
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('cf:hold-progress', { detail: { progress: val } }))
    }
  }, [])

  // Mount persistent site-wide Three.js WebGL world asynchronously (keeps SSR/Node tests clean)
  useEffect(() => {
    const host = canvasHostRef.current
    if (!host) return

    let disposed = false
    let localWorld: CeylonForceWorld | null = null

    void import('../experience/CeylonForceWorld').then(({ CeylonForceWorld: WorldCtor }) => {
      if (disposed || !canvasHostRef.current) return
      localWorld = new WorldCtor(
        canvasHostRef.current,
        {
          onLoadProgress,
          onLoadComplete,
          onHoverHero: setHeroHovered,
          onPhaseChange: (phase) => {
            onPhaseChange(phase)
            if (entered) {
              soundEngine.playPhaseTransition(phase)
            }
          },
        },
        reduced,
      )
      worldRef.current = localWorld
    })

    const onResize = () => worldRef.current?.resize()
    window.addEventListener('resize', onResize, { passive: true })

    return () => {
      disposed = true
      window.removeEventListener('resize', onResize)
      localWorld?.dispose()
      worldRef.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced])

  // Sync BOTH the 5-Phase Hero Scroll (u: 0..4) AND Full-Site Story Scroll (u: 4..9) to the uninterrupted 3D World!
  useEffect(() => {
    const track = scrollTrackRef.current
    if (!track) return

    const heroTrigger = ScrollTrigger.create({
      trigger: track,
      start: 'top top',
      end: 'bottom bottom',
      scrub: 0.35,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        worldRef.current?.setScrollProgress(self.progress)
        onStageVisibilityChange(self.progress < 0.995)
      },
      onLeave: () => {
        onStageVisibilityChange(false)
      },
      onEnterBack: () => {
        onStageVisibilityChange(true)
      },
    })

    const postHeroTrigger = ScrollTrigger.create({
      trigger: track,
      start: 'bottom bottom',
      end: () => Math.max(1, document.documentElement.scrollHeight - window.innerHeight),
      scrub: 0.45,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        worldRef.current?.setPostHeroProgress(self.progress)
      },
      onLeaveBack: () => {
        worldRef.current?.setPostHeroProgress(0)
      },
    })

    return () => {
      heroTrigger.kill()
      postHeroTrigger.kill()
    }
  }, [scrollTrackRef, onStageVisibilityChange])

  // Track pointer NDC site-wide for continuous WebGL parallax across all sections
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const ndcX = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1
      const ndcY = -((e.clientY / Math.max(window.innerHeight, 1)) * 2 - 1)
      worldRef.current?.setPointer(ndcX, ndcY)
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [])

  // Cycle Hyper-Dimension cinematic subtitles while active
  useEffect(() => {
    worldRef.current?.setHyperMode(hyperMode)
    soundEngine.setHyperMode(hyperMode)
    if (!hyperMode) return
    const interval = window.setInterval(() => {
      setSubtitleIdx((prev) => (prev + 1) % HYPER_NARRATIVE_LINES.length)
    }, 3600)
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setHyperMode(false)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.clearInterval(interval)
      window.removeEventListener('keydown', onKey)
    }
  }, [hyperMode])

  const startHold = useCallback(() => {
    if (!entered || drawerOpen || hyperMode) return
    holdTweenRef.current?.kill()
    holdTweenRef.current = gsap.to(holdObjRef.current, {
      value: 1,
      duration: 1.05,
      ease: 'power2.in',
      onUpdate: () => emitHoldProgress(holdObjRef.current.value),
      onComplete: () => {
        soundEngine.playPhaseTransition(4)
        setSubtitleIdx(0)
        setHyperMode(true)
        gsap.to(holdObjRef.current, {
          value: 0,
          duration: 0.45,
          ease: 'power2.out',
          onUpdate: () => emitHoldProgress(holdObjRef.current.value),
        })
      },
    })
  }, [entered, drawerOpen, hyperMode, emitHoldProgress])

  const cancelHold = useCallback(() => {
    holdTweenRef.current?.kill()
    if (holdObjRef.current.value <= 0.001) return
    holdTweenRef.current = gsap.to(holdObjRef.current, {
      value: 0,
      duration: 0.4,
      ease: 'power3.out',
      onUpdate: () => emitHoldProgress(holdObjRef.current.value),
    })
  }, [emitHoldProgress])

  const currentPhase = EXPERIENCE_PHASES[activePhase] ?? EXPERIENCE_PHASES[0]

  return (
    <>
      {/* Persistent Site-Wide Fixed 3D WebGL Backdrop Canvas (Single Uninterrupted World for Entire Story!) */}
      <div
        ref={canvasHostRef}
        className="cf-global-webgl"
        style={devFreeCam ? { pointerEvents: 'auto', zIndex: 35, cursor: 'grab' } : undefined}
        aria-hidden="true"
      />

      <section
        ref={scrollTrackRef}
        id="top"
        className={`cf-exp ${hyperMode ? 'is-hyper' : ''} ${heroHovered ? 'is-hero-hover' : ''}`}
        aria-label="CeylonForce Interactive 3D Journey"
      >
        <div
          className="cf-exp__sticky"
          data-cursor={devFreeCam ? 'default' : hyperMode ? 'explore' : 'hold'}
          onPointerDown={(e) => {
            if (devFreeCam) return
            const target = e.target as HTMLElement | null
            if (target?.closest('button, a, .cf-phase-drawer, .cf-dev-inspector')) return
            startHold()
          }}
          onPointerUp={cancelHold}
          onPointerCancel={cancelHold}
          onPointerLeave={cancelHold}
        >
          {/* Phase HUD Content */}
          <div
            className={`cf-exp__overlay ${hyperMode ? 'is-hidden' : ''}`}
            style={devFreeCam ? { pointerEvents: 'none', opacity: 0.16 } : undefined}
          >
            <div
              key={currentPhase.code}
              className={`cf-exp__panel cf-exp__panel--${currentPhase.align}`}
            >
              <span className="cf-exp__badge">{currentPhase.code}</span>
              <h1 className="cf-exp__headline">{currentPhase.headline}</h1>

              <div className="cf-exp__cta-row">
                <button
                  type="button"
                  className="cf-exp__find-more"
                  onMouseEnter={() => soundEngine.playHoverTick()}
                  onClick={() => {
                    soundEngine.playClick()
                    setDrawerPhase(activePhase)
                  }}
                >
                  <span className="cf-exp__find-icon" aria-hidden="true">
                    ↳
                  </span>
                  <span>+ {currentPhase.ctaLabel}</span>
                </button>

                <a
                  href={currentPhase.ctaTarget}
                  className="cf-exp__jump-link"
                  onMouseEnter={() => soundEngine.playHoverTick()}
                  onClick={(e) => {
                    e.preventDefault()
                    soundEngine.playClick()
                    onNavigateHref(currentPhase.ctaTarget)
                  }}
                >
                  JUMP TO SECTION ↗
                </a>
              </div>
            </div>

            {currentPhase.sectorCallout && (
              <aside className="cf-exp__callout" aria-label="CeylonForce industry ecosystem">
                <p>
                  Rooted in <span className="is-lime">Sri Lanka</span>, CeylonForce builds digital
                  systems across{' '}
                  {currentPhase.sectorCallout.map((sector, idx) => (
                    <span key={sector}>
                      <a
                        href="#industries"
                        className={`cf-exp__sector-tag cf-exp__sector-tag--${idx % 3}`}
                        onClick={(e) => {
                          e.preventDefault()
                          soundEngine.playClick()
                          onNavigateHref('#industries')
                        }}
                      >
                        {sector} ↗
                      </a>
                      {idx < currentPhase.sectorCallout!.length - 1 ? ', ' : '.'}
                    </span>
                  ))}
                </p>
              </aside>
            )}

            <div className="cf-exp__caption" aria-live="polite">
              {currentPhase.caption}
            </div>

            <div className="cf-exp__bottom-center">
              <button
                type="button"
                className="cf-exp__hold-pill"
                onPointerDown={(e) => {
                  e.stopPropagation()
                  startHold()
                }}
                onPointerUp={(e) => {
                  e.stopPropagation()
                  cancelHold()
                }}
                onPointerLeave={cancelHold}
              >
                <span className="cf-exp__hold-ring" aria-hidden="true">
                  <svg viewBox="0 0 36 36">
                    <circle cx="18" cy="18" r="15" className="cf-exp__hold-track" />
                    <circle
                      cx="18"
                      cy="18"
                      r="15"
                      className="cf-exp__hold-fill"
                      style={{
                        strokeDashoffset: `${94.25 * (1 - holdPct / 100)}`,
                      }}
                    />
                  </svg>
                </span>
                <span>
                  {holdPct > 0 ? `ACTIVATING ${holdPct}%` : 'CLICK & HOLD TO INSPECT THE FORCE'}
                </span>
              </button>
              <span className="cf-exp__scroll-cue">
                {activePhase === 0 ? 'SCROLL TO DISCOVER' : `0${activePhase + 1} / 10`}
              </span>
            </div>
          </div>

          {/* Hyper-Dimension Monochrome Narrative Overlay */}
          <div
            className={`cf-hyper ${hyperMode ? 'is-active' : ''}`}
            aria-hidden={!hyperMode}
            aria-live="polite"
          >
            <div className="cf-hyper__reticle" aria-hidden="true" />
            <p className="cf-hyper__subtitle" key={subtitleIdx}>
              {HYPER_NARRATIVE_LINES[subtitleIdx]}
            </p>
            <button
              type="button"
              className="cf-hyper__exit"
              onClick={() => {
                soundEngine.playClick()
                setHyperMode(false)
              }}
            >
              EXIT DIMENSION ×
            </button>
          </div>

          {/* Glassmorphic Phase Detail Drawer */}
          <div
            className={`cf-phase-drawer ${drawerOpen ? 'is-open' : ''}`}
            role="dialog"
            aria-hidden={!drawerOpen}
            aria-label={currentPhase.drawerTitle}
          >
            <div className="cf-phase-drawer__head">
              <span className="cf-exp__badge">{currentPhase.code}</span>
              <button
                type="button"
                className="cf-phase-drawer__close"
                aria-label="Close phase details"
                onClick={() => {
                  soundEngine.playClick()
                  setDrawerPhase(null)
                }}
              >
                CLOSE ×
              </button>
            </div>
            <h2 className="cf-phase-drawer__title">{currentPhase.drawerTitle}</h2>
            <p className="cf-phase-drawer__body">{currentPhase.drawerBody}</p>
            <ul className="cf-phase-drawer__list" role="list">
              {currentPhase.highlights.map((h) => (
                <li key={h}>{h}</li>
              ))}
            </ul>
            <a
              href={currentPhase.ctaTarget}
              className="cf-phase-drawer__cta"
              onClick={(e) => {
                e.preventDefault()
                soundEngine.playClick()
                setDrawerPhase(null)
                onNavigateHref(currentPhase.ctaTarget)
              }}
            >
              EXPLORE FULL SECTION →
            </a>
          </div>
        </div>
      </section>

      {/* Dev-Only 3D Free-Cam & Axis/Coordinate Inspector (Alt+D, from commit ad91549) */}
      {import.meta.env.DEV && (
        <div
          className="cf-dev-inspector"
          style={{
            position: 'fixed',
            right: 14,
            bottom: 14,
            zIndex: 650,
            fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
            fontSize: 11,
            color: '#f4f0ff',
            pointerEvents: 'auto',
          }}
        >
          {!devFreeCam ? (
            <button
              type="button"
              onClick={() => setDevFreeCam(true)}
              style={{
                background: 'rgba(13, 10, 24, 0.85)',
                border: '1px solid rgba(193, 255, 18, 0.55)',
                color: '#c1ff12',
                padding: '6px 10px',
                borderRadius: 6,
                cursor: 'pointer',
                fontFamily: 'inherit',
                fontSize: 11,
                letterSpacing: '0.06em',
              }}
              title="Toggle 3D Free-Cam & Axis Inspector (Alt+D)"
            >
              DEV 3D (Alt+D)
            </button>
          ) : (
            <div
              style={{
                width: 310,
                background: 'rgba(10, 8, 20, 0.92)',
                border: '1px solid rgba(193, 255, 18, 0.45)',
                borderRadius: 8,
                padding: 10,
                boxShadow: '0 10px 30px rgba(0,0,0,0.6)',
                backdropFilter: 'blur(8px)',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 6,
                }}
              >
                <strong style={{ color: '#c1ff12', letterSpacing: '0.06em' }}>
                  DEV 3D INSPECTOR
                </strong>
                <button
                  type="button"
                  onClick={() => setDevFreeCam(false)}
                  style={{
                    background: 'rgba(255,255,255,0.1)',
                    border: 'none',
                    color: '#fff',
                    padding: '2px 7px',
                    borderRadius: 4,
                    cursor: 'pointer',
                    fontSize: 11,
                  }}
                >
                  EXIT (Alt+D)
                </button>
              </div>

              <div style={{ color: '#a59ec0', marginBottom: 6, fontSize: 10 }}>
                <span style={{ color: '#ff5555' }}>X:Red</span> ·{' '}
                <span style={{ color: '#50fa7b' }}>Y:Green</span> ·{' '}
                <span style={{ color: '#61afef' }}>Z:Blue</span> · Grid = 1u @ y=-1.7
              </div>

              <div style={{ lineHeight: 1.55, marginBottom: 8 }}>
                <div>
                  <span style={{ color: '#8e86ab' }}>CAM:</span> [{devTelemetry.cam.join(', ')}]
                </div>
                <div>
                  <span style={{ color: '#8e86ab' }}>LOOK:</span> [{devTelemetry.target.join(', ')}]
                </div>
                {devTelemetry.hit ? (
                  <div
                    style={{
                      marginTop: 4,
                      padding: 6,
                      background: 'rgba(193, 255, 18, 0.1)',
                      borderRadius: 4,
                    }}
                  >
                    <div style={{ color: '#c1ff12' }}>
                      HIT: [{devTelemetry.hit.x}, {devTelemetry.hit.y}, {devTelemetry.hit.z}]
                    </div>
                    <div style={{ color: '#b8b0d4', fontSize: 10 }}>
                      Origin dist: {devTelemetry.hit.dist}u
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        if (!devTelemetry.hit) return
                        void navigator.clipboard?.writeText(
                          `[${devTelemetry.hit.x}, ${devTelemetry.hit.y}, ${devTelemetry.hit.z}]`,
                        )
                        setDevCopied(true)
                        window.setTimeout(() => setDevCopied(false), 1200)
                      }}
                      style={{
                        marginTop: 4,
                        background: '#c1ff12',
                        color: '#090612',
                        border: 'none',
                        borderRadius: 4,
                        padding: '2px 8px',
                        fontWeight: 700,
                        fontSize: 10,
                        cursor: 'pointer',
                      }}
                    >
                      {devCopied ? 'COPIED!' : 'COPY HIT XYZ'}
                    </button>
                  </div>
                ) : (
                  <div style={{ color: '#8e86ab', fontSize: 10, marginTop: 4 }}>
                    Click any 3D object or ground to measure XYZ
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginBottom: 6 }}>
                {(
                  [
                    ['Home', [0, 0.35, 6.2], [0, 0.15, 0]],
                    ['Lotus', [6.4, 3.2, -7.5], [6.4, 2.5, -15.5]],
                    ['Colombo', [9.5, 2.2, -6.5], [9.5, 1.2, -14.8]],
                    ['Galle', [-3.5, 1.8, -6.8], [-3.5, 1.2, -13.6]],
                    ['Chaitya', [-6.3, 2.2, -7.5], [-6.3, 1.2, -15.4]],
                    ['Sigiriya', [-8.9, 2.0, -7.2], [-8.9, 1.2, -14.8]],
                  ] as Array<[string, [number, number, number], [number, number, number]]>
                ).map(([label, pos, target]) => (
                  <button
                    key={label}
                    type="button"
                    onClick={() => worldRef.current?.teleportDevCamera(pos, target)}
                    style={{
                      background: 'rgba(255,255,255,0.08)',
                      border: '1px solid rgba(255,255,255,0.16)',
                      color: '#e5e0f7',
                      padding: '2px 6px',
                      borderRadius: 4,
                      cursor: 'pointer',
                      fontSize: 10,
                    }}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div style={{ color: '#8e86ab', fontSize: 9.5 }}>
                Drag: Orbit · Right-Drag: Pan · Scroll: Zoom · WASD/QE: Fly (+Shift)
              </div>
            </div>
          )}
        </div>
      )}
    </>
  )
}
