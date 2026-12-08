import { useEffect, useRef, type MouseEvent } from 'react'
import gsap from 'gsap'
import { ArrowUpRight } from 'lucide-react'

const clientLogos = [
  { src: '/logos/pepperbee.png', alt: 'Pepperbee', className: 'cf-ticker-logo--square' },
  {
    src: '/logos/devasurendra.png',
    alt: 'Devasurendra Jewellers (Private) Limited',
    className: 'cf-ticker-logo--wide',
  },
  { src: '/logos/siora.png', alt: 'Siora Tea & Spices', className: 'cf-ticker-logo--square' },
]

const heroStats = [
  { value: '08', desc: 'Core digital engineering & growth capabilities' },
  { value: '07', desc: 'Target industries & specialized sectors' },
  { value: '04', desc: 'Stage delivery: Discover to Scale' },
]

export default function HeroSection({ onOpenPackages }: { onOpenPackages: () => void }) {
  const heroRef = useRef<HTMLElement>(null)
  const glowRef = useRef<HTMLDivElement>(null)
  const scaleRef = useRef<HTMLSpanElement>(null)
  const dispRef = useRef<SVGFEDisplacementMapElement>(null)
  const turbRef = useRef<SVGFETurbulenceElement>(null)
  const moveXRef = useRef<((v: number) => void) | null>(null)
  const moveYRef = useRef<((v: number) => void) | null>(null)

  useEffect(() => {
    const glow = glowRef.current
    if (!glow || typeof window === 'undefined') return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    moveXRef.current = gsap.quickTo(glow, 'x', { duration: 0.45, ease: 'power3.out' })
    moveYRef.current = gsap.quickTo(glow, 'y', { duration: 0.45, ease: 'power3.out' })

    return () => {
      moveXRef.current = null
      moveYRef.current = null
      gsap.killTweensOf(glow)
    }
  }, [])

  const handleHeroMouseMove = (e: MouseEvent<HTMLElement>) => {
    const hero = heroRef.current
    if (!hero || !moveXRef.current || !moveYRef.current) return
    const rect = hero.getBoundingClientRect()
    moveXRef.current(e.clientX - rect.left)
    moveYRef.current(e.clientY - rect.top)
  }

  const handleHeroMouseEnter = (e: MouseEvent<HTMLElement>) => {
    const hero = heroRef.current
    const glow = glowRef.current
    if (!hero || !glow) return
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return
    }
    const rect = hero.getBoundingClientRect()
    gsap.set(glow, { x: e.clientX - rect.left, y: e.clientY - rect.top })
    gsap.to(glow, { opacity: 1, scale: 1, duration: 0.45, ease: 'power2.out' })
  }

  const handleHeroMouseLeave = () => {
    const glow = glowRef.current
    if (!glow) return
    gsap.to(glow, { opacity: 0, scale: 0.85, duration: 0.45, ease: 'power2.out' })
  }

  const handleScaleEnter = () => {
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return
    }
    if (scaleRef.current) {
      scaleRef.current.dataset.warp = 'on'
    }
    if (dispRef.current) {
      gsap.killTweensOf(dispRef.current)
      gsap.to(dispRef.current, {
        keyframes: [
          { attr: { scale: 6.5 }, duration: 0.28, ease: 'power2.out' },
          { attr: { scale: 3.6 }, duration: 0.42, ease: 'sine.inOut' },
        ],
      })
    }
    if (turbRef.current) {
      gsap.killTweensOf(turbRef.current)
      gsap.to(turbRef.current, {
        attr: { baseFrequency: '0.022 0.088' },
        duration: 1.6,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      })
    }
  }

  const handleScaleLeave = () => {
    if (turbRef.current) {
      gsap.killTweensOf(turbRef.current)
      gsap.to(turbRef.current, {
        attr: { baseFrequency: '0.018 0.065' },
        duration: 0.4,
        ease: 'power2.out',
      })
    }
    if (dispRef.current) {
      gsap.killTweensOf(dispRef.current)
      gsap.to(dispRef.current, {
        attr: { scale: 0 },
        duration: 0.4,
        ease: 'power2.out',
        onComplete: () => {
          if (scaleRef.current) {
            scaleRef.current.dataset.warp = 'off'
          }
        },
      })
    } else if (scaleRef.current) {
      scaleRef.current.dataset.warp = 'off'
    }
  }

  return (
    <section
      ref={heroRef}
      id="top"
      className="cf-hero relative isolate"
      onMouseMove={handleHeroMouseMove}
      onMouseEnter={handleHeroMouseEnter}
      onMouseLeave={handleHeroMouseLeave}
    >
      <svg aria-hidden="true" style={{ position: 'absolute', width: 0, height: 0, pointerEvents: 'none' }}>
        <defs>
          <filter id="cf-mercury-warp" x="-20%" y="-25%" width="140%" height="150%">
            <feTurbulence
              ref={turbRef}
              type="fractalNoise"
              baseFrequency="0.018 0.065"
              numOctaves={2}
              seed={4}
              result="noise"
            />
            <feDisplacementMap
              ref={dispRef}
              in="SourceGraphic"
              in2="noise"
              scale={0}
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>
      <div className="cf-liquid-metal-scroll" aria-hidden="true">
        <div
          data-aifx="liquid-metal"
          data-aifx-colors="#000101,#434343,#606060"
          data-aifx-bg="#000000"
          data-aifx-speed="0.13"
          data-aifx-scale="2.02"
          data-aifx-viscosity="0.09"
          data-aifx-specular="0.49"
          data-aifx-flow-angle="44"
          data-aifx-grain="1"
          data-aifx-mouse="0.28"
          className="absolute inset-0 -z-10 pointer-events-none cf-liquid-metal"
          aria-hidden="true"
        />
      </div>
      <div ref={glowRef} className="cf-hero__cursor-glow" aria-hidden="true" />
      <div className="cf-hero__scrim" aria-hidden="true" />
      <div className="cf-hero__fade-out" aria-hidden="true" />

      <div className="cf-container cf-hero__main">
        <h1 className="cf-hero__title">
          Engineering digital
          <br />
          systems that{' '}
          <span
            className="cf-bracket-word"
            onMouseEnter={handleScaleEnter}
            onMouseLeave={handleScaleLeave}
          >
            <span className="cf-bracket cf-bracket--tl" aria-hidden="true" />
            <span className="cf-bracket cf-bracket--tr" aria-hidden="true" />
            <span className="cf-bracket cf-bracket--bl" aria-hidden="true" />
            <span className="cf-bracket cf-bracket--br" aria-hidden="true" />
            <span ref={scaleRef} className="cf-scale-text" data-warp="off">
              scale.
            </span>
          </span>
        </h1>

        <p className="cf-hero__sub">
          We don&rsquo;t just design websites. We engineer digital systems that help businesses sell
          more.
        </p>

        <div className="cf-hero__cta-row">
          <a href="#contact" className="cf-pill cf-pill--accent cf-pill--match">
            Start a Project <ArrowUpRight size={14} aria-hidden="true" />
          </a>
          <button
            type="button"
            className="cf-pill cf-pill--dark cf-pill--match"
            onClick={onOpenPackages}
          >
            Explore Packages <ArrowUpRight size={14} aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="cf-hero__bottom">
        <div className="cf-logo-ticker" aria-label="Trusted client brands">
          <div className="cf-logo-ticker__track">
            {[0, 1, 2, 3].map((groupIdx) => (
              <div
                key={groupIdx}
                className="cf-logo-ticker__group"
                aria-hidden={groupIdx > 0}
              >
                {clientLogos.map((logo) => (
                  <div key={`${groupIdx}-${logo.alt}`} className="cf-logo-ticker__item">
                    <img
                      src={logo.src}
                      alt={groupIdx === 0 ? logo.alt : ''}
                      className={`cf-ticker-logo ${logo.className}`}
                    />
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>

        <div className="cf-hero__stats-wrap">
          <div className="cf-hero__stats" aria-label="Studio highlights">
            {heroStats.map((stat) => (
              <div key={stat.value} className="cf-hero__stat">
                <div className="cf-hero__stat-num" data-count-target={stat.value}>
                  {stat.value}
                </div>
                <p className="cf-hero__stat-desc">{stat.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
