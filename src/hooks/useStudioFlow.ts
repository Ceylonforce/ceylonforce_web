import { useEffect, type RefObject } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger)
}

/**
 * Orchestrates continuous GSAP + ScrollTrigger section-to-section flow across the CeylonForce site,
 * inspired by propagande.studio: clip-path curtain reveals, 3D perspective text tilts,
 * dithered halftone shader crossfades, and staggered character fans.
 */
export function useStudioFlow(
  rootRef: RefObject<HTMLDivElement | null>,
  enabled: boolean,
  ready = true,
) {
  useEffect(() => {
    if (!enabled || !ready || typeof window === 'undefined') return
    const root = rootRef.current
    if (!root) return

    const mm = gsap.matchMedia()

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        // 1. Hero opening choreography (fires right after PreloaderCurtain wipes up)
        const heroTl = gsap.timeline({ defaults: { ease: 'power4.out' } })
        heroTl
          .from('.cf-hero__title', {
            y: 42,
            opacity: 0,
            clipPath: 'inset(0 0 100% 0)',
            duration: 0.9,
            clearProps: 'transform,opacity,clipPath',
          })
          .from(
            '.cf-bracket',
            {
              scale: 1.4,
              opacity: 0,
              duration: 0.55,
              stagger: 0.05,
              clearProps: 'transform,opacity',
            },
            '-=0.58',
          )
          .from(
            '.cf-hero__sub',
            {
              y: 24,
              opacity: 0,
              duration: 0.65,
              clearProps: 'transform,opacity',
            },
            '-=0.45',
          )
          .from(
            '.cf-hero__cta-row > *',
            {
              y: 20,
              opacity: 0,
              duration: 0.55,
              stagger: 0.08,
              clearProps: 'transform,opacity',
            },
            '-=0.44',
          )
          .from(
            '.cf-logo-ticker',
            {
              y: 16,
              opacity: 0,
              duration: 0.6,
              clearProps: 'transform,opacity',
            },
            '-=0.4',
          )
          .from(
            '.cf-hero__stats',
            {
              y: 22,
              opacity: 0,
              clipPath: 'inset(14% 0% 0% 0% round 10px)',
              duration: 0.68,
              clearProps: 'transform,opacity,clipPath',
            },
            '-=0.45',
          )

        // Stat counter roll-up (00 -> 08, 07, 04)
        gsap.utils.toArray<HTMLElement>('[data-count-target]').forEach((el) => {
          const targetVal = Number.parseInt(el.dataset.countTarget ?? '0', 10)
          if (!Number.isFinite(targetVal) || targetVal <= 0) return
          const state = { val: 0 }
          gsap.to(state, {
            val: targetVal,
            duration: 1.15,
            delay: 0.2,
            ease: 'power2.out',
            onUpdate: () => {
              el.textContent = String(Math.round(state.val)).padStart(2, '0')
            },
          })
        })

        // 2. Hero Scroll Parallax & "scale." Color Shift
        gsap.to('.cf-hero__main', {
          yPercent: -7,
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

        // 3. Solutions (#solutions) clip-path curtain reveals + inner mockup depth glide
        gsap.from('#solutions .cf-section-title', {
          y: 36,
          opacity: 0,
          clipPath: 'inset(0 0 100% 0)',
          duration: 0.85,
          ease: 'power4.out',
          clearProps: 'transform,opacity,clipPath',
          scrollTrigger: {
            trigger: '#solutions',
            start: 'top 82%',
            once: true,
          },
        })

        gsap.from('#solutions .cf-subbar', {
          y: 22,
          opacity: 0,
          duration: 0.65,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '#solutions',
            start: 'top 80%',
            once: true,
          },
        })

        gsap.from('.cf-project-card', {
          y: 48,
          opacity: 0,
          clipPath: 'inset(12% 0% 0% 0% round 14px)',
          duration: 0.85,
          stagger: 0.14,
          ease: 'power4.out',
          clearProps: 'transform,opacity,clipPath',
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

        // 4. Studio Statement Banner (.cf-banner) — wave draw + 3D perspective baseline tilt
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
          y: 34,
          rotateX: 14,
          transformPerspective: 800,
          transformOrigin: '50% 100%',
          opacity: 0,
          duration: 0.82,
          stagger: 0.12,
          ease: 'power4.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '.cf-banner',
            start: 'top 78%',
            once: true,
          },
        })

        // 5. Capabilities (#capabilities) — clip-path reveals + continuous 3D wireframe scrub
        gsap.from('#capabilities .cf-section-title', {
          y: 34,
          opacity: 0,
          clipPath: 'inset(0 0 100% 0)',
          duration: 0.82,
          ease: 'power4.out',
          clearProps: 'transform,opacity,clipPath',
          scrollTrigger: {
            trigger: '#capabilities',
            start: 'top 82%',
            once: true,
          },
        })

        gsap.utils.toArray<HTMLElement>('.cf-cap-wide').forEach((card) => {
          gsap.from(card, {
            y: 40,
            opacity: 0,
            clipPath: 'inset(10% 0% 0% 0% round 14px)',
            duration: 0.8,
            ease: 'power4.out',
            clearProps: 'transform,opacity,clipPath',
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
              { rotation: -12, y: 12 },
              {
                rotation: 12,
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

        // 6. Why CeylonForce (2x2 Grid)
        gsap.from('.cf-why-head__title, .cf-why-head__sub', {
          y: 30,
          opacity: 0,
          stagger: 0.1,
          duration: 0.78,
          ease: 'power4.out',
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
          duration: 0.65,
          stagger: 0.09,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '.cf-why-grid',
            start: 'top 85%',
            once: true,
          },
        })

        // 7. Interactive 4-Step Process (#process)
        gsap.from('#process .cf-section-title', {
          y: 30,
          opacity: 0,
          clipPath: 'inset(0 0 100% 0)',
          duration: 0.78,
          ease: 'power4.out',
          clearProps: 'transform,opacity,clipPath',
          scrollTrigger: {
            trigger: '#process',
            start: 'top 84%',
            once: true,
          },
        })

        gsap.from('.cf-process-card', {
          y: 38,
          clipPath: 'inset(10% 0% 0% 0% round 16px)',
          opacity: 0,
          duration: 0.82,
          ease: 'power4.out',
          clearProps: 'transform,opacity,clipPath',
          scrollTrigger: {
            trigger: '.cf-process-card',
            start: 'top 85%',
            once: true,
          },
        })

        gsap.fromTo(
          '.cf-compass-scroll-layer',
          { rotation: -24 },
          {
            rotation: 24,
            ease: 'none',
            scrollTrigger: {
              trigger: '#process',
              start: 'top bottom',
              end: 'bottom top',
              scrub: 1.2,
            },
          },
        )

        // 8. Founding Leadership (#leadership) — opposing glide + staggered rows
        gsap.from('#leadership .cf-section-title, #leadership .cf-lead-left__desc, #leadership .cf-pill', {
          x: -24,
          opacity: 0,
          stagger: 0.08,
          duration: 0.75,
          ease: 'power4.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '#leadership',
            start: 'top 82%',
            once: true,
          },
        })

        gsap.from('.cf-lead-panel', {
          x: 24,
          opacity: 0,
          clipPath: 'inset(0% 0% 10% 0% round 14px)',
          duration: 0.78,
          ease: 'power4.out',
          clearProps: 'transform,opacity,clipPath',
          scrollTrigger: {
            trigger: '#leadership',
            start: 'top 82%',
            once: true,
          },
        })

        // 9. Inquiry / Contact (#contact)
        gsap.from('#contact .cf-inquiry__head, #contact .cf-form-card', {
          y: 34,
          opacity: 0,
          duration: 0.8,
          stagger: 0.12,
          ease: 'power4.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '#contact',
            start: 'top 82%',
            once: true,
          },
        })

        // 10. Footer & Propagande-style Staggered Wordmark Character Fan
        gsap.from('.cf-footer__grid > div', {
          y: 22,
          opacity: 0,
          duration: 0.65,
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
          '.cf-footer-char',
          { yPercent: 65, rotateZ: -5, opacity: 0.15 },
          {
            yPercent: 0,
            rotateZ: 0,
            opacity: 1,
            stagger: 0.035,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: '.cf-footer__wordmark-wrap',
              start: 'top 98%',
              end: 'bottom bottom',
              scrub: 0.85,
            },
          },
        )
      }, root)

      return () => ctx.revert()
    })

    return () => mm.revert()
  }, [rootRef, enabled, ready])
}
