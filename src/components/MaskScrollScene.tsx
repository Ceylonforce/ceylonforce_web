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
  generateCrossField,
  type MaskSceneFrameState,
} from '../utils/maskTimeline.ts'
import { useReducedMotion } from '../hooks/useReducedMotion.ts'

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
  const backdropRef = useRef<HTMLDivElement>(null)
  const rigRef = useRef<HTMLDivElement>(null)
  const topWrapRef = useRef<HTMLDivElement>(null)
  const bottomWrapRef = useRef<HTMLDivElement>(null)
  const topWordRefs = useRef<(HTMLSpanElement | null)[]>([])
  const topCrimsonRefs = useRef<(HTMLSpanElement | null)[]>([])
  const bottomWordRefs = useRef<(HTMLSpanElement | null)[]>([])
  const bottomCrimsonRefs = useRef<(HTMLSpanElement | null)[]>([])

  const xsLargeLayerRef = useRef<HTMLDivElement>(null)
  const xsSmallLayerRef = useRef<HTMLDivElement>(null)
  const xsItemRefs = useRef<(HTMLImageElement | null)[]>([])

  const chevronTopRef = useRef<HTMLDivElement>(null)
  const chevronBottomRef = useRef<HTMLDivElement>(null)
  const skullRef = useRef<HTMLDivElement>(null)

  const leftHalfRefs = useRef<(HTMLDivElement | null)[]>([])
  const rightHalfRefs = useRef<(HTMLDivElement | null)[]>([])
  const leftBevelRefs = useRef<(HTMLImageElement | null)[]>([])
  const rightBevelRefs = useRef<(HTMLImageElement | null)[]>([])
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
  const crossItems = useMemo(
    () => generateCrossField(config.parallaxLargeCount, config.parallaxSmallCount),
    [config.parallaxLargeCount, config.parallaxSmallCount],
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
    (state: MaskSceneFrameState) => {
      const o = state.clampedProgress

      if (backdropRef.current) {
        backdropRef.current.style.opacity = state.backdropOpacity.toFixed(3)
      }

      if (xsLargeLayerRef.current) {
        xsLargeLayerRef.current.style.opacity = state.crossesOpacity.toFixed(3)
        xsLargeLayerRef.current.style.transform = `translate3d(0, ${state.parallaxLargeY.toFixed(2)}px, 0)`
      }
      if (xsSmallLayerRef.current) {
        xsSmallLayerRef.current.style.opacity = state.crossesOpacity.toFixed(3)
        xsSmallLayerRef.current.style.transform = `translate3d(0, ${state.parallaxSmallY.toFixed(2)}px, 0)`
      }
      for (let i = 0; i < crossItems.length; i++) {
        const el = xsItemRefs.current[i]
        if (el) {
          const rot = crossItems[i].maxRotationDeg * o
          el.style.transform = `translate(-50%, -50%) rotate(${rot.toFixed(2)}deg)`
        }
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
      }

      if (chevronTopRef.current) {
        chevronTopRef.current.style.opacity = state.chevronOpacity.toFixed(3)
        chevronTopRef.current.style.transform = `translate3d(0, ${state.chevronTopYPercent.toFixed(2)}%, 0) scale(${state.chevronScale.toFixed(4)})`
      }
      if (chevronBottomRef.current) {
        chevronBottomRef.current.style.opacity = state.chevronOpacity.toFixed(3)
        chevronBottomRef.current.style.transform = `translate3d(0, ${state.chevronBottomYPercent.toFixed(2)}%, 0) scale(${state.chevronScale.toFixed(4)})`
      }
      if (skullRef.current) {
        skullRef.current.style.opacity = state.centerOpacity.toFixed(3)
        skullRef.current.style.transform = `scale(${state.centerScale.toFixed(4)})`
      }

      for (let i = 0; i < state.layers.length; i++) {
        const ls = state.layers[i]
        const leftHalf = leftHalfRefs.current[i]
        const rightHalf = rightHalfRefs.current[i]
        if (leftHalf) {
          leftHalf.style.opacity = ls.opacity.toFixed(3)
          leftHalf.style.transform = `translate3d(${ls.leftXPercent.toFixed(2)}%, 0, 0) scale(${ls.scale.toFixed(4)})`
        }
        if (rightHalf) {
          rightHalf.style.opacity = ls.opacity.toFixed(3)
          rightHalf.style.transform = `translate3d(${ls.rightXPercent.toFixed(2)}%, 0, 0) scale(${ls.scale.toFixed(4)})`
        }

        const bevelAlpha = ls.leftBevelPx > 0.05 ? 1 : 0
        const leftBevel = leftBevelRefs.current[i]
        const rightBevel = rightBevelRefs.current[i]
        if (leftBevel) {
          leftBevel.style.opacity = String(bevelAlpha)
          leftBevel.style.transform = `translate3d(${ls.leftBevelPx.toFixed(2)}px, 0, 0)`
        }
        if (rightBevel) {
          rightBevel.style.opacity = String(bevelAlpha)
          rightBevel.style.transform = `translate3d(${ls.rightBevelPx.toFixed(2)}px, 0, 0)`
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
    [bottomWords.length, crossItems, topWords.length],
  )

  useEffect(() => {
    const outer = outerRef.current
    if (!outer) return
    if (reduced) {
      applyFrameState(initialState)
      return
    }

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: outer,
        start: 'top bottom',
        end: 'bottom top',
        onToggle: (self) => {
          outer.classList.toggle('is-active', self.isActive)
        },
      })

      bindMaskScrollScrub(gsap, outer, config, (progress) => {
        applyFrameState(computeMaskSceneState(progress, config))
      })
    }, outer)

    return () => {
      outer.classList.remove('is-active')
      ctx.revert()
    }
  }, [applyFrameState, config, initialState, reduced])

  const renderHeading = (
    text: string,
    words: string[],
    position: 'top' | 'bottom',
    wrapRef: React.RefObject<HTMLDivElement | null>,
    wordRefs: React.MutableRefObject<(HTMLSpanElement | null)[]>,
    crimsonRefs: React.MutableRefObject<(HTMLSpanElement | null)[]>,
    inProgress: number,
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
                        color: config.crimsonHex,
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

  const largeCrosses = crossItems.filter((c) => c.layer === 'large')
  const smallCrosses = crossItems.filter((c) => c.layer === 'small')

  return (
    <section
      ref={outerRef}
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

      <div className={reduced ? 'cf-mask-static' : 'cf-mask-sticky'}>
        <div
          ref={backdropRef}
          className="cf-mask-backdrop"
          aria-hidden="true"
          style={{ opacity: initialState.backdropOpacity }}
        />

        {/* Background parallax crosses */}
        {!hiddenSrcs.has(config.crossSrc) && (
          <>
            <div
              ref={xsLargeLayerRef}
              className="cf-mask-xs cf-mask-xs--large"
              aria-hidden="true"
              style={{ opacity: initialState.crossesOpacity }}
            >
              {largeCrosses.map((item) => {
                const globalIndex = crossItems.indexOf(item)
                return (
                  <img
                    key={item.id}
                    ref={(el) => {
                      xsItemRefs.current[globalIndex] = el
                    }}
                    src={config.crossSrc}
                    alt=""
                    aria-hidden="true"
                    decoding="async"
                    draggable={false}
                    onError={() => handleImgError(config.crossSrc)}
                    className="cf-mask-xs__item cf-mask-xs__item--large"
                    style={{
                      left: `${item.xPercent}%`,
                      top: `${item.yPercent}%`,
                      transform: 'translate(-50%, -50%) rotate(0deg)',
                    }}
                  />
                )
              })}
            </div>

            <div
              ref={xsSmallLayerRef}
              className="cf-mask-xs cf-mask-xs--small"
              aria-hidden="true"
              style={{ opacity: initialState.crossesOpacity }}
            >
              {smallCrosses.map((item) => {
                const globalIndex = crossItems.indexOf(item)
                return (
                  <img
                    key={item.id}
                    ref={(el) => {
                      xsItemRefs.current[globalIndex] = el
                    }}
                    src={config.crossSrc}
                    alt=""
                    aria-hidden="true"
                    decoding="async"
                    draggable={false}
                    onError={() => handleImgError(config.crossSrc)}
                    className="cf-mask-xs__item cf-mask-xs__item--small"
                    style={{
                      left: `${item.xPercent}%`,
                      top: `${item.yPercent}%`,
                      transform: 'translate(-50%, -50%) rotate(0deg)',
                    }}
                  />
                )
              })}
            </div>
          </>
        )}

        {renderHeading(
          config.topHeading,
          topWords,
          'top',
          topWrapRef,
          topWordRefs,
          topCrimsonRefs,
          initialState.topHeadingInProgress,
        )}

        {/* Layered 2.5D Sri Lankan Mask Rig */}
        <div
          ref={rigRef}
          className="cf-mask-rig"
          role="img"
          aria-label={config.rigAriaLabel}
          style={{
            opacity: initialState.rigOpacity,
            transform: `scale(${initialState.rigScale})`,
          }}
        >
          {/* Top & Bottom Nested Chevrons */}
          {!hiddenSrcs.has(config.chevrons.topSrc) && (
            <div
              ref={chevronTopRef}
              className="cf-mask-slice cf-mask-chevron cf-mask-chevron--top"
              style={{
                zIndex: config.chevrons.zIndex,
                opacity: initialState.chevronOpacity,
                transform: `translate3d(0, ${initialState.chevronTopYPercent}%, 0) scale(${initialState.chevronScale})`,
              }}
            >
              <img
                src={config.chevrons.topSrc}
                alt=""
                aria-hidden="true"
                decoding="async"
                draggable={false}
                onError={() => handleImgError(config.chevrons.topSrc)}
                className="cf-mask-img cf-mask-img--base"
              />
              <img
                ref={registerTintRef}
                src={config.chevrons.topSrc}
                alt=""
                aria-hidden="true"
                decoding="async"
                draggable={false}
                onError={() => handleImgError(config.chevrons.topSrc)}
                className="cf-mask-img cf-mask-img--tinted"
                style={{ opacity: initialState.tintOpacity }}
              />
            </div>
          )}

          {!hiddenSrcs.has(config.chevrons.bottomSrc) && (
            <div
              ref={chevronBottomRef}
              className="cf-mask-slice cf-mask-chevron cf-mask-chevron--bottom"
              style={{
                zIndex: config.chevrons.zIndex,
                opacity: initialState.chevronOpacity,
                transform: `translate3d(0, ${initialState.chevronBottomYPercent}%, 0) scale(${initialState.chevronScale})`,
              }}
            >
              <img
                src={config.chevrons.bottomSrc}
                alt=""
                aria-hidden="true"
                decoding="async"
                draggable={false}
                onError={() => handleImgError(config.chevrons.bottomSrc)}
                className="cf-mask-img cf-mask-img--base"
              />
              <img
                ref={registerTintRef}
                src={config.chevrons.bottomSrc}
                alt=""
                aria-hidden="true"
                decoding="async"
                draggable={false}
                onError={() => handleImgError(config.chevrons.bottomSrc)}
                className="cf-mask-img cf-mask-img--tinted"
                style={{ opacity: initialState.tintOpacity }}
              />
            </div>
          )}

          {/* Center Skull Core */}
          {!hiddenSrcs.has(config.centerLayer.src) && (
            <div
              ref={skullRef}
              className="cf-mask-slice cf-mask-skull"
              style={{
                zIndex: config.centerLayer.zIndex,
                opacity: initialState.centerOpacity,
                transform: `scale(${initialState.centerScale})`,
              }}
            >
              <img
                src={config.centerLayer.src}
                alt=""
                aria-hidden="true"
                decoding="async"
                draggable={false}
                onError={() => handleImgError(config.centerLayer.src)}
                className="cf-mask-img cf-mask-img--base"
              />
              <img
                ref={registerTintRef}
                src={config.centerLayer.src}
                alt=""
                aria-hidden="true"
                decoding="async"
                draggable={false}
                onError={() => handleImgError(config.centerLayer.src)}
                className="cf-mask-img cf-mask-img--tinted"
                style={{ opacity: initialState.tintOpacity }}
              />
            </div>
          )}

          {/* Symmetric 50/50 Runtime-Split Mask Layers */}
          {config.splitLayers.map((layer, idx) => {
            if (hiddenSrcs.has(layer.src)) return null
            const ls = initialState.layers[idx]
            const initialBevelAlpha = ls.leftBevelPx > 0.05 ? 1 : 0
            const bevelVars = { '--bevel-color': layer.bevelColor } as React.CSSProperties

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
                    ref={(el) => {
                      leftBevelRefs.current[idx] = el
                    }}
                    src={layer.src}
                    alt=""
                    aria-hidden="true"
                    decoding="async"
                    draggable={false}
                    onError={() => handleImgError(layer.src)}
                    className="cf-mask-img cf-mask-bevel"
                    style={{
                      ...bevelVars,
                      clipPath: 'inset(0 49.8% 0 0)',
                      opacity: initialBevelAlpha,
                      transform: `translate3d(${ls.leftBevelPx}px, 0, 0)`,
                    }}
                  />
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
                    ref={(el) => {
                      rightBevelRefs.current[idx] = el
                    }}
                    src={layer.src}
                    alt=""
                    aria-hidden="true"
                    decoding="async"
                    draggable={false}
                    onError={() => handleImgError(layer.src)}
                    className="cf-mask-img cf-mask-bevel"
                    style={{
                      ...bevelVars,
                      clipPath: 'inset(0 0 0 49.8%)',
                      opacity: initialBevelAlpha,
                      transform: `translate3d(${ls.rightBevelPx}px, 0, 0)`,
                    }}
                  />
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

        {renderHeading(
          config.bottomHeading,
          bottomWords,
          'bottom',
          bottomWrapRef,
          bottomWordRefs,
          bottomCrimsonRefs,
          initialState.bottomHeadingInProgress,
        )}
      </div>
    </section>
  )
}
