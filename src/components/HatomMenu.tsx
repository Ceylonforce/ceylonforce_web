import { useEffect, useRef, useState } from 'react'
import { about, brand, contact } from '../data/content'
import { soundEngine } from '../audio/soundEngine'

export interface HatomMenuProps {
  open: boolean
  onClose: () => void
  onNavigateHref: (href: string) => void
}

const MENU_ITEMS = [
  { label: 'HOME', href: '#top', index: '01' },
  { label: 'THE FORCE', href: '#about', index: '02' },
  { label: 'VERTICALS', href: '#archive', index: '03' },
  { label: 'INDUSTRIES', href: '#industries', index: '04' },
  { label: 'CAPABILITIES', href: '#capabilities', index: '05' },
  { label: 'LEADERSHIP', href: '#leadership', index: '06' },
  { label: 'CONTACT', href: '#contact', index: '07' },
]

const SCRAMBLE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789//'

function MenuScrambleLink({
  item,
  delayMs,
  open,
  onSelect,
}: {
  item: (typeof MENU_ITEMS)[number]
  delayMs: number
  open: boolean
  onSelect: (href: string) => void
}) {
  const [display, setDisplay] = useState(item.label)
  const frameRef = useRef(0)

  useEffect(() => {
    return () => cancelAnimationFrame(frameRef.current)
  }, [])

  const triggerScramble = () => {
    soundEngine.playHoverTick()
    cancelAnimationFrame(frameRef.current)
    const target = item.label
    let step = 0
    const total = target.length * 2

    const tick = () => {
      step += 1
      const locked = Math.floor(step / 2)
      const next = target
        .split('')
        .map((ch, idx) => {
          if (ch === ' ') return ' '
          if (idx < locked) return ch
          return SCRAMBLE_CHARS[(idx * 7 + step * 3) % SCRAMBLE_CHARS.length]
        })
        .join('')
      setDisplay(next)
      if (step < total) {
        frameRef.current = requestAnimationFrame(tick)
      } else {
        setDisplay(target)
      }
    }

    frameRef.current = requestAnimationFrame(tick)
  }

  return (
    <a
      href={item.href}
      className="cf-menu__item"
      style={{ transitionDelay: open ? `${delayMs}ms` : '0ms' }}
      onMouseEnter={triggerScramble}
      onFocus={triggerScramble}
      onClick={(e) => {
        e.preventDefault()
        soundEngine.playClick()
        onSelect(item.href)
      }}
    >
      <span className="cf-menu__item-idx">{item.index}</span>
      <span className="cf-menu__item-label" data-text={item.label}>
        {display}
      </span>
    </a>
  )
}

export default function HatomMenu({ open, onClose, onNavigateHref }: HatomMenuProps) {
  const bgRef = useRef<HTMLDivElement>(null)

  // Close on Escape and lock scroll while open
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKey)
    }
  }, [open, onClose])

  // Subtle cosmic nebula parallax tracking cursor (video 01:43-01:50)
  useEffect(() => {
    if (!open) return
    const onMove = (e: PointerEvent) => {
      const bg = bgRef.current
      if (!bg) return
      const nx = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * 24
      const ny = (e.clientY / Math.max(window.innerHeight, 1) - 0.5) * 24
      bg.style.transform = `translate3d(${-nx.toFixed(1)}px, ${-ny.toFixed(1)}px, 0) scale(1.06)`
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [open])

  const handleSelect = (href: string) => {
    onClose()
    window.setTimeout(() => onNavigateHref(href), 180)
  }

  return (
    <div
      id="cf-cosmic-menu"
      className={`cf-menu ${open ? 'is-open' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-hidden={!open}
      aria-label="CeylonForce full-screen navigation"
    >
      {/* Volumetric cosmic crater/nebula backdrop matching reference 01:43-01:50 */}
      <div ref={bgRef} className="cf-menu__backdrop" aria-hidden="true">
        <div className="cf-menu__nebula-core" />
        <div className="cf-menu__nebula-ring" />
        <div className="cf-menu__grid-lines" />
      </div>

      <div className="cf-menu__inner">
        <nav className="cf-menu__nav" aria-label="Primary pages">
          {MENU_ITEMS.map((item, idx) => (
            <MenuScrambleLink
              key={item.label}
              item={item}
              delayMs={idx * 45 + 100}
              open={open}
              onSelect={handleSelect}
            />
          ))}
        </nav>

        <aside className="cf-menu__aside">
          <span className="cf-menu__eyebrow">{brand.company.toUpperCase()}</span>
          <p className="cf-menu__copy">{about.body}</p>
          <a
            href="#contact"
            className="cf-menu__cta"
            onMouseEnter={() => soundEngine.playHoverTick()}
            onClick={(e) => {
              e.preventDefault()
              soundEngine.playClick()
              handleSelect('#contact')
            }}
          >
            <span>START A PROJECT</span>
            <span aria-hidden="true">→</span>
          </a>
        </aside>
      </div>

      <footer className="cf-menu__footer">
        <div className="cf-menu__socials">
          <a
            href={contact.whatsapp}
            target="_blank"
            rel="noreferrer"
            className="cf-menu__social"
          >
            WHATSAPP ↗
          </a>
          <a
            href={contact.instagram}
            target="_blank"
            rel="noreferrer"
            className="cf-menu__social"
          >
            INSTAGRAM ↗
          </a>
          <a
            href={contact.tiktok}
            target="_blank"
            rel="noreferrer"
            className="cf-menu__social"
          >
            TIKTOK ↗
          </a>
        </div>
        <div className="cf-menu__meta">
          <span>{contact.email}</span>
          <span>{brand.copyright}</span>
        </div>
      </footer>
    </div>
  )
}
