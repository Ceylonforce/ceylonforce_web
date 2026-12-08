import { useRef } from 'react'
import { useEditorialReveal } from '../hooks/useEditorialReveal'

const team = [
  {
    index: '01',
    name: 'Thenuja Vilothmin Ganganath',
    role: 'Chief Executive Officer',
    image: '/images/leadership/thenuja.webp',
    width: 600,
    height: 800,
    description:
      'Directs company vision, client partnerships, and product strategy—aligning every engagement with clear commercial targets and long-term growth.',
  },
  {
    index: '02',
    name: 'Kaveesha Thejan Disanayaka',
    role: 'Chief Operating Officer',
    image: '/images/leadership/kaveesha.webp',
    width: 600,
    height: 800,
    description:
      'Leads operations, engineering workflows, and delivery standards—ensuring every project ships on time, on budget, and built to perform.',
  },
]

export default function Leadership() {
  const sectionRef = useRef<HTMLElement>(null)
  useEditorialReveal(sectionRef)

  return (
    <section ref={sectionRef} id="leadership" className="ed-section ed-leadership">
      <div className="ed-grid ed-section__head">
        <div className="ed-col-label" data-reveal="">
          <span className="ed-section-label">(Leadership)</span>
        </div>
        <div className="ed-col-main" data-reveal="">
          <h2 className="ed-heading">
            Executive <em className="ed-serif">Direction.</em>
          </h2>
          <p className="ed-sub">
            Every engagement is led directly by our founding executives — from technical discovery
            and architecture through deployment and post-launch scale.
          </p>
        </div>
      </div>

      <ul className="ed-lead-grid" role="list" aria-label="Leadership team" data-reveal="">
        {team.map((member) => (
          <li key={member.name} className="ed-lead-card">
            <div className="ed-lead-card__photo">
              <img
                src={member.image}
                alt={member.name}
                width={member.width}
                height={member.height}
                loading="lazy"
              />
              <span className="ed-lead-card__idx" aria-hidden="true">
                ({member.index})
              </span>
            </div>
            <div className="ed-lead-card__body">
              <p className="ed-lead-card__role">{member.role}</p>
              <h3 className="ed-lead-card__name">{member.name}</h3>
              <p className="ed-lead-card__desc">{member.description}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
