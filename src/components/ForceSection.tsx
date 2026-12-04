import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { process as processSteps } from '../data/content'
import { soundEngine } from '../audio/soundEngine'

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger)
}

export default function ForceSection() {
  const sectionRef = useRef<HTMLElement>(null)
  const reduced = useReducedMotion()

  useEffect(() => {
    const section = sectionRef.current
    if (!section || reduced) return

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.cf-force__heading',
        { yPercent: 60, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 1.1,
          ease: 'power3.out',
          scrollTrigger: { trigger: '.cf-force__heading', start: 'top 85%', once: true },
        },
      )

      gsap.fromTo(
        '.cf-force__body',
        { opacity: 0, y: 28 },
        {
          opacity: 1,
          y: 0,
          duration: 1,
          ease: 'power2.out',
          scrollTrigger: { trigger: '.cf-force__body', start: 'top 85%', once: true },
        },
      )

      gsap.fromTo(
        '.cf-force__statement-word',
        { opacity: 0.16, y: 18 },
        {
          opacity: 1,
          y: 0,
          duration: 0.65,
          ease: 'power2.out',
          stagger: 0.04,
          scrollTrigger: { trigger: '.cf-force__statement', start: 'top 82%', once: true },
        },
      )

      gsap.fromTo(
        '.cf-process__item',
        { opacity: 0, y: 36 },
        {
          opacity: 1,
          y: 0,
          duration: 0.8,
          ease: 'power3.out',
          stagger: 0.09,
          scrollTrigger: { trigger: '.cf-process', start: 'top 82%', once: true },
        },
      )
    }, section)

    return () => ctx.revert()
  }, [reduced])

  const statementWords =
    "WE DON'T JUST MAKE WEBSITES. WE BUILD DIGITAL SYSTEMS THAT HELP BUSINESSES GROW.".split(' ')

  return (
    <section ref={sectionRef} id="about" className="cf-force cf-section-cosmic">
      <div className="cf-force__inner">
        <div className="cf-section-tag-row">
          <span className="cf-neon-pill">01 // THE FORCE</span>
          <span className="cf-section-coord">CEYLONFORCE HOLDINGS · DIGITAL STUDIO</span>
        </div>

        {/* Main heading */}
        <div className="cf-force__heading-wrap">
          <h2 className="cf-force__heading">
            7 Industries.
            <br />
            <em className="cf-serif cf-gradient-text">One Force.</em>
          </h2>
        </div>

        {/* Body copy */}
        <p className="cf-force__body">
          We are performing across Technology, Media, Trading, Real Estate, Automobile, Digital
          Assets and Retail.
        </p>

        {/* Large kinetic statement */}
        <p
          className="cf-force__statement"
          aria-label="We don't just make websites. We build digital systems that help businesses grow."
        >
          {statementWords.map((word, i) => (
            <span key={i} className="cf-force__statement-word">
              {word}{' '}
            </span>
          ))}
        </p>

        {/* 4-Step Futuristic Process Matrix */}
        <div className="cf-process" aria-label="Our process">
          {processSteps.map((step) => (
            <div
              key={step.index}
              className="cf-process__item"
              onMouseEnter={() => soundEngine.playHoverTick()}
            >
              <span className="cf-process__index">{step.index}</span>
              <div className="cf-process__content">
                <h3 className="cf-process__title">{step.title}</h3>
                <p className="cf-process__body">{step.body}</p>
              </div>
              <span className="cf-process__arrow" aria-hidden="true">
                ↗
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
