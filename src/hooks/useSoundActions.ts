import { useCallback, useEffect, useRef, useState } from 'react'
import { soundEngine } from '../audio/soundEngine'

const INTERACTIVE_SELECTOR =
  'a, button, [role="tab"], [role="button"], .ed-chip, .ed-tier-card, summary'
const SELECT_SELECTOR = '[role="tab"], .ed-chip, .ed-tier-card'

export function useSoundActions() {
  const [soundEnabled, setSoundEnabled] = useState(true)
  const enabledRef = useRef(true)
  const lastHoveredEl = useRef<Element | null>(null)

  useEffect(() => {
    enabledRef.current = soundEnabled
  }, [soundEnabled])

  useEffect(() => {
    if (typeof window === 'undefined' || typeof document === 'undefined') return

    const unlockIfEnabled = (target: EventTarget | null) => {
      if (!enabledRef.current) return
      if (target instanceof Element && target.closest('[data-sound-toggle="true"]')) return
      if (!soundEngine.isEnabled()) {
        soundEngine.enable()
      }
    }

    const handlePointerDown = (e: PointerEvent) => {
      unlockIfEnabled(e.target)
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Tab' || e.key === 'Enter' || e.key === ' ') {
        unlockIfEnabled(e.target)
      }
    }

    const handlePointerOver = (e: PointerEvent) => {
      if (!enabledRef.current || !soundEngine.isEnabled()) return
      if (!(e.target instanceof Element)) return
      const interactive = e.target.closest(INTERACTIVE_SELECTOR)
      if (!interactive) {
        lastHoveredEl.current = null
        return
      }
      if (lastHoveredEl.current === interactive) return
      lastHoveredEl.current = interactive
      soundEngine.playHoverTick()
    }

    const handleClick = (e: MouseEvent) => {
      if (!enabledRef.current) return
      if (!(e.target instanceof Element)) return
      if (e.target.closest('[data-sound-toggle="true"]')) return

      if (!soundEngine.isEnabled()) {
        soundEngine.enable()
      }

      const interactive = e.target.closest(INTERACTIVE_SELECTOR)
      if (!interactive) return

      const processBubble = interactive.closest('.ed-process-bubble[data-process-index]')
      if (processBubble) {
        const idx = Number(processBubble.getAttribute('data-process-index') ?? '0')
        soundEngine.playProcessStep(Number.isFinite(idx) ? idx : 0)
      } else if (interactive.matches('[data-sound-success="true"], button[type="submit"]')) {
        soundEngine.playSuccess()
      } else if (interactive.matches(SELECT_SELECTOR)) {
        soundEngine.playSelect()
      } else {
        soundEngine.playClick()
      }
    }

    const handleVisibilityChange = () => {
      soundEngine.setTabHidden(document.hidden)
    }

    window.addEventListener('pointerdown', handlePointerDown, { passive: true, capture: true })
    window.addEventListener('keydown', handleKeyDown, { passive: true, capture: true })
    document.addEventListener('pointerover', handlePointerOver, { passive: true })
    document.addEventListener('click', handleClick, { capture: true })
    document.addEventListener('visibilitychange', handleVisibilityChange)

    return () => {
      window.removeEventListener('pointerdown', handlePointerDown, { capture: true })
      window.removeEventListener('keydown', handleKeyDown, { capture: true })
      document.removeEventListener('pointerover', handlePointerOver)
      document.removeEventListener('click', handleClick, { capture: true })
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [])

  const toggleSound = useCallback(() => {
    const next = !enabledRef.current
    enabledRef.current = next
    setSoundEnabled(next)
    if (next) {
      soundEngine.enable()
      soundEngine.playClick()
    } else {
      soundEngine.disable()
    }
  }, [])

  return { soundEnabled, toggleSound }
}
