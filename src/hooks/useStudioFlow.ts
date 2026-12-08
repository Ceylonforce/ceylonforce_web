import { useEffect, type RefObject } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger)
}

/**
 * Orchestrates continuous GSAP + ScrollTrigger section-to-section flow across the CeylonForce site,
 * including Liquid Metal background fade-to-normal-background synchronization when scrolling
 * from the Hero into the second section (#solutions).
 */
export function useStudioFlow(rootRef: RefObject<HTMLDivElement | null>, enabled: boolean) {
  useEffect(() => {
    if (!enabled || typeof window === 'undefined') return
    const root = rootRef.current
    if (!root) return

    const mm = gsap.matchMedia()

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        // 1. Global top scroll progress hairline
        gsap.to('.cf-scroll-progress', {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: root,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 0.25,
          },
        })

        // 2. Hero opening choreography
        const heroTl = gsap.timeline({ defaults: { ease: 'power3.out' } })
        heroTl
          .from('.cf-hero__title', {
            y: 34,
            opacity: 0,
            duration: 0.85,
            clearProps: 'transform,opacity',
          })
          .from(
            '.cf-bracket',
            {
              scale: 1.35,
              opacity: 0,
              duration: 0.55,
              stagger: 0.05,
              clearProps: 'transform,opacity',
            },
            '-=0.55',
          )
          .from(
            '.cf-hero__sub',
            {
              y: 22,
              opacity: 0,
              duration: 0.65,
              clearProps: 'transform,opacity',
            },
            '-=0.45',
          )
          .from(
            '.cf-hero__cta-row > *',
            {
              y: 18,
              opacity: 0,
              duration: 0.55,
              stagger: 0.08,
              clearProps: 'transform,opacity',
            },
            '-=0.42',
          )
          .from(
            '.cf-logo-ticker',
            {
              y: 14,
              opacity: 0,
              duration: 0.55,
              clearProps: 'transform,opacity',
            },
            '-=0.38',
          )
          .from(
            '.cf-hero__stats',
            {
              y: 20,
              opacity: 0,
              duration: 0.6,
              clearProps: 'transform,opacity',
            },
            '-=0.42',
          )

        // Stat counter roll-up (00 -> 08, 07, 04)
        gsap.utils.toArray<HTMLElement>('[data-count-target]').forEach((el) => {
          const targetVal = Number.parseInt(el.dataset.countTarget ?? '0', 10)
          if (!Number.isFinite(targetVal) || targetVal <= 0) return
          const state = { val: 0 }
          gsap.to(state, {
            val: targetVal,
            duration: 1.15,
            delay: 0.25,
            ease: 'power2.out',
            onUpdate: () => {
              el.textContent = String(Math.round(state.val)).padStart(2, '0')
            },
          })
        })

        // 3. Hero -> Second Section (#solutions): Liquid Metal syncs seamlessly to normal #0b0c0e
        gsap.fromTo(
          '.cf-liquid-metal-scroll',
          { opacity: 1 },
          {
            opacity: 0,
            ease: 'none',
            scrollTrigger: {
              trigger: '.cf-hero',
              start: 'top top',
              end: 'bottom 25%',
              scrub: true,
            },
          },
        )

        gsap.to('.cf-hero', {
          backgroundColor: '#0b0c0e',
          ease: 'none',
          scrollTrigger: {
            trigger: '.cf-hero',
            start: '35% top',
            end: 'bottom 35%',
            scrub: true,
          },
        })

        gsap.to('.cf-hero__main', {
          yPercent: -6,
          ease: 'none',
          scrollTrigger: {
            trigger: '.cf-hero',
            start: 'top top',
            end: 'bottom top',
            scrub: 0.8,
          },
        })

        // Highlight "scale." to #B6D9F0 smoothly while scrolling through the hero
        gsap.to('.cf-bracket-word', {
          color: '#B6D9F0',
          ease: 'none',
          scrollTrigger: {
            trigger: '.cf-hero',
            start: 'top top',
            end: '35% top',
            scrub: true,
          },
        })

        // 4. Solutions (#solutions) staggered card flow + inner mockup depth glide
        gsap.from('#solutions .cf-section-head, #solutions .cf-subbar', {
          y: 26,
          opacity: 0,
          duration: 0.7,
          stagger: 0.1,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '#solutions',
            start: 'top 82%',
            once: true,
          },
        })

        gsap.from('.cf-project-card', {
          y: 44,
          opacity: 0,
          duration: 0.78,
          stagger: 0.14,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '.cf-projects-grid',
            start: 'top 84%',
            once: true,
          },
        })

        gsap.fromTo(
          '.cf-ui-window',
          { y: 14 },
          {
            y: -6,
            ease: 'none',
            scrollTrigger: {
              trigger: '.cf-projects-grid',
              start: 'top bottom',
              end: 'bottom top',
              scrub: 1,
            },
          },
        )

        // 5. Studio Statement Banner (.cf-banner) — flowing SVG wave draw + copy glide
        gsap.utils.toArray<SVGPathElement>('.cf-banner__waves path').forEach((path, idx) => {
          const length = typeof path.getTotalLength === 'function' ? path.getTotalLength() : 1200
          gsap.set(path, { strokeDasharray: length, strokeDashoffset: length * 0.65 })
          gsap.to(path, {
            strokeDashoffset: 0,
            xPercent: idx % 2 === 0 ? 3 : -3,
            ease: 'none',
            scrollTrigger: {
              trigger: '.cf-banner',
              start: 'top 90%',
              end: 'bottom 20%',
              scrub: 1,
            },
          })
        })

        gsap.from('.cf-banner__content > *', {
          y: 28,
          opacity: 0,
          duration: 0.72,
          stagger: 0.12,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '.cf-banner',
            start: 'top 78%',
            once: true,
          },
        })

        // 6. Capabilities (#capabilities) — stacked cards + continuous 3D wireframe scrub
        gsap.from('#capabilities .cf-section-head', {
          y: 24,
          opacity: 0,
          duration: 0.68,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '#capabilities',
            start: 'top 82%',
            once: true,
          },
        })

        gsap.utils.toArray<HTMLElement>('.cf-cap-wide').forEach((card) => {
          gsap.from(card, {
            y: 38,
            opacity: 0,
            duration: 0.72,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: card,
              start: 'top 86%',
              once: true,
            },
          })

          const visual = card.querySelector('.cf-cap-wide__visual svg')
          if (visual) {
            gsap.fromTo(
              visual,
              { rotation: -10, y: 12 },
              {
                rotation: 10,
                y: -12,
                ease: 'none',
                scrollTrigger: {
                  trigger: card,
                  start: 'top bottom',
                  end: 'bottom top',
                  scrub: 1.1,
                },
              },
            )
          }
        })

        // 7. Why CeylonForce (2x2 Grid)
        gsap.from('.cf-why-head', {
          y: 24,
          opacity: 0,
          duration: 0.68,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '.cf-why-section',
            start: 'top 84%',
            once: true,
          },
        })

        gsap.from('.cf-why-card', {
          y: 28,
          scale: 0.97,
          opacity: 0,
          duration: 0.62,
          stagger: 0.09,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '.cf-why-grid',
            start: 'top 85%',
            once: true,
          },
        })

        // 8. Interactive 4-Step Process (#process)
        gsap.from('#process .cf-section-head', {
          y: 22,
          opacity: 0,
          duration: 0.65,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '#process',
            start: 'top 84%',
            once: true,
          },
        })

        gsap.from('.cf-process-card', {
          y: 36,
          scale: 0.985,
          opacity: 0,
          duration: 0.75,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '.cf-process-card',
            start: 'top 85%',
            once: true,
          },
        })

        gsap.fromTo(
          '.cf-compass-scroll-layer',
          { rotation: -20 },
          {
            rotation: 20,
            ease: 'none',
            scrollTrigger: {
              trigger: '#process',
              start: 'top bottom',
              end: 'bottom top',
              scrub: 1.2,
            },
          },
        )

        // 9. Founding Leadership (#leadership) — opposing horizontal glide
        gsap.from('.cf-lead-split > div:first-child', {
          x: -26,
          opacity: 0,
          duration: 0.72,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '#leadership',
            start: 'top 82%',
            once: true,
          },
        })

        gsap.from('.cf-lead-panel', {
          x: 26,
          opacity: 0,
          duration: 0.72,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '#leadership',
            start: 'top 82%',
            once: true,
          },
        })

        // 10. Inquiry / Contact (#contact)
        gsap.from('#contact .cf-inquiry__head, #contact .cf-form-card', {
          y: 32,
          opacity: 0,
          duration: 0.74,
          stagger: 0.12,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '#contact',
            start: 'top 82%',
            once: true,
          },
        })

        // 11. Footer & Oversized Watermark Scrub
        gsap.from('.cf-footer__grid > div', {
          y: 22,
          opacity: 0,
          duration: 0.6,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '#footer',
            start: 'top 88%',
            once: true,
          },
        })

        gsap.fromTo(
          '.cf-footer__wordmark',
          { yPercent: 28, opacity: 0.25 },
          {
            yPercent: 0,
            opacity: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: '.cf-footer__wordmark-wrap',
              start: 'top bottom',
              end: 'bottom bottom',
              scrub: 0.8,
            },
          },
        )
      }, root)

      return () => ctx.revert()
    })

    return () => mm.revert()
  }, [rootRef, enabled])
}
