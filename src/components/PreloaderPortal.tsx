import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'

export interface PreloaderPortalProps {
  loadProgress: number
  assetsReady: boolean
  reducedMotion: boolean
  onEnter: (enableSound: boolean) => void
}

export default function PreloaderPortal({
  loadProgress,
  assetsReady,
  reducedMotion,
  onEnter,
}: PreloaderPortalProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const [displayPct, setDisplayPct] = useState(reducedMotion ? 100 : 0)
  const [readyToEnter, setReadyToEnter] = useState(reducedMotion)
  const [bursting, setBursting] = useState(false)
  const enteredRef = useRef(false)
  const displayPctRef = useRef(reducedMotion ? 100 : 0)

  const shownPct = reducedMotion ? 100 : displayPct
  const isReady = reducedMotion || readyToEnter

  // Smooth numeric ramp + guarantee readiness even if network is slow
  useEffect(() => {
    if (reducedMotion) return

    const target = assetsReady ? 100 : Math.min(96, Math.max(displayPctRef.current, loadProgress))
    const obj = { v: displayPctRef.current }
    const tween = gsap.to(obj, {
      v: target,
      duration: assetsReady ? 0.55 : 0.4,
      ease: 'power2.out',
      onUpdate: () => {
        const rounded = Math.round(obj.v)
        displayPctRef.current = rounded
        setDisplayPct(rounded)
      },
      onComplete: () => {
        if (assetsReady) {
          setReadyToEnter(true)
        }
      },
    })
    return () => {
      tween.kill()
    }
  }, [loadProgress, assetsReady, reducedMotion])

  // Hard fallback timer so visitor is never stuck waiting
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDisplayPct(100)
      setReadyToEnter(true)
    }, 2400)
    return () => window.clearTimeout(timer)
  }, [])

  const triggerEnter = (withSound: boolean) => {
    if (enteredRef.current) return
    enteredRef.current = true

    if (reducedMotion) {
      onEnter(withSound)
      return
    }

    setBursting(true)
    const root = rootRef.current
    if (!root) {
      onEnter(withSound)
      return
    }

    gsap.to(root, {
      opacity: 0,
      scale: 1.08,
      duration: 0.9,
      delay: 0.25,
      ease: 'power3.inOut',
      onComplete: () => onEnter(withSound),
    })
  }

  const pctStr = String(shownPct).padStart(2, '0')

  return (
    <div
      ref={rootRef}
      className={`cf-portal ${isReady ? 'is-ready' : ''} ${bursting ? 'is-bursting' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label="CeylonForce Experience Preloader"
    >
      <div className="cf-portal__top">
        <span className="cf-portal__micro">LOADING 10 PHASES</span>
      </div>

      {/* Architectural horizon contour silhouette drawn when ready (video 00:03-00:05) */}
      <svg
        className="cf-portal__horizon"
        viewBox="0 0 1440 220"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          className="cf-portal__horizon-path"
          d="M0,155 L110,142 L195,120 L270,136 L360,96 L450,126 L545,82 L630,118 L720,90 L815,122 L910,74 L1005,115 L1110,98 L1215,134 L1325,112 L1440,146"
        />
      </svg>

      {/* Center stage: wireframe emblem -> chromatic CEYLONFORCE reveal -> Click to Enter */}
      <div className="cf-portal__center">
        <span className="cf-portal__counter" aria-live="polite">
          {pctStr}
        </span>

        <div className="cf-portal__emblem-stage">
          {/* Wireframe 10-arc geometric CeylonForce emblem */}
          <svg
            className="cf-portal__wireframe"
            viewBox="0 0 160 160"
            aria-hidden="true"
          >
            {[64, 58, 52, 46, 40, 34, 28].map((r, idx) => (
              <path
                key={r}
                d={`M ${80 + r * Math.cos(-Math.PI * 0.68)} ${80 + r * Math.sin(-Math.PI * 0.68)} A ${r} ${r} 0 1 0 ${80 + r * Math.cos(Math.PI * 0.68)} ${80 + r * Math.sin(Math.PI * 0.68)}`}
                className="cf-portal__arc"
                style={{ animationDelay: `${idx * 0.08}s` }}
              />
            ))}
            <ellipse cx="80" cy="80" rx="22" ry="64" className="cf-portal__orbit" />
            <line x1="16" y1="80" x2="144" y2="80" className="cf-portal__axis" />
          </svg>

          {/* Bold editorial wordmark with chromatic neon sheen (video 00:02-00:04) */}
          <h1 className="cf-portal__wordmark" aria-label="CeylonForce">
            <span className="cf-portal__wordmark-text">CEYLONFORCE</span>
          </h1>
        </div>

        <span className="cf-portal__counter cf-portal__counter--bottom" aria-hidden="true">
          {pctStr}
        </span>

        <div className="cf-portal__actions">
          <button
            type="button"
            className="cf-portal__enter-btn"
            disabled={!isReady}
            data-cursor="enter"
            onClick={() => triggerEnter(true)}
          >
            <span className="cf-portal__enter-ring" aria-hidden="true">
              <span className="cf-portal__enter-dot" />
            </span>
            <span className="cf-portal__enter-label">CLICK TO ENTER</span>
            <span className="cf-portal__enter-sub">Click to enable sound</span>
          </button>

          <button
            type="button"
            className="cf-portal__mute-enter"
            disabled={!isReady}
            onClick={() => triggerEnter(false)}
          >
            Enter without sound
          </button>
        </div>
      </div>

      {/* Organic ink-burst portal overlay during transition (video 00:06) */}
      <div className="cf-portal__burst" aria-hidden="true" />

      <div className="cf-portal__bottom">
        <span className="cf-portal__micro">HEADPHONES RECOMMENDED</span>
      </div>
    </div>
  )
}
