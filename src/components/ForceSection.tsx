import { useCallback, useEffect, useRef, useState } from 'react'
import { about, process as processSteps } from '../data/content'
import { useEditorialReveal } from '../hooks/useEditorialReveal'

export interface ForceSectionProps {
  onNavigateHref?: (href: string) => void
}

interface FluidSpringState {
  initialized: boolean
  cx: number
  cy: number
  w: number
  h: number
  vx: number
  vy: number
  vw: number
  vh: number
  tx: number
  ty: number
  tw: number
  th: number
  stretch: number
  vStretch: number
  card: number
  vCard: number
}

export default function ForceSection({ onNavigateHref }: ForceSectionProps) {
  const sectionRef = useRef<HTMLElement>(null)
  const [activeIndex, setActiveIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const trackRef = useRef<HTMLDivElement>(null)
  const lensRef = useRef<HTMLSpanElement>(null)
  const dropRef = useRef<HTMLSpanElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([])
  const rafRef = useRef<number>(0)
  const lastTimeRef = useRef<number>(0)

  const springRef = useRef<FluidSpringState>({
    initialized: false,
    cx: 0,
    cy: 0,
    w: 112,
    h: 36,
    vx: 0,
    vy: 0,
    vw: 0,
    vh: 0,
    tx: 0,
    ty: 0,
    tw: 112,
    th: 36,
    stretch: 0,
    vStretch: 0,
    card: 0,
    vCard: 0,
  })

  useEditorialReveal(sectionRef)

  const applyFluidStyles = useCallback((s: FluidSpringState) => {
    const lensEl = lensRef.current
    const dropEl = dropRef.current
    const stageEl = stageRef.current

    if (lensEl) {
      const left = s.cx - s.w / 2
      const top = s.cy - s.h / 2
      lensEl.style.opacity = '1'
      lensEl.style.width = `${s.w.toFixed(2)}px`
      lensEl.style.height = `${s.h.toFixed(2)}px`
      lensEl.style.transform = `translate3d(${left.toFixed(2)}px, ${top.toFixed(2)}px, 0)`
    }

    if (dropEl) {
      // Exact 2D volume-preserving water-droplet squash & stretch
      const scaleY = Math.max(0.86, Math.min(1.36, 1 + s.stretch * 0.34))
      const scaleX = 1 / Math.sqrt(scaleY)
      dropEl.style.transform = `scale3d(${scaleX.toFixed(4)}, ${scaleY.toFixed(4)}, 1)`
    }

    if (stageEl) {
      const cardSy = Math.max(0.96, Math.min(1.055, 1 + s.card * 0.045))
      const cardSx = 1 / Math.sqrt(cardSy)
      stageEl.style.transform = `scale3d(${cardSx.toFixed(4)}, ${cardSy.toFixed(4)}, 1)`
      stageEl.style.setProperty('--stage-glow-x', `${s.cx.toFixed(1)}px`)
    }
  }, [])

  const startFluidLoop = useCallback(() => {
    if (typeof window === 'undefined' || rafRef.current) return
    lastTimeRef.current = performance.now()

    const step = (now: number) => {
      const dt = Math.min(0.032, Math.max(0.001, (now - lastTimeRef.current) / 1000))
      lastTimeRef.current = now
      const s = springRef.current

      // 1. Underdamped fluid glide for bubble center & dimensions
      const posK = 165
      const posD = 16.8
      s.vx += ((s.tx - s.cx) * posK - s.vx * posD) * dt
      s.vy += ((s.ty - s.cy) * posK - s.vy * posD) * dt
      s.cx += s.vx * dt
      s.cy += s.vy * dt

      const sizeK = 185
      const sizeD = 18.5
      s.vw += ((s.tw - s.w) * sizeK - s.vw * sizeD) * dt
      s.vh += ((s.th - s.h) * sizeK - s.vh * sizeD) * dt
      s.w += s.vw * dt
      s.h += s.vh * dt

      // 2. Velocity-coupled liquid surface tension (height rises & width pinches smoothly during glide,
      //    then rebounds softly like water when arriving)
      const speed = Math.hypot(s.vx, s.vy)
      const targetStretch = Math.min(1, speed / 720)
      const stretchK = 210
      const stretchD = 13.2
      s.vStretch += ((targetStretch - s.stretch) * stretchK - s.vStretch * stretchD) * dt
      s.stretch += s.vStretch * dt

      // 3. Coupled water-surface swell on the card below
      const cardK = 135
      const cardD = 11.8
      s.vCard += ((0 - s.card) * cardK - s.vCard * cardD) * dt
      s.card += s.vCard * dt

      applyFluidStyles(s)

      const settled =
        Math.abs(s.tx - s.cx) < 0.08 &&
        Math.abs(s.ty - s.cy) < 0.08 &&
        Math.abs(s.vx) < 0.15 &&
        Math.abs(s.vy) < 0.15 &&
        Math.abs(s.tw - s.w) < 0.08 &&
        Math.abs(s.th - s.h) < 0.08 &&
        Math.abs(s.stretch) < 0.001 &&
        Math.abs(s.vStretch) < 0.005 &&
        Math.abs(s.card) < 0.001 &&
        Math.abs(s.vCard) < 0.005

      if (settled) {
        s.cx = s.tx
        s.cy = s.ty
        s.w = s.tw
        s.h = s.th
        s.vx = 0
        s.vy = 0
        s.vw = 0
        s.vh = 0
        s.stretch = 0
        s.vStretch = 0
        s.card = 0
        s.vCard = 0
        applyFluidStyles(s)
        rafRef.current = 0
        return
      }

      rafRef.current = window.requestAnimationFrame(step)
    }

    rafRef.current = window.requestAnimationFrame(step)
  }, [applyFluidStyles])

  useEffect(() => {
    const syncTarget = (withRipple: boolean) => {
      const btn = tabRefs.current[activeIndex]
      if (!btn) return
      const s = springRef.current
      const tx = btn.offsetLeft + btn.offsetWidth / 2
      const ty = btn.offsetTop + btn.offsetHeight / 2
      const tw = btn.offsetWidth
      const th = btn.offsetHeight

      const reduced =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches

      if (!s.initialized || reduced) {
        s.initialized = true
        s.cx = tx
        s.cy = ty
        s.w = tw
        s.h = th
        s.tx = tx
        s.ty = ty
        s.tw = tw
        s.th = th
        s.stretch = 0
        s.vStretch = 0
        s.card = 0
        s.vCard = 0
        applyFluidStyles(s)
        return
      }

      s.tx = tx
      s.ty = ty
      s.tw = tw
      s.th = th
      if (withRipple) {
        // Gentle fluid surface impulse for the bubble card below
        s.vCard += 3.1
      }
      startFluidLoop()
    }

    syncTarget(true)

    const track = trackRef.current
    if (!track || typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(() => syncTarget(false))
    ro.observe(track)
    return () => ro.disconnect()
  }, [activeIndex, applyFluidStyles, startFluidLoop])

  useEffect(() => {
    return () => {
      if (rafRef.current) {
        window.cancelAnimationFrame(rafRef.current)
        rafRef.current = 0
      }
    }
  }, [])

  useEffect(() => {
    if (paused || typeof window === 'undefined') return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % processSteps.length)
    }, 3800)

    return () => window.clearInterval(timer)
  }, [paused])

  const selectPhase = (idx: number) => {
    if (idx === activeIndex) return
    setActiveIndex(idx)
  }

  const activeStep = processSteps[activeIndex] ?? processSteps[0]

  return (
    <section ref={sectionRef} id="about" className="ed-section ed-about">
      <div className="ed-grid ed-about__top">
        <div className="ed-col-label" data-reveal="">
          <span className="ed-section-label">{about.label}</span>
        </div>

        <div className="ed-col-main" data-reveal="">
          <h2 className="ed-heading">
            {about.heading}{' '}
            <em className="ed-serif">{about.headingAccent}</em>
          </h2>
          <p className="ed-lead">{about.body}</p>
        </div>
      </div>

      <div className="ed-grid ed-about__mid">
        <div className="ed-about__aside" data-reveal="">
          <p className="ed-about__statement">{about.statement}</p>
          <a
            href="#contact"
            className="ed-inline-link"
            onClick={(e) => {
              if (!onNavigateHref) return
              e.preventDefault()
              onNavigateHref('#contact')
            }}
          >
            <span>Start a project</span>
            <span className="ed-arrow" aria-hidden="true">
              ↗
            </span>
          </a>
        </div>

        <div
          className="ed-about__process"
          data-reveal=""
          aria-label="Our delivery process"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocusCapture={() => setPaused(true)}
          onBlurCapture={() => setPaused(false)}
        >
          {/* Liquid Glass Swapping Bubble Track */}
          <div
            ref={trackRef}
            className="ed-process-bubbles"
            role="tablist"
            aria-label="Delivery phases"
          >
            <span
              ref={lensRef}
              className="ed-process-bubble__lens"
              aria-hidden="true"
            >
              <span ref={dropRef} className="ed-process-bubble__drop" />
            </span>
            {processSteps.map((step, idx) => {
              const isSelected = idx === activeIndex
              return (
                <button
                  key={step.index}
                  ref={(el) => {
                    tabRefs.current[idx] = el
                  }}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  data-process-index={idx}
                  className={`ed-process-bubble ${isSelected ? 'is-active' : ''}`}
                  onClick={() => selectPhase(idx)}
                  onMouseEnter={() => selectPhase(idx)}
                >
                  <span className="ed-process-bubble__idx">({step.index})</span>
                  <span className="ed-process-bubble__title">{step.title}</span>
                </button>
              )
            })}
          </div>

          {/* Continuously Mounted Water-Bubble Glass Stage Card */}
          <div
            ref={stageRef}
            className="ed-process-stage"
            role="tabpanel"
            aria-label={`${activeStep.title} details`}
          >
            <div className="ed-process-stage__head">
              <span className="ed-process-stage__kicker">
                PHASE {activeStep.index} / 0{processSteps.length}
              </span>
              <div className="ed-process-stage__dots" aria-hidden="true">
                {processSteps.map((step, idx) => (
                  <span
                    key={step.index}
                    className={`ed-process-stage__dot ${idx === activeIndex ? 'is-active' : ''}`}
                  />
                ))}
              </div>
            </div>
            <div key={activeStep.index} className="ed-process-stage__copy">
              <h3 className="ed-process-stage__title">{activeStep.title}</h3>
              <p className="ed-process-stage__body">{activeStep.body}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
