import { useEffect, useRef, useState } from 'react'
import { brand, contact, nav } from '../data/content'

export interface EditorialHeaderProps {
  activeSection: string
  onNavigateHref: (href: string) => void
  soundEnabled?: boolean
  onToggleSound?: () => void
}

function RollingLabel({ text }: { text: string }) {
  return (
    <span className="ed-char-roll" aria-label={text}>
      {text.split('').map((ch, idx) => (
        <span
          key={`${ch}-${idx}`}
          className="ed-char"
          style={{ '--char-index': idx } as React.CSSProperties}
          aria-hidden="true"
        >
          {ch === ' ' ? '\u00A0' : ch}
        </span>
      ))}
    </span>
  )
}

export default function EditorialHeader({
  activeSection,
  onNavigateHref,
  soundEnabled = true,
  onToggleSound,
}: EditorialHeaderProps) {
  const [scrolled, setScrolled] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const shellRef = useRef<HTMLDivElement>(null)
  const lastYRef = useRef(0)

  const handleShellPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = shellRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    el.style.setProperty('--mx', `${e.clientX - rect.left}px`)
    el.style.setProperty('--my', `${e.clientY - rect.top}px`)
  }

  useEffect(() => {
    const onScroll = () => {
      const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight)
      const y = Math.max(0, Math.min(window.scrollY, maxScroll))
      const prev = lastYRef.current

      setScrolled(y > 12)
      if (y > 220 && y > prev + 4) {
        setHidden(true)
      } else if (y < prev - 4 || y <= 120) {
        setHidden(false)
      }
      lastYRef.current = y
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const openDrawer = () => {
    const dlg = dialogRef.current
    if (!dlg) return
    if (!dlg.open) {
      dlg.showModal()
    }
    setDrawerOpen(true)
  }

  const closeDrawer = () => {
    const dlg = dialogRef.current
    if (dlg?.open) {
      dlg.close()
    }
    setDrawerOpen(false)
  }

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault()
    closeDrawer()
    onNavigateHref(href)
  }

  return (
    <>
      <svg
        aria-hidden="true"
        width="0"
        height="0"
        style={{ position: 'absolute', width: 0, height: 0, overflow: 'hidden', pointerEvents: 'none' }}
      >
        <defs>
          <filter
            id="ed-liquid-refract"
            x="-5%"
            y="-15%"
            width="110%"
            height="130%"
            colorInterpolationFilters="sRGB"
          >
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.008 0.032"
              numOctaves="2"
              seed="7"
              result="rawNoise"
            />
            <feGaussianBlur in="rawNoise" stdDeviation="8" result="smoothLiquid" />
            <feDisplacementMap
              in="SourceGraphic"
              in2="smoothLiquid"
              scale="22"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>

      <header
        className={`ed-header ${scrolled ? 'is-scrolled' : ''} ${hidden && !drawerOpen ? 'is-hidden' : ''}`}
        role="banner"
      >
        <div className="ed-header__wrap">
          <div
            ref={shellRef}
            className="ed-header__contain"
            onPointerMove={handleShellPointerMove}
          >
            <div className="ed-header__layout">
              <a
                href="#top"
                className="ed-header__brand"
                aria-label="CeylonForce home"
                onClick={(e) => handleLinkClick(e, '#top')}
              >
                <picture className="ed-header__logo-pic">
                  <source srcSet="/ceylonforce-logo-white.webp" type="image/webp" />
                  <img
                    src="/ceylonforce-logo-white.png"
                    alt="CeylonForce"
                    width={126}
                    height={46}
                    className="ed-header__logo"
                  />
                </picture>
              </a>

              <nav className="ed-header__nav" aria-label="Primary navigation">
                {nav.map((item) => {
                  const id = item.href.replace(/^#/, '')
                  const isCurrent = activeSection === id
                  return (
                    <a
                      key={item.href}
                      href={item.href}
                      className={`ed-header__link ${isCurrent ? 'is-active' : ''}`}
                      aria-current={isCurrent ? 'location' : undefined}
                      onClick={(e) => handleLinkClick(e, item.href)}
                    >
                      {item.label}
                    </a>
                  )
                })}
              </nav>

              <div className="ed-header__actions">
                <button
                  type="button"
                  data-sound-toggle="true"
                  className={`ed-header__sound-btn ${soundEnabled ? 'is-on' : 'is-muted'}`}
                  aria-label={soundEnabled ? 'Turn sound off' : 'Turn sound on'}
                  aria-pressed={!soundEnabled}
                  title={soundEnabled ? 'Sound On — Click to mute' : 'Sound Off — Click to enable'}
                  onClick={onToggleSound}
                >
                  {soundEnabled ? (
                    <svg
                      width="15"
                      height="15"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.9"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                      <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                      <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
                    </svg>
                  ) : (
                    <svg
                      width="15"
                      height="15"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.9"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                      <line x1="22" y1="9" x2="16" y2="15" />
                      <line x1="16" y1="9" x2="22" y2="15" />
                    </svg>
                  )}
                </button>

                {/* Identia-exact interlocked CTA pair with vertical character-roll hover */}
                <div className="ed-cta-pair">
                  <a
                    href="#industries"
                    className="ed-cta-pair__secondary"
                    onClick={(e) => handleLinkClick(e, '#industries')}
                  >
                    <RollingLabel text="Packages" />
                    <span className="ed-arrow" aria-hidden="true">
                      ↗
                    </span>
                  </a>
                  <a
                    href="#contact"
                    className="ed-cta-pair__primary"
                    onClick={(e) => handleLinkClick(e, '#contact')}
                  >
                    <RollingLabel text="Start a project" />
                  </a>
                </div>

                <button
                  type="button"
                  className="ed-header__menu-btn"
                  aria-label="Open navigation menu"
                  aria-expanded={drawerOpen}
                  aria-controls="ed-mobile-drawer"
                  onClick={openDrawer}
                >
                  <span>Menu</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      <dialog
        ref={dialogRef}
        id="ed-mobile-drawer"
        className="ed-drawer"
        aria-label="Mobile navigation"
        onClose={() => setDrawerOpen(false)}
        onClick={(e) => {
          if (e.target === dialogRef.current) closeDrawer()
        }}
      >
        <div className="ed-drawer__sheet">
          <div className="ed-drawer__top">
            <span className="ed-drawer__brand">{brand.name}.</span>
            <button
              type="button"
              className="ed-drawer__close"
              aria-label="Close navigation menu"
              onClick={closeDrawer}
            >
              Close ×
            </button>
          </div>

          <nav className="ed-drawer__nav" aria-label="Mobile menu links">
            {nav.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="ed-drawer__link"
                onClick={(e) => handleLinkClick(e, item.href)}
              >
                <span className="ed-drawer__idx">({item.index})</span>
                <span className="ed-drawer__label">{item.label}</span>
                <span className="ed-arrow" aria-hidden="true">
                  ↗
                </span>
              </a>
            ))}
          </nav>

          <div className="ed-drawer__foot">
            <a
              href="#contact"
              className="ed-btn ed-btn--solid ed-btn--full"
              onClick={(e) => handleLinkClick(e, '#contact')}
            >
              <span>Start a project</span>
              <span className="ed-arrow" aria-hidden="true">
                ↗
              </span>
            </a>
            <div className="ed-drawer__meta">
              <a href={`mailto:${contact.email}`}>{contact.email}</a>
              <a href={contact.whatsapp} target="_blank" rel="noreferrer">
                WhatsApp: {contact.whatsappDisplay}
              </a>
            </div>
          </div>
        </div>
      </dialog>
    </>
  )
}
