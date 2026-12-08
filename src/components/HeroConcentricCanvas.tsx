import { useEffect, useRef } from 'react'

export interface HeroConcentricCanvasProps {
  active: boolean
}

function easeOutQuint(t: number): number {
  const clamped = Math.max(0, Math.min(1, t))
  return 1 - Math.pow(1 - clamped, 5)
}

/**
 * Pure, unobstructed, continuously self-animating monochrome 10-arc concentric canvas.
 * Renders CeylonForce's 10 brushed-titanium C-arcs, precision perimeter degree ticks,
 * and orbiting datum markers with smooth studio rim lighting — zero overlaid lines or white cell masks.
 */
export default function HeroConcentricCanvas({ active }: HeroConcentricCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const activeRef = useRef(active)
  const activeStartRef = useRef<number | null>(null)

  useEffect(() => {
    activeRef.current = active
    if (active && activeStartRef.current === null && typeof performance !== 'undefined') {
      activeStartRef.current = performance.now()
    }
  }, [active])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || typeof window === 'undefined') return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let width = 0
    let height = 0
    let dpr = 1
    let raf = 0
    let inView = true

    let targetPtrX = 0
    let targetPtrY = 0
    let smoothPtrX = 0
    let smoothPtrY = 0

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      width = Math.max(1, Math.floor(rect.width))
      height = Math.max(1, Math.floor(rect.height))
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
    }

    resize()

    const ro = 'ResizeObserver' in window ? new ResizeObserver(() => resize()) : null
    ro?.observe(canvas)

    const io =
      'IntersectionObserver' in window
        ? new IntersectionObserver(
            (entries) => {
              inView = entries[0]?.isIntersecting ?? true
            },
            { threshold: 0 },
          )
        : null
    io?.observe(canvas)

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect()
      if (rect.width <= 0 || rect.height <= 0) return
      const nx = (e.clientX - rect.left) / rect.width
      const ny = (e.clientY - rect.top) / rect.height
      if (nx >= 0 && nx <= 1 && ny >= 0 && ny <= 1) {
        targetPtrX = (nx - 0.5) * 2
        targetPtrY = (ny - 0.5) * 2
      }
    }

    window.addEventListener('pointermove', onPointerMove, { passive: true })

    const RING_COUNT = 10
    const rings = Array.from({ length: RING_COUNT }, (_, i) => {
      const dir = i % 2 === 0 ? 1 : -1
      return {
        speed: dir * (0.095 + (i % 4) * 0.036),
        baseOffset: i * 0.34 * dir,
        arcSpan: Math.PI * (1.42 + (i % 3) * 0.11),
        bandWidthFactor: i % 3 === 0 ? 1.0 : 0.68,
      }
    })

    const bootTime = performance.now()

    const renderFrame = (now: number) => {
      const t = (now - bootTime) * 0.001
      smoothPtrX += (targetPtrX - smoothPtrX) * 0.06
      smoothPtrY += (targetPtrY - smoothPtrY) * 0.06

      const revealOrigin = activeStartRef.current
      const revealElapsed =
        activeRef.current && revealOrigin !== null
          ? (now - revealOrigin) * 0.001
          : reducedMotion
            ? 12
            : 0

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, width, height)

      // Base architectural black
      ctx.fillStyle = '#070709'
      ctx.fillRect(0, 0, width, height)

      const baseCx = width * 0.50
      const baseCy = height * 0.50
      const cx = baseCx + smoothPtrX * 9
      const cy = baseCy + smoothPtrY * 7

      // Guarantee the outermost ring + compass ticks + parallax fit 100% inside all edges
      const safeHorizontal = (Math.min(baseCx, width - baseCx) - 20) / 1.09
      const safeVertical = (Math.min(baseCy, height - baseCy) - 20) / 1.09
      const outerR = Math.max(90, Math.min(safeHorizontal, safeVertical))
      const innerR = outerR * 0.34

      // Subtle ambient studio radial glow behind the concentric centerpiece
      const bgGlow = ctx.createRadialGradient(cx, cy, innerR * 0.15, cx, cy, outerR * 1.25)
      bgGlow.addColorStop(0, 'rgba(255, 255, 255, 0.055)')
      bgGlow.addColorStop(0.5, 'rgba(200, 200, 210, 0.025)')
      bgGlow.addColorStop(1, 'rgba(7, 7, 9, 0)')
      ctx.fillStyle = bgGlow
      ctx.fillRect(0, 0, width, height)

      // Precision architectural degree ticks around outer perimeter
      const compassR = outerR * 1.07
      const compassAlpha = easeOutQuint((revealElapsed - 0.15) / 1.1)
      if (compassAlpha > 0.01) {
        ctx.save()
        ctx.translate(cx, cy)
        ctx.rotate(t * 0.022)
        for (let deg = 0; deg < 360; deg += 6) {
          const rad = (deg * Math.PI) / 180
          const isMajor = deg % 30 === 0
          const tickLen = isMajor ? 8 : 3.5
          const cos = Math.cos(rad)
          const sin = Math.sin(rad)
          ctx.beginPath()
          ctx.moveTo(cos * compassR, sin * compassR)
          ctx.lineTo(cos * (compassR + tickLen), sin * (compassR + tickLen))
          ctx.strokeStyle = isMajor
            ? `rgba(255, 255, 255, ${(0.22 * compassAlpha).toFixed(3)})`
            : `rgba(255, 255, 255, ${(0.07 * compassAlpha).toFixed(3)})`
          ctx.lineWidth = isMajor ? 1.1 : 0.75
          ctx.stroke()
        }
        ctx.restore()
      }

      // Travelling studio specular light direction
      const lightAngle = -0.75 + Math.sin(t * 0.4) * 0.55 + smoothPtrX * 0.35
      const lx = Math.cos(lightAngle)
      const ly = Math.sin(lightAngle)

      // 10 Sculpted Concentric Brushed-Titanium C-Arcs (always gliding smoothly at 60fps)
      const stepR = (outerR - innerR) / (RING_COUNT - 1)
      const baseBand = Math.max(2.4, stepR * 0.56)

      for (let i = 0; i < RING_COUNT; i++) {
        const ring = rings[i]
        const r = outerR - i * stepR
        const staggerDelay = i * 0.05
        const sweepProgress = reducedMotion
          ? 1
          : easeOutQuint((revealElapsed - staggerDelay) / 1.2)
        if (sweepProgress <= 0.005) continue

        const liveAngle =
          ring.baseOffset +
          (reducedMotion ? 0 : t * ring.speed + Math.sin(t * 0.55 + i * 0.5) * 0.12) +
          smoothPtrX * (0.04 * (i % 2 === 0 ? 1 : -1))

        const currentSpan = ring.arcSpan * sweepProgress
        const startA = liveAngle - currentSpan * 0.5
        const endA = liveAngle + currentSpan * 0.5

        ctx.beginPath()
        ctx.arc(cx, cy, r, 0, Math.PI * 2)
        ctx.strokeStyle = `rgba(255, 255, 255, ${(0.042 * sweepProgress).toFixed(3)})`
        ctx.lineWidth = 1
        ctx.stroke()

        const grad = ctx.createLinearGradient(
          cx - lx * r,
          cy - ly * r,
          cx + lx * r,
          cy + ly * r,
        )
        const peakAlpha = (0.78 - i * 0.03) * sweepProgress
        const midAlpha = (0.30 - i * 0.012) * sweepProgress
        const shadowAlpha = 0.08 * sweepProgress

        grad.addColorStop(0, `rgba(90, 90, 98, ${shadowAlpha.toFixed(3)})`)
        grad.addColorStop(0.45, `rgba(175, 175, 184, ${midAlpha.toFixed(3)})`)
        grad.addColorStop(0.78, `rgba(246, 246, 248, ${peakAlpha.toFixed(3)})`)
        grad.addColorStop(1, `rgba(130, 130, 138, ${(midAlpha * 0.75).toFixed(3)})`)

        const bandW = baseBand * ring.bandWidthFactor
        ctx.beginPath()
        ctx.arc(cx, cy, r, startA, endA)
        ctx.strokeStyle = grad
        ctx.lineWidth = bandW
        ctx.lineCap = 'butt'
        ctx.stroke()

        ctx.beginPath()
        ctx.arc(cx, cy, r + bandW * 0.48, startA, endA)
        ctx.strokeStyle = `rgba(255, 255, 255, ${(0.34 * sweepProgress).toFixed(3)})`
        ctx.lineWidth = 0.9
        ctx.stroke()
      }

      // Orbiting precision markers along key rings
      if (compassAlpha > 0.2) {
        const markerRings = [0, 3, 6, 9]
        for (const idx of markerRings) {
          const r = outerR - idx * stepR
          const mAngle = idx * 1.4 + (reducedMotion ? 0 : t * (idx % 2 === 0 ? 0.26 : -0.20))
          const mx = cx + Math.cos(mAngle) * r
          const my = cy + Math.sin(mAngle) * r

          ctx.beginPath()
          ctx.arc(mx, my, 2.3, 0, Math.PI * 2)
          ctx.fillStyle = `rgba(255, 255, 255, ${(0.84 * compassAlpha).toFixed(3)})`
          ctx.fill()
        }
      }

      // Smooth left editorial mask for effortless H1 & CTA readability
      const leftMask = ctx.createLinearGradient(0, 0, width * 0.52, 0)
      leftMask.addColorStop(0, 'rgba(6, 6, 8, 0.96)')
      leftMask.addColorStop(0.56, 'rgba(6, 6, 8, 0.78)')
      leftMask.addColorStop(1, 'rgba(6, 6, 8, 0)')
      ctx.fillStyle = leftMask
      ctx.fillRect(0, 0, width * 0.56, height)
    }

    const loop = (now: number) => {
      if (inView && !document.hidden) {
        renderFrame(now)
      }
      if (!reducedMotion) {
        raf = requestAnimationFrame(loop)
      }
    }

    renderFrame(performance.now())
    if (!reducedMotion) {
      raf = requestAnimationFrame(loop)
    }

    return () => {
      cancelAnimationFrame(raf)
      ro?.disconnect()
      io?.disconnect()
      window.removeEventListener('pointermove', onPointerMove)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      className="ed-hero__live-canvas"
      aria-hidden="true"
    />
  )
}
