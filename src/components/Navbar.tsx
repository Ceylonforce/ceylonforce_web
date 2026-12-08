import { useEffect, useState } from 'react'
import { Menu, X } from 'lucide-react'
import RollText from './RollText'

const navLinks = [
  { label: 'Solutions', href: '#solutions' },
  { label: 'Capabilities', href: '#capabilities' },
  { label: 'Process', href: '#process' },
  { label: 'Leadership', href: '#leadership' },
  { label: 'Contact', href: '#contact' },
]

export default function Navbar({ onOpenPackages }: { onOpenPackages: () => void }) {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <>
      <header className={`cf-nav ${scrolled ? 'is-scrolled' : ''}`}>
        <div className="cf-container cf-nav__inner">
          <a href="#top" className="cf-logo-link" aria-label="CeylonForce home">
            <img
              src="/ceylonforce-wordmark.png"
              alt="CeylonForce"
              className="cf-logo-img"
              width={136}
              height={48}
            />
          </a>

          <nav className="cf-nav__links" aria-label="Primary navigation">
            {navLinks.map((item) => (
              <a key={item.href} href={item.href} className="cf-nav__link">
                <RollText text={item.label} />
              </a>
            ))}
          </nav>

          <div className="cf-nav__actions">
            <button
              type="button"
              className="cf-nav__menu-btn"
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((v) => !v)}
            >
              {menuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>
      </header>

      {menuOpen && (
        <div className="cf-mobile-drawer" role="dialog" aria-label="Mobile navigation">
          {navLinks.map((item) => (
            <a key={item.href} href={item.href} onClick={() => setMenuOpen(false)}>
              {item.label}
            </a>
          ))}
          <button
            type="button"
            className="cf-pill cf-pill--dark"
            onClick={() => {
              setMenuOpen(false)
              onOpenPackages()
            }}
          >
            View LKR Packages
          </button>
        </div>
      )}
    </>
  )
}
