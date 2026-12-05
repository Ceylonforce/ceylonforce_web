import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'

function detectFinePointer(): boolean {
  if (typeof window === 'undefined') return false
  const isTouch =
    'ontouchstart' in document.documentElement ||
    window.matchMedia('(pointer: coarse)').matches
  return !isTouch && window.matchMedia('(pointer: fine)').matches
}

export default function CustomCursor() {
  const [mounted] = useState<boolean>(detectFinePointer)
  const dotRef = useRef<HTMLDivElement>(null)
  const ringRef = useRef<HTMLDivElement>(null)
  const labelRef = useRef<HTMLSpanElement>(null)
  const arcRef = useRef<SVGCircleElement>(null)

  useEffect(() => {
    if (!mounted) return

    const dot = dotRef.current
    const ring = ringRef.current
    const label = labelRef.current
    if (!dot || !ring) return

    let mouseX = -120
    let mouseY = -120
    let ringX = -120
    let ringY = -120

    const onMove = (e: PointerEvent) => {
      mouseX = e.clientX
      mouseY = e.clientY
      dot.style.transform = `translate3d(${mouseX}px,${mouseY}px,0) translate(-50%,-50%)`
    }

    const onOver = (e: Event) => {
      const target = e.target as HTMLElement | null
      if (!target || !ring) return

      const isLink = !!target.closest('a, button')
      const isHold = !!target.closest('[data-cursor="hold"]') && !isLink
      const isEnter = !!target.closest('[data-cursor="enter"]')
      const isDrag = !!target.closest('[data-cursor="drag"]')
      const isView = !!target.closest('[data-cursor="view"]')
      const isExplore = !!target.closest('[data-cursor="explore"]')

      ring.classList.toggle('is-link', isLink && !isEnter)
      ring.classList.toggle('is-hold', isHold)
      ring.classList.toggle('is-enter', isEnter)
      ring.classList.toggle('is-drag', isDrag)
      ring.classList.toggle('is-view', isView)
      ring.classList.toggle('is-explore', isExplore)

      if (label) {
        const text = isEnter
          ? 'ENTER'
          : isHold
            ? 'HOLD'
            : isDrag
              ? 'DRAG'
              : isView
                ? 'VIEW'
                : isExplore
                  ? 'EXPLORE'
                  : ''
        label.textContent = text
        label.style.opacity = text ? '1' : '0'
      }
    }

    const onHoldProgress = (e: Event) => {
      const custom = e as CustomEvent<{ progress?: number }>
      const p = custom.detail?.progress ?? 0
      ring.classList.toggle('is-holding', p > 0.02)
      if (arcRef.current) {
        const circumference = 169.65
        arcRef.current.style.strokeDashoffset = `${circumference * (1 - p)}`
      }
    }

    // Unified single gsap.ticker loop (no competing requestAnimationFrame)
    const tick = () => {
      ringX += (mouseX - ringX) * 0.16
      ringY += (mouseY - ringY) * 0.16
      ring.style.transform = `translate3d(${ringX.toFixed(1)}px,${ringY.toFixed(1)}px,0) translate(-50%,-50%)`
    }

    gsap.ticker.add(tick)
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerover', onOver, { passive: true })
    window.addEventListener('cf:hold-progress', onHoldProgress)

    return () => {
      gsap.ticker.remove(tick)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerover', onOver)
      window.removeEventListener('cf:hold-progress', onHoldProgress)
    }
  }, [mounted])

  // Do not mount custom cursor DOM nodes on touch devices (blueprint Section 4)
  if (!mounted) return null

  return (
    <>
      <div ref={dotRef} className="cf-cursor__dot" aria-hidden="true" />
      <div ref={ringRef} className="cf-cursor__ring" aria-hidden="true">
        <svg className="cf-cursor__svg" viewBox="0 0 60 60" aria-hidden="true">
          <circle ref={arcRef} cx="30" cy="30" r="27" className="cf-cursor__arc" />
        </svg>
        <span ref={labelRef} className="cf-cursor__label" aria-hidden="true" />
      </div>
    </>
  )
}
