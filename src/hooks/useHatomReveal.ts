import { useEffect, type RefObject } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useReducedMotion } from './useReducedMotion'

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger)
}

/**
 * Unified Hatom-style reveal system shared across every chapter of the website:
 * - `[data-hatom-heading]`: clip-path mask reveal + soft upward settle
 * - `[data-hatom-fade]`: Hatom phase-panel blur-fade (opacity 0 -> 1, y 20 -> 0, blur 6px -> 0)
 * - `[data-hatom-stagger]`: subtle synchronized blur-fade stagger for grouped chapter items
 * Explicitly clears `willChange` and `filter` upon completion per Hatom performance blueprint.
 */
export function useHatomReveal(
  sectionRef: RefObject<HTMLElement | null>,
  deps: readonly unknown[] = [],
) {
  const reduced = useReducedMotion()

  useEffect(() => {
    const section = sectionRef.current
    if (!section || reduced) return

    const ctx = gsap.context(() => {
      const headings = section.querySelectorAll<HTMLElement>('[data-hatom-heading]')
      headings.forEach((el) => {
        gsap.fromTo(
          el,
          { clipPath: 'inset(0 0 100% 0)', y: 26, opacity: 0 },
          {
            clipPath: 'inset(0 0 0% 0)',
            y: 0,
            opacity: 1,
            duration: 0.9,
            ease: 'power3.out',
            clearProps: 'clipPath,transform,willChange',
            scrollTrigger: { trigger: el, start: 'top 86%', once: true },
          },
        )
      })

      const fades = section.querySelectorAll<HTMLElement>('[data-hatom-fade]')
      fades.forEach((el) => {
        gsap.fromTo(
          el,
          { opacity: 0, y: 20, filter: 'blur(6px)' },
          {
            opacity: 1,
            y: 0,
            filter: 'blur(0px)',
            duration: 0.78,
            ease: 'power3.out',
            clearProps: 'filter,transform,willChange',
            scrollTrigger: { trigger: el, start: 'top 86%', once: true },
          },
        )
      })

      const groups = section.querySelectorAll<HTMLElement>('[data-hatom-group]')
      groups.forEach((group) => {
        const children = group.querySelectorAll<HTMLElement>('[data-hatom-item]')
        if (!children.length) return
        gsap.fromTo(
          children,
          { opacity: 0, y: 18, filter: 'blur(5px)' },
          {
            opacity: 1,
            y: 0,
            filter: 'blur(0px)',
            duration: 0.72,
            stagger: 0.06,
            ease: 'power3.out',
            clearProps: 'filter,transform,willChange',
            scrollTrigger: { trigger: group, start: 'top 84%', once: true },
          },
        )
      })
    }, section)

    return () => ctx.revert()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sectionRef, reduced, ...deps])
}
