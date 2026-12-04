import { useEffect, useRef } from 'react'

export default function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null)
  const ringRef = useRef<HTMLDivElement>(null)
  const labelRef = useRef<HTMLSpanElement>(null)
  const arcRef = useRef<SVGCircleElement>(null)

  useEffect(() => {
    if (!window.matchMedia('(pointer: fine)').matches) return

    const dot = dotRef.current
    const ring = ringRef.current
    const label = labelRef.current
    if (!dot || !ring) return

    let mouseX = -120
    let mouseY = -120
    let ringX = -120
    let ringY = -120
    let raf = 0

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

    const tick = () => {
      ringX += (mouseX - ringX) * 0.14
      ringY += (mouseY - ringY) * 0.14
      ring.style.transform = `translate3d(${ringX}px,${ringY}px,0) translate(-50%,-50%)`
      raf = requestAnimationFrame(tick)
    }

    raf = requestAnimationFrame(tick)
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerover', onOver, { passive: true })
    window.addEventListener('cf:hold-progress', onHoldProgress)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerover', onOver)
      window.removeEventListener('cf:hold-progress', onHoldProgress)
    }
  }, [])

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
