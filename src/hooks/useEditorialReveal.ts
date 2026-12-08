import { useEffect, type RefObject } from 'react'

/**
 * Lightweight IntersectionObserver reveal hook.
 * Elements stay visible in SSR/no-JS and animate subtly only when `.js-reveal-ready` is active
 * and the user has not requested reduced motion.
 */
export function useEditorialReveal(rootRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = rootRef.current
    if (!root || typeof window === 'undefined') return

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const targets = Array.from(root.querySelectorAll<HTMLElement>('[data-reveal]'))
    if (targets.length === 0) return

    if (prefersReduced || !('IntersectionObserver' in window)) {
      for (const el of targets) el.classList.add('is-revealed')
      return
    }

    root.classList.add('js-reveal-ready')

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed')
            observer.unobserve(entry.target)
          }
        }
      },
      { rootMargin: '0px 0px -7% 0px', threshold: 0.08 },
    )

    for (const el of targets) observer.observe(el)

    return () => {
      observer.disconnect()
    }
  }, [rootRef])
}
