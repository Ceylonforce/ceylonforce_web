import type { ColorTintConfig, MaskSceneConfig } from '../data/maskScene.ts'

export interface ComputedSplitLayerState {
  id: string
  leftXPercent: number
  rightXPercent: number
  leftBevelPx: number
  rightBevelPx: number
  scale: number
  opacity: number
}

export interface MaskSceneFrameState {
  clampedProgress: number
  entranceProgress: number
  exitProgress: number
  rigOpacity: number
  backdropOpacity: number
  crossesOpacity: number
  hudOpacity: number
  topHeadingInProgress: number
  splitProgress: number
  innerRevealProgress: number
  chevronProgress: number
  chevronTopYPercent: number
  chevronBottomYPercent: number
  chevronScale: number
  chevronOpacity: number
  centerScale: number
  centerOpacity: number
  centerGlow: number
  bottomHeadingInProgress: number
  crimsonWipeProgress: number
  headingsOutProgress: number
  tintOpacity: number
  rigScale: number
  bevelOffsetPx: number
  parallaxLargeY: number
  parallaxSmallY: number
  layers: ComputedSplitLayerState[]
}

export interface CrossFieldItem {
  id: string
  layer: 'large' | 'small'
  xPercent: number
  yPercent: number
  maxRotationDeg: number
}

function normalizeZero(value: number): number {
  return value === 0 ? 0 : value
}

function lerp(start: number, end: number, t: number): number {
  if (t <= 0) return start
  if (t >= 1) return end
  return start + (end - start) * t
}

export function clamp01(value: number): number {
  if (!Number.isFinite(value) || value <= 0) return 0
  if (value >= 1) return 1
  return value
}

export function easeInOutCubic(t: number): number {
  const c = clamp01(t)
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2
}

function easeOutCubic(t: number): number {
  const c = clamp01(t)
  return 1 - Math.pow(1 - c, 3)
}

export function computeMaskSceneState(
  progress: number,
  config: MaskSceneConfig,
): MaskSceneFrameState {
  const o = clamp01(progress)

  // The mask rig owns the opening frame: visible at rest, load intro handles reveal
  const entranceProgress = easeOutCubic(clamp01(o / 0.12))
  const exitProgress = easeInOutCubic(clamp01((o - 0.9) / 0.1))
  const rigOpacity = 1 - exitProgress
  const backdropOpacity = 1 - exitProgress
  const crossesOpacity = easeOutCubic(clamp01((o - 0.02) / 0.1)) * (1 - exitProgress)
  const hudOpacity = 1 - clamp01((o - 0.02) / 0.1)

  const topHeadingInProgress = clamp01((o - 0.05) / 0.13)
  const splitProgress = easeInOutCubic(clamp01((o - 0.2) / 0.36))
  const innerRevealProgress = easeOutCubic(clamp01((o - 0.2) / 0.1))
  const bevelProgress = easeOutCubic(clamp01((o - 0.2) / 0.18))
  const bevelOffsetPx = normalizeZero(config.maxBevelPx * bevelProgress)

  const chevronProgress = easeOutCubic(clamp01((o - 0.26) / 0.28))
  const chevronTopYPercent = normalizeZero(-config.chevrons.offsetYPercent * chevronProgress)
  const chevronBottomYPercent = normalizeZero(config.chevrons.offsetYPercent * chevronProgress)
  const chevronScale = lerp(config.chevrons.closedScale, 1, chevronProgress)
  const chevronOpacity = clamp01((o - 0.26) / 0.14) * (1 - exitProgress)

  const centerScale = lerp(config.centerLayer.closedScale, 1, innerRevealProgress)
  const centerOpacity = innerRevealProgress
  const centerGlow = easeOutCubic(clamp01((o - 0.66) / 0.2))

  const bottomHeadingInProgress = clamp01((o - 0.46) / 0.1)
  const crimsonWipeProgress = clamp01((o - 0.52) / 0.12)
  const headingsOutProgress = clamp01((o - 0.66) / 0.12)

  const endPhase = easeInOutCubic(clamp01((o - 0.62) / 0.26))
  const tintOpacity = endPhase
  const rigScale =
    (o < 0.12 ? lerp(0.9, 1, entranceProgress) : lerp(1, config.maxRigScale, endPhase)) *
    (1 + 0.3 * exitProgress)

  const parallaxLargeY = normalizeZero(-220 * o)
  const parallaxSmallY = normalizeZero(-90 * o)

  const layers: ComputedSplitLayerState[] = config.splitLayers.map((layer) => {
    const leftXPercent = normalizeZero(-layer.splitXPercent * splitProgress)
    const rightXPercent = normalizeZero(layer.splitXPercent * splitProgress)
    const scale = layer.hideWhenClosed
      ? lerp(layer.closedScale, 1, innerRevealProgress)
      : lerp(layer.closedScale, 1, splitProgress)
    const opacity = layer.hideWhenClosed ? innerRevealProgress : 1

    return {
      id: layer.id,
      leftXPercent,
      rightXPercent,
      leftBevelPx: bevelOffsetPx,
      rightBevelPx: normalizeZero(-bevelOffsetPx),
      scale,
      opacity,
    }
  })

  return {
    clampedProgress: o,
    entranceProgress,
    exitProgress,
    rigOpacity,
    backdropOpacity,
    crossesOpacity,
    hudOpacity,
    topHeadingInProgress,
    splitProgress,
    innerRevealProgress,
    chevronProgress,
    chevronTopYPercent,
    chevronBottomYPercent,
    chevronScale,
    chevronOpacity,
    centerScale,
    centerOpacity,
    centerGlow,
    bottomHeadingInProgress,
    crimsonWipeProgress,
    headingsOutProgress,
    tintOpacity,
    rigScale,
    bevelOffsetPx,
    parallaxLargeY,
    parallaxSmallY,
    layers,
  }
}

