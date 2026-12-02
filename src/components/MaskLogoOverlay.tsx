import {
  forwardRef,
  useCallback,
  useEffect,
  useRef,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react'

const WORDMARK = 'CEYLONFORCE'
const GLYPHS = Array.from(WORDMARK)

export interface MaskLogoOverlayProps {
  className?: string
  initialPhase?: 'idle' | 'active' | 'settled'
  reducedMotion?: boolean
}

interface GlyphSpring {
  x: number
  y: number
  scale: number
  rot: number
  glow: number
  vx: number
  vy: number
  vs: number
  vr: number
  vg: number
}

interface CachedRect {
  cx: number
  cy: number
}

function createSprings(count: number): GlyphSpring[] {
  return Array.from({ length: count }, () => ({
    x: 0,
    y: 0,
    scale: 1,
    rot: 0,
    glow: 0,
    vx: 0,
    vy: 0,
    vs: 0,
    vr: 0,
    vg: 0,
  }))
}

export const MaskLogoOverlay = forwardRef<HTMLDivElement, MaskLogoOverlayProps>(
  function MaskLogoOverlay(
    { className, initialPhase = 'idle', reducedMotion = false },
    forwardedRef,
  ) {
    const localRootRef = useRef<HTMLDivElement | null>(null)
    const wordmarkRef = useRef<HTMLDivElement | null>(null)
    const innerRefs = useRef<(HTMLSpanElement | null)[]>([])

    const triggerRippleRef = useRef<((originIndex: number) => void) | null>(null)

    const setRootRef = useCallback(
      (node: HTMLDivElement | null) => {
        localRootRef.current = node
        if (typeof forwardedRef === 'function') {
          forwardedRef(node)
        } else if (forwardedRef) {
          forwardedRef.current = node
        }
      },
      [forwardedRef],
    )

    useEffect(() => {
      if (reducedMotion || typeof window === 'undefined') return
      const rootEl = localRootRef.current
      const wordmarkEl = wordmarkRef.current
      if (!rootEl || !wordmarkEl) return

      const springs = createSprings(GLYPHS.length)
      let cachedCenters: CachedRect[] = []
      let wordmarkBounds: DOMRect | null = null
      let rectsDirty = true

      let pointerX = 0
      let pointerY = 0
      let pointerActive = false
      let focusBlend = 0

      let rippleOrigin = -1
      let rippleStart = 0
      const RIPPLE_DURATION_MS = 780

      let rafId = 0
      let running = false

      const measureCenters = () => {
        wordmarkBounds = wordmarkEl.getBoundingClientRect()
        cachedCenters = innerRefs.current.map((el) => {
          if (!el) return { cx: 0, cy: 0 }
          const r = el.getBoundingClientRect()
          return { cx: r.left + r.width * 0.5, cy: r.top + r.height * 0.5 }
        })
        rectsDirty = false
      }

      const resetGlyphStyles = () => {
        for (let i = 0; i < GLYPHS.length; i++) {
          const el = innerRefs.current[i]
          if (el) {
            el.style.transform = ''
            el.style.opacity = ''
            el.style.textShadow = ''
          }
        }
      }

      const step = (now: number) => {
        if (rootEl.dataset.phase !== 'settled') {
          running = false
          rafId = 0
          pointerActive = false
          focusBlend = 0
          resetGlyphStyles()
          return
        }

        if (rectsDirty) {
          measureCenters()
        }

        const radius = Math.max(150, Math.min(260, window.innerWidth * 0.17))
        const targetFocus = pointerActive ? 1 : 0
        focusBlend += (targetFocus - focusBlend) * 0.12

        const rippleAge = rippleOrigin >= 0 ? now - rippleStart : -1
        const rippleAlive = rippleOrigin >= 0 && rippleAge < RIPPLE_DURATION_MS + GLYPHS.length * 45

        const stiffness = 0.15
        const damping = 0.78
        let maxEnergy = Math.abs(targetFocus - focusBlend)

        for (let i = 0; i < GLYPHS.length; i++) {
          const sp = springs[i]
          const center = cachedCenters[i]

          let targetX = 0
          let targetY = 0
          let targetScale = 1
          let targetRot = 0
          let targetGlow = 0

          if (pointerActive && center) {
            const dx = center.cx - pointerX
            const dy = center.cy - pointerY
            const dist = Math.hypot(dx, dy)
            if (dist < radius) {
              const t = 1 - dist / radius
              const falloff = t * t
              const invDist = dist > 0.001 ? 1 / dist : 0

              // Magnetic parting + sculptural upward lift along cursor proximity
              targetX += dx * invDist * falloff * 12
              targetY += -falloff * 18 + dy * invDist * falloff * 5
              targetScale += falloff * 0.14
              targetRot += (dx / radius) * falloff * -7
              targetGlow = Math.max(targetGlow, falloff)
            }
          }

          if (rippleAlive) {
            const delay = Math.abs(i - rippleOrigin) * 42
            const localT = (rippleAge - delay) / 520
            if (localT > 0 && localT < 1) {
              const env = Math.sin(localT * Math.PI) * Math.exp(-localT * 1.4)
              targetY -= env * 22
              targetScale += env * 0.16
              targetGlow = Math.max(targetGlow, env)
            }
          }

          sp.vx = (sp.vx + (targetX - sp.x) * stiffness) * damping
          sp.vy = (sp.vy + (targetY - sp.y) * stiffness) * damping
          sp.vs = (sp.vs + (targetScale - sp.scale) * stiffness) * damping
          sp.vr = (sp.vr + (targetRot - sp.rot) * stiffness) * damping
          sp.vg = (sp.vg + (targetGlow - sp.glow) * 0.18) * 0.74

          sp.x += sp.vx
          sp.y += sp.vy
          sp.scale += sp.vs
          sp.rot += sp.vr
          sp.glow += sp.vg

          const energy =
            Math.abs(sp.x) +
            Math.abs(sp.y) +
            Math.abs(sp.scale - 1) * 40 +
            Math.abs(sp.rot) +
            Math.abs(sp.vx) +
            Math.abs(sp.vy) +
            Math.abs(sp.glow) * 10
          if (energy > maxEnergy) maxEnergy = energy

          const el = innerRefs.current[i]
          if (el) {
            el.style.transform = `translate3d(${sp.x.toFixed(2)}px, ${sp.y.toFixed(2)}px, 0) scale(${sp.scale.toFixed(4)}) rotate(${sp.rot.toFixed(2)}deg)`
            const dimOpacity = 1 - focusBlend * 0.36 + sp.glow * focusBlend * 0.36
            el.style.opacity = Math.min(1, Math.max(0.58, dimOpacity)).toFixed(3)
            el.style.textShadow =
              sp.glow > 0.02
                ? `0 0 ${(sp.glow * 28).toFixed(1)}px rgba(255, 255, 255, ${(sp.glow * 0.52).toFixed(3)})`
                : ''
          }
        }

        if (!rippleAlive) {
          rippleOrigin = -1
        }

        if (pointerActive || rippleAlive || maxEnergy > 0.02) {
          rafId = requestAnimationFrame(step)
        } else {
          running = false
          rafId = 0
          resetGlyphStyles()
        }
      }

      const ensureLoop = () => {
        if (running) return
        running = true
        rafId = requestAnimationFrame(step)
      }

      const onPointerMove = (e: PointerEvent) => {
        if (rootEl.dataset.phase !== 'settled') return
        if (rectsDirty || !wordmarkBounds) {
          measureCenters()
        }
        pointerX = e.clientX
        pointerY = e.clientY

        const pad = 180
        const b = wordmarkBounds
        const inZone =
          !!b &&
          pointerX >= b.left - pad &&
          pointerX <= b.right + pad &&
          pointerY >= b.top - pad &&
          pointerY <= b.bottom + pad

        if (inZone) {
          pointerActive = true
          ensureLoop()
        } else if (pointerActive) {
          pointerActive = false
          ensureLoop()
        }
      }

      const onPointerLeave = () => {
        if (!pointerActive) return
        pointerActive = false
        ensureLoop()
      }

      const markDirty = () => {
        rectsDirty = true
      }

      triggerRippleRef.current = (originIndex: number) => {
        if (rootEl.dataset.phase !== 'settled') return
        if (rectsDirty) measureCenters()
        rippleOrigin = Math.max(0, Math.min(GLYPHS.length - 1, originIndex))
        rippleStart = performance.now()
        ensureLoop()
      }

      window.addEventListener('pointermove', onPointerMove, { passive: true })
      document.addEventListener('pointerleave', onPointerLeave)
      window.addEventListener('resize', markDirty, { passive: true })
      window.addEventListener('scroll', markDirty, { passive: true })

      return () => {
        triggerRippleRef.current = null
        if (rafId) cancelAnimationFrame(rafId)
        window.removeEventListener('pointermove', onPointerMove)
        document.removeEventListener('pointerleave', onPointerLeave)
        window.removeEventListener('resize', markDirty)
        window.removeEventListener('scroll', markDirty)
        resetGlyphStyles()
      }
    }, [reducedMotion])

    const handleWordmarkPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
      const clickX = e.clientX
      let nearest = Math.floor(GLYPHS.length / 2)
      let minDist = Number.POSITIVE_INFINITY
      for (let i = 0; i < GLYPHS.length; i++) {
        const el = innerRefs.current[i]
        if (!el) continue
        const rect = el.getBoundingClientRect()
        const d = Math.abs(rect.left + rect.width * 0.5 - clickX)
        if (d < minDist) {
          minDist = d
          nearest = i
        }
      }
      triggerRippleRef.current?.(nearest)
    }

    const handleWordmarkKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        triggerRippleRef.current?.(Math.floor(GLYPHS.length / 2))
      }
    }

    return (
      <div
        ref={setRootRef}
        className={className ? `cf-logo-overlay ${className}` : 'cf-logo-overlay'}
        data-phase={initialPhase}
      >
        {/* Hairline vertical spine bridging the Raksha mask's central axis to the wordmark */}
        <span className="cf-logo-overlay__axis" aria-hidden="true" />

        <div
          ref={wordmarkRef}
          className="cf-logo-overlay__wordmark"
          role="button"
          tabIndex={0}
          aria-label={WORDMARK}
          onPointerDown={handleWordmarkPointerDown}
          onKeyDown={handleWordmarkKeyDown}
        >
          {GLYPHS.map((char, index) => (
            <span
              key={`${char}-${index}`}
              className="cf-logo-overlay__glyph-mask"
              aria-hidden="true"
            >
              <span className="cf-logo-overlay__glyph">
                <span
                  ref={(el) => {
                    innerRefs.current[index] = el
                  }}
                  className="cf-logo-overlay__glyph-inner"
                >
                  {char}
                </span>
              </span>
            </span>
          ))}
        </div>
      </div>
    )
  },
)
