import { useEffect, useRef } from 'react'
import gsap from 'gsap'

type LoaderProps = {
  onComplete: () => void
  reducedMotion: boolean
}

export default function Loader({ onComplete, reducedMotion }: LoaderProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const logoRef = useRef<HTMLImageElement>(null)

  /* ── reveal animation ── */
  useEffect(() => {
    const root = rootRef.current
    const logo = logoRef.current
    if (!root || !logo) return

    logo.style.clipPath = 'inset(0 100% 0 0)'

    if (reducedMotion) {
      logo.style.clipPath = 'inset(0 0% 0 0)'
      setTimeout(onComplete, 300)
      return
    }

    const obj = { val: 0 }

    const tl = gsap.timeline({
      onComplete: () => {
        gsap.to(root, {
          yPercent: -105,
          duration: 0.9,
          ease: 'power3.inOut',
          onComplete,
        })
      },
    })

    tl.to(obj, {
      val: 100,
      duration: 2.2,
      ease: 'none',
      onUpdate() {
        const pct = obj.val
        logo.style.clipPath = `inset(0 ${(100 - pct).toFixed(3)}% 0 0)`
      },
    })

    tl.to({}, { duration: 0.4 })

    return () => { tl.kill() }
  }, [onComplete, reducedMotion])

  return (
    <div ref={rootRef} className="cf-loader" aria-live="polite" aria-label="Loading CeylonForce">

      {/* radial glow behind logo */}
      <div className="cf-loader__glow" aria-hidden="true" />

      <div className="cf-loader__inner">
        <div className="cf-loader__logo-wrap">
          <img
            src="/ceylonforce-logo.png"
            alt=""
            className="cf-loader__logo cf-loader__logo--ghost"
            aria-hidden="true"
          />
          <img
            ref={logoRef}
            src="/ceylonforce-logo.png"
            alt="CeylonForce"
            className="cf-loader__logo cf-loader__logo--reveal"
          />
        </div>
      </div>

    </div>
  )
}
