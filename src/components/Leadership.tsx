import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { soundEngine } from '../audio/soundEngine'

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger)
}

const team = [
  {
    index: '01',
    name: 'Thenuja Vilothmin Ganganath',
    role: 'Chief Executive Officer',
    image: '/thenuja.png',
    description:
      'Sets the company vision and strategic direction, leading client partnerships and ensuring every digital system delivers measurable business growth.',
  },
  {
    index: '02',
    name: 'Kaveesha Thejan Disanayaka',
    role: 'Chief Operating Officer',
    image: '/kaveesha.png',
    description:
      'Oversees day-to-day operations, delivery workflows and cross-functional teams to keep every engagement seamless, on schedule and built to standard.',
  },
]

export default function Leadership() {
  const sectionRef = useRef<HTMLElement>(null)
  const reduced = useReducedMotion()

  useEffect(() => {
    const section = sectionRef.current
    if (!section || reduced) return

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.cf-lead__heading',
        { yPercent: 50, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 1,
          ease: 'power3.out',
          scrollTrigger: { trigger: '.cf-lead__heading', start: 'top 85%', once: true },
        },
      )

      gsap.fromTo(
        '.cf-lead__card',
        { opacity: 0, y: 36 },
        {
          opacity: 1,
          y: 0,
          duration: 0.85,
          ease: 'power3.out',
          stagger: 0.14,
          scrollTrigger: { trigger: '.cf-lead__grid', start: 'top 82%', once: true },
        },
      )
    }, section)

    return () => ctx.revert()
  }, [reduced])

  return (
    <section ref={sectionRef} id="leadership" className="cf-lead cf-section-cosmic">
      <div className="cf-lead__inner">
        <div className="cf-section-tag-row">
          <span className="cf-neon-pill">04 // EXECUTIVE COMMAND</span>
          <span className="cf-section-coord">CEYLONFORCE PVT LTD</span>
        </div>

        <header className="cf-lead__header">
          <h2 className="cf-lead__heading">
            LEADER<em className="cf-serif cf-gradient-text">ship.</em>
          </h2>
        </header>

        <ul className="cf-lead__grid" role="list" aria-label="Leadership team">
          {team.map((m) => (
            <li
              key={m.name}
              className="cf-lead__card"
              onMouseEnter={() => soundEngine.playHoverTick()}
            >
              <div className="cf-lead__photo" data-cursor="view">
                <img src={m.image} alt={m.name} loading="lazy" />
                <span className="cf-lead__hud-idx" aria-hidden="true">
                  {m.index}
                </span>
              </div>
              <h3 className="cf-lead__name">{m.name}</h3>
              <p className="cf-lead__role">{m.role}</p>
              <p className="cf-lead__desc">{m.description}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
