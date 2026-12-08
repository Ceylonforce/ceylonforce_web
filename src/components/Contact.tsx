import { useRef, useState } from 'react'
import { brand, contact } from '../data/content'
import {
  buildMailtoInquiryUrl,
  buildWhatsAppInquiryUrl,
  formatInquiryMessage,
  formatPackageLabel,
  type SelectedPackageRef,
} from '../utils/inquiryBrief'
import { useEditorialReveal } from '../hooks/useEditorialReveal'

export interface ContactProps {
  selectedScopes?: string[]
  selectedPackage?: SelectedPackageRef | null
  onToggleScope?: (scope: string) => void
  onClearPackage?: () => void
}

export default function Contact({
  selectedScopes = [],
  selectedPackage = null,
  onClearPackage,
}: ContactProps) {
  const sectionRef = useRef<HTMLElement>(null)
  const formRef = useRef<HTMLFormElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  useEditorialReveal(sectionRef)

  const handlePanelPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = panelRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    el.style.setProperty('--gx', `${e.clientX - rect.left}px`)
    el.style.setProperty('--gy', `${e.clientY - rect.top}px`)
  }

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [company, setCompany] = useState('')
  const [message, setMessage] = useState('')
  const [touched, setTouched] = useState<Record<string, boolean>>({})
  const [statusMessage, setStatusMessage] = useState<string | null>(null)

  const markTouched = (field: string) => {
    setTouched((prev) => ({ ...prev, [field]: true }))
  }

  const isEmailValid = (val: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim())
  const nameInvalid = Boolean(touched.name && !name.trim())
  const emailInvalid = Boolean(touched.email && !isEmailValid(email))
  const messageInvalid = Boolean(touched.message && !message.trim())

  const validateAndBuildBrief = (): string | null => {
    setTouched({ name: true, email: true, message: true })
    const form = formRef.current
    if (!name.trim() || !isEmailValid(email) || !message.trim()) {
      const firstInvalid = form?.querySelector<HTMLElement>(
        'input:invalid, textarea:invalid, [aria-invalid="true"]',
      )
      firstInvalid?.focus()
      return null
    }
    return formatInquiryMessage({
      name,
      email,
      phone,
      company,
      scopes: selectedScopes,
      selectedPackage,
      message,
    })
  }

  const handleSubmitWhatsApp = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const brief = validateAndBuildBrief()
    if (!brief) return
    const url = buildWhatsAppInquiryUrl(contact.whatsapp, brief)
    setStatusMessage('Opening your structured project brief in WhatsApp...')
    window.open(url, '_blank', 'noopener,noreferrer')
  }

  const handleSendEmail = () => {
    const brief = validateAndBuildBrief()
    if (!brief) return
    const subjectContext = selectedPackage?.title ?? selectedScopes[0]
    const mailUrl = buildMailtoInquiryUrl(contact.email, subjectContext, brief)
    setStatusMessage('Opening your structured project brief in your email client...')
    window.location.href = mailUrl
  }

  return (
    <section ref={sectionRef} id="contact" className="ed-section ed-contact">
      {/* Soft breathing monochrome studio light layers so glass elements catch serene reflections */}
      <div className="ed-contact__ambient" aria-hidden="true">
        <span className="ed-contact__orb ed-contact__orb--a" />
        <span className="ed-contact__orb ed-contact__orb--b" />
      </div>

      <div className="ed-grid ed-contact__layout">
        {/* Left 4 Columns: Serene Studio Concierge Glass Cards */}
        <div className="ed-contact__intro" data-reveal="">
          <span className="ed-section-label">(Get in touch)</span>
          <h2 className="ed-heading ed-contact__heading">
            Start a <em className="ed-serif">Conversation.</em>
          </h2>
          <p className="ed-sub">
            Share your goal and we&apos;ll reply directly with scope, timeline, and a clear technical path.
          </p>

          <dl className="ed-contact__channels">
            <a
              href={contact.whatsapp}
              target="_blank"
              rel="noreferrer"
              className="ed-contact__tile"
            >
              <div className="ed-contact__tile-meta">
                <dt>WhatsApp</dt>
                <dd>{contact.whatsappDisplay}</dd>
              </div>
              <span className="ed-contact__tile-arrow" aria-hidden="true">
                ↗
              </span>
            </a>

            <a href={`mailto:${contact.email}`} className="ed-contact__tile">
              <div className="ed-contact__tile-meta">
                <dt>Email</dt>
                <dd>{contact.email}</dd>
              </div>
              <span className="ed-contact__tile-arrow" aria-hidden="true">
                ↗
              </span>
            </a>

            <a href={`tel:${contact.phone.replace(/\s/g, '')}`} className="ed-contact__tile">
              <div className="ed-contact__tile-meta">
                <dt>Direct Line</dt>
                <dd>{contact.phone}</dd>
              </div>
              <span className="ed-contact__tile-arrow" aria-hidden="true">
                ↗
              </span>
            </a>
          </dl>

          <div className="ed-contact__origin">
            <svg
              viewBox="0 0 36 18"
              width="26"
              height="13"
              className="ed-contact__flag"
              role="img"
              aria-label="Sri Lanka"
            >
              {/* Gold outer border */}
              <rect x="0" y="0" width="36" height="18" rx="2" fill="#FFBE29" />
              {/* Left green & saffron vertical stripes */}
              <rect x="1.5" y="1.5" width="4.4" height="15" fill="#00534E" />
              <rect x="6.6" y="1.5" width="4.4" height="15" fill="#EB7400" />
              {/* Maroon field */}
              <rect x="12.5" y="1.5" width="22" height="15" fill="#8D153A" />
              {/* 4 subtle corner Bo leaves */}
              <circle cx="14.5" cy="3.5" r="0.9" fill="#FFBE29" />
              <circle cx="32.5" cy="3.5" r="0.9" fill="#FFBE29" />
              <circle cx="14.5" cy="14.5" r="0.9" fill="#FFBE29" />
              <circle cx="32.5" cy="14.5" r="0.9" fill="#FFBE29" />
              {/* Minimal golden lion & sword emblem */}
              <path
                d="M18.2 12.2h9.2v-1.2h-1.2l-0.6-3.1c-0.3-1.4-1.5-2.2-2.9-2.2h-2.1l-0.9 1.6h1.7l0.4 1.8h-2.6l-0.7 1.9h-0.3v1.2z"
                fill="#FFBE29"
              />
              <rect x="16.4" y="4.9" width="1.1" height="6.2" rx="0.4" fill="#FFBE29" />
            </svg>
            <span>{brand.origin}</span>
          </div>
        </div>

        {/* Right 8 Columns: Layered Frosted-Glass Brief Composer */}
        <div
          ref={panelRef}
          className="ed-contact__form-wrap ed-contact__glass-panel"
          data-reveal=""
          onPointerMove={handlePanelPointerMove}
        >
          <div className="ed-contact__panel-bar">
            <span className="ed-contact__panel-title">Project Brief</span>
          </div>

          {selectedPackage && (
            <div className="ed-selected-pkg" role="status">
              <div className="ed-selected-pkg__info">
                <span className="ed-idx">Selected Package</span>
                <strong>{formatPackageLabel(selectedPackage)}</strong>
              </div>
              {onClearPackage && (
                <button
                  type="button"
                  className="ed-selected-pkg__clear"
                  onClick={onClearPackage}
                  aria-label="Clear selected package"
                >
                  Clear ×
                </button>
              )}
            </div>
          )}

          <form
            ref={formRef}
            className="ed-form"
            aria-label="Project inquiry form"
            noValidate
            onSubmit={handleSubmitWhatsApp}
          >
            <div className="ed-form__row">
              <div className="ed-field">
                <label htmlFor="cf-name">
                  Full name <span aria-hidden="true">*</span>
                </label>
                <input
                  id="cf-name"
                  name="name"
                  type="text"
                  placeholder="Your name"
                  required
                  autoComplete="name"
                  enterKeyHint="next"
                  value={name}
                  aria-invalid={nameInvalid}
                  aria-describedby={nameInvalid ? 'cf-name-error' : undefined}
                  className={nameInvalid ? 'user-invalid-fallback' : undefined}
                  onChange={(e) => setName(e.target.value)}
                  onBlur={() => markTouched('name')}
                />
                <span id="cf-name-error" className="ed-field__error">
                  Error: Please enter your name.
                </span>
              </div>

              <div className="ed-field">
                <label htmlFor="cf-email">
                  Email address <span aria-hidden="true">*</span>
                </label>
                <input
                  id="cf-email"
                  name="email"
                  type="email"
                  placeholder="you@company.com"
                  required
                  autoComplete="email"
                  autoCorrect="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  enterKeyHint="next"
                  value={email}
                  aria-invalid={emailInvalid}
                  aria-describedby={emailInvalid ? 'cf-email-error' : undefined}
                  className={emailInvalid ? 'user-invalid-fallback' : undefined}
                  onChange={(e) => setEmail(e.target.value)}
                  onBlur={() => markTouched('email')}
                />
                <span id="cf-email-error" className="ed-field__error">
                  Error: Enter an email address in the format name@company.com.
                </span>
              </div>
            </div>

            <div className="ed-form__row">
              <div className="ed-field">
                <label htmlFor="cf-phone">Phone / WhatsApp</label>
                <input
                  id="cf-phone"
                  name="phone"
                  type="tel"
                  placeholder="+94 7X XXX XXXX"
                  autoComplete="tel"
                  enterKeyHint="next"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>

              <div className="ed-field">
                <label htmlFor="cf-company">Company</label>
                <input
                  id="cf-company"
                  name="company"
                  type="text"
                  placeholder="Optional"
                  autoComplete="organization"
                  enterKeyHint="next"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                />
              </div>
            </div>

            <div className="ed-field">
              <label htmlFor="cf-message">
                Brief &amp; timeline <span aria-hidden="true">*</span>
              </label>
              <textarea
                id="cf-message"
                name="message"
                rows={3}
                placeholder="Tell us what you're building, target launch window, or key goals..."
                required
                value={message}
                aria-invalid={messageInvalid}
                aria-describedby={messageInvalid ? 'cf-message-error' : undefined}
                className={messageInvalid ? 'user-invalid-fallback' : undefined}
                onChange={(e) => setMessage(e.target.value)}
                onBlur={() => markTouched('message')}
              />
              <span id="cf-message-error" className="ed-field__error">
                Error: Tell us briefly what you need built or improved.
              </span>
            </div>

            <div className="ed-form__actions">
              <button type="submit" className="ed-btn ed-btn--solid">
                <span>Send brief via WhatsApp</span>
                <span className="ed-arrow" aria-hidden="true">
                  ↗
                </span>
              </button>

              <button
                type="button"
                className="ed-btn"
                onClick={handleSendEmail}
              >
                <span>Send via Email</span>
                <span className="ed-arrow" aria-hidden="true">
                  ↗
                </span>
              </button>
            </div>

            {statusMessage && (
              <p className="ed-form__status" role="status" aria-live="polite">
                {statusMessage}
              </p>
            )}
          </form>
        </div>
      </div>
    </section>
  )
}
