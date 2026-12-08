import { Cpu, Layers, ShieldCheck, Zap } from 'lucide-react'

const pillars = [
  {
    icon: ShieldCheck,
    title: 'Direct Executive Leadership',
    desc: 'Every engagement is led directly by our CEO & COO from discovery through launch and optimization.',
  },
  {
    icon: Layers,
    title: 'Transparent LKR & Custom Scoping',
    desc: 'Structured packages from LKR 5,000 to enterprise builds, or custom-scoped global architecture.',
  },
  {
    icon: Zap,
    title: 'Performance & Offline Reliability',
    desc: 'Sub-second responsive engineering, technical SEO, and offline-ready POS software built to ship.',
  },
  {
    icon: Cpu,
    title: 'Seven Core Sectors',
    desc: 'Tailored digital systems for Technology, Retail, Trading, Automobile, Real Estate, Media & Digital Assets.',
  },
]

export default function WhyCeylonForce() {
  return (
    <section className="cf-section cf-why-section" style={{ paddingTop: 28 }}>
      <div className="cf-container">
        <div className="cf-why-head">
          <h2 className="cf-why-head__title">
            Why <span className="cf-why-head__brand">CeylonForce.</span>
          </h2>
          <p className="cf-why-head__sub">
            We bridge the gap between transparent LKR service packages and custom-engineered
            software&mdash;with direct executive involvement on every build.
          </p>
        </div>

        <div className="cf-why-grid">
          {pillars.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="cf-why-card">
              <div className="cf-why-card__icon">
                <Icon size={18} aria-hidden="true" />
              </div>
              <div>
                <h3 className="cf-why-card__title">{title}</h3>
                <p className="cf-why-card__desc">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