function halton(index: number, base: number): number {
  let result = 0
  let f = 1 / base
  let i = index
  while (i > 0) {
    result += f * (i % base)
    i = Math.floor(i / base)
    f /= base
  }
  return result
}

export function generateCrossField(
  largeCount: number,
  smallCount: number,
  allowCenter = false,
): CrossFieldItem[] {
  const total = Math.max(0, Math.floor(largeCount)) + Math.max(0, Math.floor(smallCount))
  const items: CrossFieldItem[] = []
  let candidateIndex = 1

  while (items.length < total && candidateIndex < 5000) {
    const hx = halton(candidateIndex, 2)
    const hy = halton(candidateIndex, 3)
    candidateIndex += 1

    const xPercent = Number((2 + hx * 96).toFixed(2))
    const yPercent = Number((3 + hy * 94).toFixed(2))

    // Keep central mask & headline showcase corridor clear when requested
    if (!allowCenter && xPercent >= 28 && xPercent <= 72 && yPercent >= 20 && yPercent <= 80) {
      continue
    }

    const idx = items.length
    const isLarge = idx < largeCount
    const parity = idx % 2 === 0 ? 1 : -1

    items.push({
      id: isLarge ? `cross-lg-${idx}` : `cross-sm-${idx - largeCount}`,
      layer: isLarge ? 'large' : 'small',
      xPercent,
      yPercent,
      maxRotationDeg: isLarge ? 90 * parity : 160 * parity,
    })
  }

  return items
}

export function formatColorMatrixValues(tint: ColorTintConfig): string {
  const r = tint.rGain.toFixed(3)
  const g = tint.gGain.toFixed(3)
  const b = tint.bGain.toFixed(3)
  return `${r} 0 0 0 0  0 ${g} 0 0 0  0 0 ${b} 0 0  0 0 0 1 0`
}

export function computeInitialMaskSceneState(
  config: MaskSceneConfig,
  reduced: boolean,
): MaskSceneFrameState {
  if (!reduced) {
    return computeMaskSceneState(0, config)
  }
  const base = computeMaskSceneState(0.58, config)
  return {
    ...base,
    clampedProgress: 0,
    entranceProgress: 1,
    exitProgress: 0,
    rigOpacity: 1,
    backdropOpacity: 1,
    crossesOpacity: 1,
    hudOpacity: 0,
    parallaxLargeY: 0,
    parallaxSmallY: 0,
    topHeadingInProgress: 1,
    bottomHeadingInProgress: 1,
    crimsonWipeProgress: 0.45,
    headingsOutProgress: 0,
    centerGlow: 0.45,
    tintOpacity: 0.35,
    rigScale: 1,
  }
}

export interface GsapScrubLike {
  to(
    target: { progress: number },
    vars: Record<string, unknown>,
  ): { scrollTrigger?: { progress?: number } | null }
}

export function bindMaskScrollScrub(
  gsapInstance: GsapScrubLike,
  outer: HTMLElement,
  config: MaskSceneConfig,
  onProgress: (progress: number) => void,
): void {
  const playhead = { progress: 0 }
  const tween = gsapInstance.to(playhead, {
    progress: 1,
    ease: 'none',
    onUpdate: () => {
      onProgress(playhead.progress)
    },
    scrollTrigger: {
      trigger: outer,
      start: 'top top',
      end: 'bottom bottom',
      scrub: config.scrubSeconds > 0 ? config.scrubSeconds : true,
      invalidateOnRefresh: true,
    },
  })
  const initialProgress = tween.scrollTrigger?.progress ?? 0
  playhead.progress = initialProgress
  onProgress(initialProgress)
}
