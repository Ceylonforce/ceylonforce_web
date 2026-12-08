import { useCallback, useEffect, useRef } from 'react'

interface VerticalSpringState {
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
}

/**
 * 60/120fps spring-damper fluid lens controller for vertical master-detail topic lists.
 * Glides a single transparent liquid-glass pill smoothly across items (including across group
 * dividers), stretching softly along the vertical motion axis and rebounding like water on arrival.
 */
export function useFluidVerticalLens(activeKey: string) {
  const containerRef = useRef<HTMLDivElement>(null)
  const lensRef = useRef<HTMLSpanElement>(null)
  const dropRef = useRef<HTMLSpanElement>(null)
  const itemRefs = useRef<Map<string, HTMLButtonElement>>(new Map())
  const rafRef = useRef<number>(0)
  const lastTimeRef = useRef<number>(0)

  const springRef = useRef<VerticalSpringState>({
    initialized: false,
    cx: 0,
    cy: 0,
    w: 280,
    h: 54,
    vx: 0,
    vy: 0,
    vw: 0,
    vh: 0,
    tx: 0,
    ty: 0,
    tw: 280,
    th: 54,
    stretch: 0,
    vStretch: 0,
  })

  const registerItem = useCallback((key: string, el: HTMLButtonElement | null) => {
    if (el) {
      itemRefs.current.set(key, el)
    } else {
      itemRefs.current.delete(key)
    }
  }, [])

  const applyStyles = useCallback((s: VerticalSpringState) => {
    const lensEl = lensRef.current
    const dropEl = dropRef.current

    if (lensEl) {
      const left = s.cx - s.w / 2
      const top = s.cy - s.h / 2
      lensEl.style.opacity = '1'
      lensEl.style.width = `${s.w.toFixed(2)}px`
      lensEl.style.height = `${s.h.toFixed(2)}px`
      lensEl.style.transform = `translate3d(${left.toFixed(2)}px, ${top.toFixed(2)}px, 0)`
    }

    if (dropEl) {
      // Volume-preserving liquid elongation along the travel axis
      const scaleY = Math.max(0.92, Math.min(1.26, 1 + s.stretch * 0.24))
      const scaleX = 1 / Math.sqrt(scaleY)
      dropEl.style.transform = `scale3d(${scaleX.toFixed(4)}, ${scaleY.toFixed(4)}, 1)`
    }
  }, [])

  const startLoop = useCallback(() => {
    if (typeof window === 'undefined' || rafRef.current) return
    lastTimeRef.current = performance.now()

    const step = (now: number) => {
      const dt = Math.min(0.032, Math.max(0.001, (now - lastTimeRef.current) / 1000))
      lastTimeRef.current = now
      const s = springRef.current

      // Silky fluid glide spring
      const posK = 170
      const posD = 17.5
      s.vx += ((s.tx - s.cx) * posK - s.vx * posD) * dt
      s.vy += ((s.ty - s.cy) * posK - s.vy * posD) * dt
      s.cx += s.vx * dt
      s.cy += s.vy * dt

      const sizeK = 190
      const sizeD = 19
      s.vw += ((s.tw - s.w) * sizeK - s.vw * sizeD) * dt
      s.vh += ((s.th - s.h) * sizeK - s.vh * sizeD) * dt
      s.w += s.vw * dt
      s.h += s.vh * dt

      // Velocity-coupled liquid surface tension (stretches vertically while gliding, rebounds on arrival)
      const speed = Math.hypot(s.vx, s.vy)
      const targetStretch = Math.min(1, speed / 840)
      const stretchK = 210
      const stretchD = 13.5
      s.vStretch += ((targetStretch - s.stretch) * stretchK - s.vStretch * stretchD) * dt
      s.stretch += s.vStretch * dt

      applyStyles(s)

      const settled =
        Math.abs(s.tx - s.cx) < 0.08 &&
        Math.abs(s.ty - s.cy) < 0.08 &&
        Math.abs(s.vx) < 0.15 &&
        Math.abs(s.vy) < 0.15 &&
        Math.abs(s.tw - s.w) < 0.08 &&
        Math.abs(s.th - s.h) < 0.08 &&
        Math.abs(s.stretch) < 0.001 &&
        Math.abs(s.vStretch) < 0.005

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
        applyStyles(s)
        rafRef.current = 0
        return
      }

      rafRef.current = window.requestAnimationFrame(step)
    }

    rafRef.current = window.requestAnimationFrame(step)
  }, [applyStyles])

  useEffect(() => {
    const measure = () => {
      const container = containerRef.current
      const item = itemRefs.current.get(activeKey)
      if (!container || !item) return

      const cRect = container.getBoundingClientRect()
      const iRect = item.getBoundingClientRect()
      const tx = iRect.left - cRect.left + iRect.width / 2
      const ty = iRect.top - cRect.top + iRect.height / 2
      const tw = iRect.width
      const th = iRect.height

      const s = springRef.current
      const reduced =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches

      container.classList.add('has-fluid-lens')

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
        applyStyles(s)
        return
      }

      s.tx = tx
      s.ty = ty
      s.tw = tw
      s.th = th
      startLoop()
    }

    measure()

    const container = containerRef.current
    if (!container || typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(measure)
    ro.observe(container)
    return () => ro.disconnect()
  }, [activeKey, applyStyles, startLoop])

  useEffect(() => {
    return () => {
      if (rafRef.current) {
        window.cancelAnimationFrame(rafRef.current)
        rafRef.current = 0
      }
    }
  }, [])

  return { containerRef, lensRef, dropRef, registerItem }
}
