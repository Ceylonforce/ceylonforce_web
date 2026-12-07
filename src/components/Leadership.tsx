import { useRef } from 'react'
import { soundEngine } from '../audio/soundEngine'
import { useHatomReveal } from '../hooks/useHatomReveal'

const team = [
  {
    index: '01',
    name: 'Thenuja Vilothmin Ganganath',
    role: 'Chief Executive Officer',
    image: '/thenuja.png',
    description:
      'Directs company vision, client partnerships, and product strategy—aligning every engagement with clear commercial targets and long-term growth.',
  },
  {
    index: '02',
    name: 'Kaveesha Thejan Disanayaka',
    role: 'Chief Operating Officer',
    image: '/kaveesha.png',
    description:
      'Leads operations, engineering workflows, and delivery standards—ensuring every project ships on time, on budget, and built to perform.',
  },
]

export default function Leadership() {
  const sectionRef = useRef<HTMLElement>(null)
  useHatomReveal(sectionRef)

  return (
    <section ref={sectionRef} id="leadership" className="cf-lead cf-story-chapter">
      <div className="cf-lead__inner">
        <div className="cf-chapter-meta" data-hatom-fade="">
          <span className="cf-exp__badge">LEADERSHIP // FOUNDING TEAM</span>
          <span className="cf-chapter-coord">LEADERSHIP // GALLE FORT &amp; SRI PADA HORIZON</span>
        </div>

        <header className="cf-lead__header">
          <h2 className="cf-lead__heading" data-hatom-heading="">
            LEADER<em className="cf-serif">ship.</em>
          </h2>
        </header>

        <ul className="cf-lead__grid" data-hatom-group="" role="list" aria-label="Leadership team">
          {team.map((m) => (
            <li
              key={m.name}
              className="cf-lead__card cf-hatom-glass"
              data-hatom-item=""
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
