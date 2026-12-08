import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'

/**
 * Propagande-inspired fullscreen tabular-numeric preloader (0 -> 100)
 * that wipes cleanly upward via clip-path once loaded.
 */
export default function PreloaderCurtain({
  reducedMotion,
  onDone,
}: {
  reducedMotion: boolean
  onDone: () => void
}) {
  const [visible, setVisible] = useState(true)
  const [count, setCount] = useState(0)
  const curtainRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (reducedMotion) {
      const id = requestAnimationFrame(onDone)
      return () => cancelAnimationFrame(id)
    }

    const curtain = curtainRef.current
    if (!curtain) return

    const state = { progress: 0 }
    const tl = gsap.timeline({
      onComplete: () => {
        setVisible(false)
        onDone()
      },
    })

    tl.to(state, {
      progress: 100,
      duration: 0.72,
      ease: 'power2.inOut',
      onUpdate: () => {
        setCount(Math.round(state.progress))
      },
    }).to(curtain, {
      clipPath: 'inset(0 0 100% 0)',
      duration: 0.65,
      ease: 'power4.inOut',
    })

    return () => {
      tl.kill()
    }
  }, [reducedMotion, onDone])

  if (reducedMotion || !visible) return null

  return (
    <div ref={curtainRef} className="cf-preloader" aria-hidden="true">
      <div className="cf-preloader__inner">
        <span className="cf-preloader__brand">CEYLONFORCE</span>
        <span className="cf-preloader__count">{String(count).padStart(3, '0')}</span>
      </div>
    </div>
  )
}
