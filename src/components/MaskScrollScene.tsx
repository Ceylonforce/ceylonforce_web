import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import {
  maskSceneConfig,
  splitHeadlineWords,
  type MaskScrollSceneProps,
} from '../data/maskScene.ts'
import {
  bindMaskScrollScrub,
  clamp01,
  computeInitialMaskSceneState,
  computeMaskSceneState,
  formatColorMatrixValues,
  type MaskSceneFrameState,
} from '../utils/maskTimeline.ts'
import { useReducedMotion } from '../hooks/useReducedMotion.ts'
import {
  createMaskToLogoTransition,
  LOGO_HANDOFF_START,
  mapMaskToRobotVideoProgress,
  mapRawScrollToMaskProgress,
} from '../utils/maskToLogoTimeline.ts'
import { MaskLogoOverlay } from './MaskLogoOverlay.tsx'
import {
  RobotMaskCanvas,
  type RobotMaskCanvasHandle,
} from './RobotMaskCanvas.tsx'

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger)
}

function computeWordStaggerProgress(
  phaseProgress: number,
  wordIndex: number,
  wordCount: number,
): number {
  if (wordCount <= 1) return clamp01(phaseProgress)
  const staggerTotal = 0.36
  const wordSpan = 1 - staggerTotal
  const delay = (wordIndex / (wordCount - 1)) * staggerTotal
  return clamp01((phaseProgress - delay) / wordSpan)
}

