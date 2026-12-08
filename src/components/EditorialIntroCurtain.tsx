import { useEffect, useState } from 'react'

export interface EditorialIntroCurtainProps {
  reducedMotion: boolean
  onRevealStart: () => void
}

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'

function useSequentialScramble(
  target: string,
  startDelayMs: number,
  durationMs: number,
  active: boolean,
): string {
  const [text, setText] = useState(() => '\u00A0'.repeat(target.length))

  useEffect(() => {
    if (!active) return
    let raf = 0
    const origin = performance.now() + startDelayMs

    const tick = (now: number) => {
      const elapsed = now - origin
      if (elapsed < 0) {
        raf = requestAnimationFrame(tick)
        return
      }

      const progress = Math.min(1, elapsed / durationMs)
      const lockedCount = Math.floor(progress * target.length)
      const step = Math.floor(elapsed / 34)

      let out = ''
      for (let i = 0; i < target.length; i++) {
        const ch = target[i]
        if (ch === ' ') {
          out += ' '
        } else if (i < lockedCount || progress >= 1) {
          out += ch
        } else if (i <= lockedCount + 2) {
          out += GLYPHS[(i * 11 + step * 5) % GLYPHS.length]
        } else {
          out += '\u00A0'
        }
      }

      setText(out)
      if (progress < 1) {
        raf = requestAnimationFrame(tick)
      }
    }

    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [target, startDelayMs, durationMs, active])

  return text
}

function canPlayIntro(): boolean {
  if (typeof window === 'undefined') return false
  return !window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/**
 * Exact Identia First-Run Curtain (measured from landing-page-home-page.mov):
 * - 0.00s – 0.25s: Silent obsidian canvas breath
 * - 0.25s – 0.80s: Far-left edge label decodes ("ENGINEERING")
 * - 0.90s – 1.55s: Far-right edge label decodes ("SYSTEMS")
 * - 1.65s – 2.82s: Dead-center official 3-layer CeylonForce logo resolves from blur(12px) to sharp
 * - 2.82s – 3.80s: Confident ~1.0s sharp hold
 * - 3.80s – 4.45s: 650ms atmospheric cross-dissolve (opacity 1 -> 0) into the living hero below
 */
export default function EditorialIntroCurtain({
  reducedMotion,
  onRevealStart,
}: EditorialIntroCurtainProps) {
  const [mounted, setMounted] = useState(canPlayIntro)
  const [dissolving, setDissolving] = useState(false)

  useEffect(() => {
    if (typeof window === 'undefined') return
    if (reducedMotion || !mounted) {
      const id = requestAnimationFrame(() => onRevealStart())
      return () => cancelAnimationFrame(id)
    }

    const root = document.documentElement
    root.classList.add('ed-intro-lock')

    const revealTimer = window.setTimeout(() => {
      root.classList.remove('ed-intro-lock')
      setDissolving(true)
      onRevealStart()
    }, 3800)

    const unmountTimer = window.setTimeout(() => {
      setMounted(false)
    }, 4500)

    return () => {
      root.classList.remove('ed-intro-lock')
      window.clearTimeout(revealTimer)
      window.clearTimeout(unmountTimer)
    }
  }, [mounted, reducedMotion, onRevealStart])

  const leftText = useSequentialScramble('ENGINEERING', 250, 550, mounted)
  const rightText = useSequentialScramble('SYSTEMS', 900, 650, mounted)

  if (!mounted) return null

  return (
    <div
      className={`ed-curtain ${dissolving ? 'is-dissolving' : ''}`}
      aria-hidden="true"
    >
      <span className="ed-curtain__label ed-curtain__label--left">{leftText}</span>

      <div className="ed-curtain__logo-stack" role="presentation">
        <img
          src="/images/editorial/logo-part-1-arcs-outer.webp"
          alt=""
          width={640}
          height={234}
          decoding="sync"
          className="ed-curtain__logo-layer ed-curtain__part ed-curtain__part--1"
        />
        <img
          src="/images/editorial/logo-part-2-arcs-inner.webp"
          alt=""
          width={640}
          height={234}
          decoding="sync"
          className="ed-curtain__logo-layer ed-curtain__part ed-curtain__part--2"
        />
        <img
          src="/images/editorial/logo-part-3-wordmark.webp"
          alt=""
          width={640}
          height={234}
          decoding="sync"
          className="ed-curtain__logo-layer ed-curtain__part ed-curtain__part--3"
        />
      </div>

      <span className="ed-curtain__label ed-curtain__label--right">{rightText}</span>
    </div>
  )
}
