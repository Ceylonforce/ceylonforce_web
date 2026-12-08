import { ArrowRight } from 'lucide-react'

const executives = [
  {
    name: 'Thenuja Vilothmin Ganganath',
    role: 'Chief Executive Officer',
    image: '/thenuja.png',
    bio: 'Directs company vision, client partnerships, and product strategy—aligning every engagement with clear commercial targets and long-term growth.',
  },
  {
    name: 'Kaveesha Thejan Disanayaka',
    role: 'Chief Operating Officer',
    image: '/kaveesha.png',
    bio: 'Leads operations, engineering workflows, and delivery standards—ensuring every project ships on time, on budget, and built to perform.',
  },
]

export default function LeadershipSection() {
  return (
    <section id="leadership" className="cf-section">
      <div className="cf-container cf-lead-split">
        <div>
          <h2 className="cf-section-title">
            Led by our
            <br />
            founding executives
          </h2>
          <p className="cf-lead-left__desc">
            Every CeylonForce engagement is led directly by our founding executives&mdash;combining
            commercial product strategy with disciplined engineering delivery from Sri Lanka to the world.
          </p>
          <a href="#contact" className="cf-pill cf-pill--white">
            Contact Our Team <ArrowRight size={14} aria-hidden="true" />
          </a>
        </div>

        <div className="cf-lead-panel">
          <div className="cf-lead-panel__head">
            <span className="cf-lead-panel__dot" aria-hidden="true" />
            <span>FOUNDING TEAM</span>
          </div>

          {executives.map((exec) => (
            <div key={exec.name} className="cf-lead-item">
              <div className="cf-lead-avatar">
                <img src={exec.image} alt={exec.name} loading="lazy" />
              </div>
              <div>
                <h3 className="cf-lead-item__name">{exec.name}</h3>
                <div className="cf-lead-item__role">{exec.role}</div>
                <p className="cf-lead-item__bio">{exec.bio}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
