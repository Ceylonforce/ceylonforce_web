import { useState, type FormEvent } from 'react'
import { Globe, Mail, MessageSquare } from 'lucide-react'
import { contact } from '../data/content'
import { industries } from '../data/industries'

const packageOptions = (industries.find((i) => i.index === '01')?.pricingCards ?? []).map(
  (c) => `${c.title} (LKR ${c.price})`,
)

export default function InquirySection({
  selectedPackage,
  onChangePackage,
}: {
  selectedPackage: string
  onChangePackage: (val: string) => void
}) {
  const [name, setName] = useState('')
  const [replyTo, setReplyTo] = useState('')
  const [notes, setNotes] = useState('')
  const [wantLkrQuote, setWantLkrQuote] = useState(true)
  const [wantCall, setWantCall] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const resolvedService =
    packageOptions.find((opt) => opt === selectedPackage || opt.startsWith(selectedPackage)) ||
    selectedPackage

  const buildInquiryText = () => {
    const lines = [
      `Hi CeylonForce,`,
      `Name: ${name || 'Not specified'}`,
      `Contact: ${replyTo || 'Not specified'}`,
      `Package / Service: ${resolvedService || 'Custom Scope'}`,
      wantLkrQuote ? '• Requesting LKR package breakdown' : '',
      wantCall ? '• Interested in scheduling a discovery call' : '',
      notes ? `Project Details: ${notes}` : '',
    ].filter(Boolean)
    return lines.join('\n')
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    setSubmitted(true)
  }

  const whatsappHref = `${contact.whatsapp}?text=${encodeURIComponent(buildInquiryText())}`
  const mailHref = `mailto:${contact.email}?subject=${encodeURIComponent(
    `Project Inquiry — ${resolvedService || 'CeylonForce'}`,
  )}&body=${encodeURIComponent(buildInquiryText())}`

  return (
    <section id="contact" className="cf-inquiry">
      <div className="cf-container">
        <div className="cf-inquiry__head">
          <h2 className="cf-inquiry__title">Ready to scale your business?</h2>
          <div className="cf-inquiry__pills">
            <a href={contact.whatsapp} target="_blank" rel="noreferrer" className="cf-info-pill">
              <MessageSquare size={13} aria-hidden="true" />
              <span>WhatsApp: {contact.whatsappDisplay}</span>
            </a>
            <a href={`mailto:${contact.email}`} className="cf-info-pill">
              <Mail size={13} aria-hidden="true" />
              <span>{contact.email}</span>
            </a>
            <span className="cf-info-pill">
              <Globe size={13} aria-hidden="true" />
              <span>Sri Lanka · Worldwide</span>
            </span>
          </div>
        </div>

        <div className="cf-form-card">
          <div className="cf-form-card__top">
            <span className="cf-form-card__title">Project Info</span>
            <span className="cf-eyebrow">DIRECT RESPONSE</span>
          </div>

          {!submitted ? (
            <form onSubmit={handleSubmit}>
              <div className="cf-form-grid">
                <input
                  type="text"
                  className="cf-input"
                  placeholder="Your Name"
                  aria-label="Your Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
                <input
                  type="text"
                  className="cf-input"
                  placeholder="Email or WhatsApp"
                  aria-label="Email or WhatsApp"
                  value={replyTo}
                  onChange={(e) => setReplyTo(e.target.value)}
                  required
                />
              </div>

              <select
                className="cf-select"
                aria-label="Select Package or Service"
                value={resolvedService}
                onChange={(e) => onChangePackage(e.target.value)}
              >
                <option value="">Select Package or Custom Service...</option>
                {packageOptions.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
                <option value="Custom Software / AI Automation / 3D Web">
                  Custom Software / AI Automation / 3D Web
                </option>
              </select>

              <textarea
                className="cf-textarea"
                placeholder="Tell us about your project goals, target timeline, and requirements..."
                aria-label="Project details"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />

              <div className="cf-check-list">
                <label className="cf-check">
                  <input
                    type="checkbox"
                    checked={wantLkrQuote}
                    onChange={(e) => setWantLkrQuote(e.target.checked)}
                  />
                  <span>Include LKR package pricing breakdown</span>
                </label>
                <label className="cf-check">
                  <input
                    type="checkbox"
                    checked={wantCall}
                    onChange={(e) => setWantCall(e.target.checked)}
                  />
                  <span>I&rsquo;d like to schedule a discovery call</span>
                </label>
              </div>

              <button type="submit" className="cf-submit-btn">
                Send Project Brief
              </button>
            </form>
          ) : (
            <div className="cf-form-success">
              <h3>Brief Ready to Send</h3>
              <p>
                Choose your preferred direct channel below to send your brief straight to our
                founding team.
              </p>
              <div className="cf-hero__cta-row" style={{ justifyContent: 'center' }}>
                <a href={whatsappHref} target="_blank" rel="noreferrer" className="cf-pill cf-pill--accent">
                  Send via WhatsApp
                </a>
                <a href={mailHref} className="cf-pill cf-pill--dark">
                  Send via Email
                </a>
                <button
                  type="button"
                  className="cf-pill cf-pill--dark"
                  onClick={() => setSubmitted(false)}
                >
                  Edit Brief
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