export default function MaskScrollScene({
  config = maskSceneConfig,
  forceReducedMotion,
  initialHiddenSrcs,
  introReady = true,
}: MaskScrollSceneProps = {}): React.JSX.Element {
  const hookReduced = useReducedMotion()
  const reduced = forceReducedMotion ?? hookReduced

  const [hiddenSrcs, setHiddenSrcs] = useState<ReadonlySet<string>>(
    () => new Set(initialHiddenSrcs ?? []),
  )

  const handleImgError = useCallback((src: string) => {
    setHiddenSrcs((prev) => {
      if (prev.has(src)) return prev
      const next = new Set(prev)
      next.add(src)
      return next
    })
  }, [])

  const outerRef = useRef<HTMLElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const backdropRef = useRef<HTMLDivElement>(null)
  const maskStageRef = useRef<HTMLDivElement>(null)
  const introRef = useRef<HTMLDivElement>(null)
  const rigRef = useRef<HTMLDivElement>(null)
  const logoOverlayRef = useRef<HTMLDivElement>(null)
  const topWrapRef = useRef<HTMLDivElement>(null)
  const bottomWrapRef = useRef<HTMLDivElement>(null)
  const topWordRefs = useRef<(HTMLSpanElement | null)[]>([])
  const topCrimsonRefs = useRef<(HTMLSpanElement | null)[]>([])
  const bottomWordRefs = useRef<(HTMLSpanElement | null)[]>([])
  const bottomCrimsonRefs = useRef<(HTMLSpanElement | null)[]>([])

  const skullRef = useRef<HTMLDivElement>(null)
  const robotCanvasRef = useRef<RobotMaskCanvasHandle>(null)
  const robotCanvasRef = useRef<RobotMaskCanvasHandle>(null)

  const leftHalfRefs = useRef<(HTMLDivElement | null)[]>([])
  const rightHalfRefs = useRef<(HTMLDivElement | null)[]>([])
  const tintImgRefs = useRef<Set<HTMLImageElement>>(new Set())

  const registerTintRef = useCallback((el: HTMLImageElement | null) => {
    if (el) {
      tintImgRefs.current.add(el)
    }
  }, [])

  const topWords = useMemo(() => splitHeadlineWords(config.topHeading), [config.topHeading])
  const bottomWords = useMemo(
    () => splitHeadlineWords(config.bottomHeading),
    [config.bottomHeading],
  )
  const colorMatrixValues = useMemo(
    () => formatColorMatrixValues(config.tint),
    [config.tint],
  )

  const initialState: MaskSceneFrameState = useMemo(
    () => computeInitialMaskSceneState(config, reduced),
    [config, reduced],
  )

  const applyFrameState = useCallback(
    (state: MaskSceneFrameState, rawProgress = 0) => {
      if (backdropRef.current) {
        backdropRef.current.style.opacity = state.backdropOpacity.toFixed(3)
      }

      const headingExitAlpha = 1 - state.headingsOutProgress
      const headingExitY = -22 * state.headingsOutProgress
      if (topWrapRef.current) {
        topWrapRef.current.style.opacity = headingExitAlpha.toFixed(3)
        topWrapRef.current.style.transform = `translate3d(0, ${headingExitY.toFixed(2)}px, 0)`
      }
      if (bottomWrapRef.current) {
        bottomWrapRef.current.style.opacity = headingExitAlpha.toFixed(3)
        bottomWrapRef.current.style.transform = `translate3d(0, ${headingExitY.toFixed(2)}px, 0)`
      }

      for (let i = 0; i < topWords.length; i++) {
        const wordEl = topWordRefs.current[i]
        if (wordEl) {
          const wp = computeWordStaggerProgress(state.topHeadingInProgress, i, topWords.length)
          const yPct = (1 - wp) * 120
          const rot = (1 - wp) * 10
          wordEl.style.opacity = wp.toFixed(3)
          wordEl.style.transform = `translate3d(0, ${yPct.toFixed(2)}%, 0) rotate(${rot.toFixed(2)}deg)`
        }
        const crimEl = topCrimsonRefs.current[i]
        if (crimEl) {
          const cp = computeWordStaggerProgress(state.crimsonWipeProgress, i, topWords.length)
          crimEl.style.clipPath = `inset(0 0 ${((1 - cp) * 100).toFixed(2)}% 0)`
        }
      }

      for (let i = 0; i < bottomWords.length; i++) {
        const wordEl = bottomWordRefs.current[i]
        if (wordEl) {
          const wp = computeWordStaggerProgress(
            state.bottomHeadingInProgress,
            i,
            bottomWords.length,
          )
          const yPct = (1 - wp) * 120
          const rot = (1 - wp) * 10
          wordEl.style.opacity = wp.toFixed(3)
          wordEl.style.transform = `translate3d(0, ${yPct.toFixed(2)}%, 0) rotate(${rot.toFixed(2)}deg)`
        }
        const crimEl = bottomCrimsonRefs.current[i]
        if (crimEl) {
          const cp = computeWordStaggerProgress(state.crimsonWipeProgress, i, bottomWords.length)
          crimEl.style.clipPath = `inset(0 0 ${((1 - cp) * 100).toFixed(2)}% 0)`
        }
      }

      if (rigRef.current) {
        rigRef.current.style.opacity = state.rigOpacity.toFixed(3)
        rigRef.current.style.transform = `scale(${state.rigScale.toFixed(4)})`
        rigRef.current.style.setProperty('--split-open', state.splitProgress.toFixed(4))
      }

      if (skullRef.current) {
        skullRef.current.style.opacity = state.centerOpacity.toFixed(3)
        skullRef.current.style.transform = `scale(${state.centerScale.toFixed(4)})`
        const g = state.centerGlow
        skullRef.current.style.filter =
          g > 0.01
            ? `drop-shadow(0 0 ${(g * 24).toFixed(1)}px rgba(255, 255, 255, ${(g * 0.42).toFixed(3)})) drop-shadow(0 0 ${(g * 64).toFixed(1)}px rgba(255, 255, 255, ${(g * 0.16).toFixed(3)}))`
            : 'none'
      }

      // Gently fade the outer 3 traditional masks as the robotic mask takes center stage
      const outerFadeT = clamp01((state.clampedProgress - 0.54) / 0.16)
      const outerFade = 1 - outerFadeT * outerFadeT * (3 - 2 * outerFadeT)

      for (let i = 0; i < state.layers.length; i++) {
        const ls = state.layers[i]
        const leftHalf = leftHalfRefs.current[i]
        const rightHalf = rightHalfRefs.current[i]
        const layerOpacity = ls.opacity * outerFade
        if (leftHalf) {
          leftHalf.style.opacity = layerOpacity.toFixed(3)
          leftHalf.style.transform = `translate3d(${ls.leftXPercent.toFixed(2)}%, 0, 0) scale(${ls.scale.toFixed(4)})`
        }
        if (rightHalf) {
          rightHalf.style.opacity = layerOpacity.toFixed(3)
          rightHalf.style.transform = `translate3d(${ls.rightXPercent.toFixed(2)}%, 0, 0) scale(${ls.scale.toFixed(4)})`
        }
      }

      const tintStr = state.tintOpacity.toFixed(3)
      tintImgRefs.current.forEach((img) => {
        if (img.isConnected) {
          img.style.opacity = tintStr
        } else {
          tintImgRefs.current.delete(img)
        }
      })
    },
    [bottomWords.length, topWords.length],
  )

  useEffect(() => {
    const outer = outerRef.current
    if (!outer) return
    if (reduced) {
      applyFrameState(initialState)
      return
    }

    const stageEl = stageRef.current
    const maskEl = maskStageRef.current
    const overlayEl = logoOverlayRef.current

    const logoTransition =
      stageEl && maskEl && overlayEl
        ? createMaskToLogoTransition({
            stageEl,
            maskEl,
            overlayEl,
            handoffStart: LOGO_HANDOFF_START,
            reducedMotion: reduced,
          })
        : null

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: outer,
        start: 'top bottom',
        end: 'bottom top',
        onToggle: (self) => {
          outer.classList.toggle('is-active', self.isActive)
        },
      })

      bindMaskScrollScrub(gsap, outer, config, (rawProgress) => {
        const maskProgress = mapRawScrollToMaskProgress(rawProgress)
        applyFrameState(computeMaskSceneState(maskProgress, config))
        robotCanvasRef.current?.setProgress(mapMaskToRobotVideoProgress(maskProgress))
        logoTransition?.syncMaskProgress(maskProgress)
      })
    }, outer)

    return () => {
      outer.classList.remove('is-active')
      logoTransition?.destroy()
      ctx.revert()
    }
  }, [applyFrameState, config, initialState, reduced])

  /* ── Load-time entrance: rig materializes once the loader lifts ── */
  useEffect(() => {
    const intro = introRef.current
    if (!intro) return

    if (reduced) {
      gsap.set(intro, { opacity: 1, scale: 1, y: 0 })
      return
    }

    gsap.set(intro, { opacity: 0, scale: 0.82, y: 60 })
    if (!introReady) return

    const tl = gsap.timeline()
    tl.to(intro, { opacity: 1, scale: 1, y: 0, duration: 1.5, ease: 'expo.out' }, 0)
    const float = gsap.to(intro, {
      y: -9,
      duration: 3.4,
      ease: 'sine.inOut',
      yoyo: true,
      repeat: -1,
      delay: 1.7,
    })

    return () => {
      tl.kill()
      float.kill()
    }
  }, [introReady, reduced])

  const renderHeading = (
    text: string,
    words: string[],
    position: 'top' | 'bottom',
    wrapRef: React.RefObject<HTMLDivElement | null>,
    wordRefs: React.MutableRefObject<(HTMLSpanElement | null)[]>,
    crimsonRefs: React.MutableRefObject<(HTMLSpanElement | null)[]>,
    inProgress: number,
    accentHex: string,
  ) => {
    if (words.length === 0) return null

    return (
      <div
        ref={wrapRef}
        className={`cf-mask-heading-wrap cf-mask-heading-wrap--${position}`}
        style={{
          opacity: 1 - initialState.headingsOutProgress,
          transform: `translate3d(0, ${-22 * initialState.headingsOutProgress}px, 0)`,
        }}
      >
        <h2 className="cf-mask-heading" aria-label={text}>
          {words.map((word, i) => {
            const wp = computeWordStaggerProgress(inProgress, i, words.length)
            const cp = computeWordStaggerProgress(
              initialState.crimsonWipeProgress,
              i,
              words.length,
            )
            return (
              <React.Fragment key={`${position}-${word}-${i}`}>
                <span className="cf-mask-word-mask" aria-hidden="true">
                  <span
                    ref={(el) => {
                      wordRefs.current[i] = el
                    }}
                    className="cf-mask-word"
                    style={{
                      opacity: wp,
                      transform: `translate3d(0, ${(1 - wp) * 120}%, 0) rotate(${(1 - wp) * 10}deg)`,
                    }}
                  >
                    <span className="cf-mask-word__base">{word}</span>
                    <span
                      ref={(el) => {
                        crimsonRefs.current[i] = el
                      }}
                      className="cf-mask-word__crimson"
                      style={{
                        color: accentHex,
                        clipPath: `inset(0 0 ${(1 - cp) * 100}% 0)`,
                      }}
                    >
                      {word}
                    </span>
                  </span>
                </span>
                {i < words.length - 1 ? ' ' : null}
              </React.Fragment>
            )
          })}
        </h2>
      </div>
    )
  }

  return (
    <section
      ref={outerRef}
      id="top"
      className="cf-mask-outer"
      aria-label="Sri Lankan mask storytelling showcase"
      data-reduced-motion={reduced ? 'true' : 'false'}
      style={reduced ? undefined : { height: `${config.scrollHeightVh}vh` }}
    >
      {/* Zero-size static SVG ColorMatrix filter cached once on GPU */}
      <svg
        width="0"
        height="0"
        aria-hidden="true"
        focusable="false"
        className="cf-mask-svg-defs"
      >
        <defs>
          <filter id="cfMaskRedTint" colorInterpolationFilters="sRGB">
            <feColorMatrix
              id="cfMaskRedTintMatrix"
              type="matrix"
              values={colorMatrixValues}
            />
          </filter>
        </defs>
      </svg>

      <div ref={stageRef} className={reduced ? 'cf-mask-static' : 'cf-mask-sticky'}>
        <div
          ref={backdropRef}
          className="cf-mask-backdrop"
          aria-hidden="true"
          style={{ opacity: initialState.backdropOpacity }}
        />

        {renderHeading(
          config.topHeading,
          topWords,
          'top',
          topWrapRef,
          topWordRefs,
          topCrimsonRefs,
          initialState.topHeadingInProgress,
          config.topAccentHex,
        )}

        {/* Layered 2.5D Sri Lankan Mask Rig */}
        <div ref={maskStageRef} className="cf-mask-stage-layer">
        <div
          ref={introRef}
          className="cf-mask-intro"
          style={{ opacity: reduced ? 1 : 0 }}
        >
        <div
          ref={rigRef}
          className="cf-mask-rig"
          role="img"
          aria-label={config.rigAriaLabel}
          style={
            {
              opacity: initialState.rigOpacity,
              transform: `scale(${initialState.rigScale})`,
              '--split-open': initialState.splitProgress,
            } as React.CSSProperties
          }
        >
          {/* Animated Scroll-Scrubbed Robotic Mask Core (replaces static last mask) */}
          <div
            ref={skullRef}
            className="cf-mask-slice cf-mask-skull"
            style={{
              zIndex: config.centerLayer.zIndex,
              opacity: initialState.centerOpacity,
              transform: `scale(${initialState.centerScale})`,
            }}
          >
            <RobotMaskCanvas
              ref={robotCanvasRef}
              initialProgress={reduced ? 1 : 0}
              reducedMotion={reduced}
            />
          </div>

          {/* Symmetric 50/50 Runtime-Split Mask Layers */}
          {config.splitLayers.map((layer, idx) => {
            if (hiddenSrcs.has(layer.src)) return null
            const ls = initialState.layers[idx]

            return (
              <React.Fragment key={layer.id}>
                {/* Left Half */}
                <div
                  ref={(el) => {
                    leftHalfRefs.current[idx] = el
                  }}
                  className="cf-mask-half cf-mask-half--left"
                  data-layer-id={layer.id}
                  style={{
                    zIndex: layer.zIndex,
                    opacity: ls.opacity,
                    transform: `translate3d(${ls.leftXPercent}%, 0, 0) scale(${ls.scale})`,
                  }}
                >
                  <img
                    src={layer.src}
                    alt=""
                    aria-hidden="true"
                    decoding="async"
                    draggable={false}
                    onError={() => handleImgError(layer.src)}
                    className="cf-mask-img cf-mask-img--base"
                    style={{ clipPath: 'inset(0 49.8% 0 0)' }}
                  />
                  <img
                    ref={registerTintRef}
                    src={layer.src}
                    alt=""
                    aria-hidden="true"
                    decoding="async"
                    draggable={false}
                    onError={() => handleImgError(layer.src)}
                    className="cf-mask-img cf-mask-img--tinted"
                    style={{
                      clipPath: 'inset(0 49.8% 0 0)',
                      opacity: initialState.tintOpacity,
                    }}
                  />
                </div>

                {/* Right Half */}
                <div
                  ref={(el) => {
                    rightHalfRefs.current[idx] = el
                  }}
                  className="cf-mask-half cf-mask-half--right"
                  data-layer-id={layer.id}
                  style={{
                    zIndex: layer.zIndex,
                    opacity: ls.opacity,
                    transform: `translate3d(${ls.rightXPercent}%, 0, 0) scale(${ls.scale})`,
                  }}
                >
                  <img
                    src={layer.src}
                    alt=""
                    aria-hidden="true"
                    decoding="async"
                    draggable={false}
                    onError={() => handleImgError(layer.src)}
                    className="cf-mask-img cf-mask-img--base"
                    style={{ clipPath: 'inset(0 0 0 49.8%)' }}
                  />
                  <img
                    ref={registerTintRef}
                    src={layer.src}
                    alt=""
                    aria-hidden="true"
                    decoding="async"
                    draggable={false}
                    onError={() => handleImgError(layer.src)}
                    className="cf-mask-img cf-mask-img--tinted"
                    style={{
                      clipPath: 'inset(0 0 0 49.8%)',
                      opacity: initialState.tintOpacity,
                    }}
                  />
                </div>
              </React.Fragment>
            )
          })}
        </div>
        </div>
        </div>

        {/* Seamless Mask-to-Wordmark Reveal Overlay */}
        <MaskLogoOverlay
          ref={logoOverlayRef}
          initialPhase={reduced ? 'settled' : 'idle'}
          reducedMotion={reduced}
        />

        {renderHeading(
          config.bottomHeading,
          bottomWords,
          'bottom',
          bottomWrapRef,
          bottomWordRefs,
          bottomCrimsonRefs,
          initialState.bottomHeadingInProgress,
          config.bottomAccentHex,
        )}
      </div>
    </section>
  )
}
