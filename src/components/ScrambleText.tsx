import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { useReducedMotion } from '../hooks/useReducedMotion'

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/+'

export interface ScrambleTextProps {
  text: string
  className?: string
  as?: 'span' | 'h3'
}

export default function ScrambleText({ text, className, as = 'span' }: ScrambleTextProps) {
  const [display, setDisplay] = useState(text)
  const reduced = useReducedMotion()
  const activeTickRef = useRef<(() => void) | null>(null)

  useEffect(() => {
    return () => {
      if (activeTickRef.current) {
        gsap.ticker.remove(activeTickRef.current)
        activeTickRef.current = null
      }
    }
  }, [])

  const triggerScramble = () => {
    if (reduced || typeof window === 'undefined') return
    if (window.matchMedia('(pointer: coarse)').matches) return

    if (activeTickRef.current) {
      gsap.ticker.remove(activeTickRef.current)
      activeTickRef.current = null
    }

    let step = 0
    const total = text.length * 2

    const tick = () => {
      step += 1
      const locked = Math.floor(step / 2)
      const next = text
        .split('')
        .map((ch, idx) => {
          if (ch === ' ' || ch === '·' || ch === '—' || ch === '→' || ch === '↑') return ch
          if (idx < locked) return ch
          return GLYPHS[(idx * 5 + step * 3) % GLYPHS.length]
        })
        .join('')
      setDisplay(next)

      if (step >= total) {
        setDisplay(text)
        gsap.ticker.remove(tick)
        activeTickRef.current = null
      }
    }

    activeTickRef.current = tick
    gsap.ticker.add(tick)
  }

  const Tag = as
  return (
    <Tag
      className={className}
      onMouseEnter={triggerScramble}
      onFocus={triggerScramble}
    >
      {display}
    </Tag>
  )
}
