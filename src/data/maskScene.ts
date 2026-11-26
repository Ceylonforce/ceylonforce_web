export interface SplitLayerConfig {
  id: string
  src: string
  label: string
  zIndex: number
  splitXPercent: number
  bevelColor: string
  closedScale: number
  hideWhenClosed: boolean
}

export interface CenterLayerConfig {
  id: string
  src: string
  label: string
  zIndex: number
  closedScale: number
}

export interface ChevronPairConfig {
  topSrc: string
  bottomSrc: string
  zIndex: number
  offsetYPercent: number
  closedScale: number
}

export interface ColorTintConfig {
  rGain: number
  gGain: number
  bGain: number
}

export interface MaskSceneConfig {
  scrollHeightVh: number
  scrubSeconds: number
  topHeading: string
  bottomHeading: string
  rigAriaLabel: string
  crimsonHex: string
  maxRigScale: number
  maxBevelPx: number
  parallaxLargeCount: number
  parallaxSmallCount: number
  crossSrc: string
  tint: ColorTintConfig
  splitLayers: SplitLayerConfig[]
  centerLayer: CenterLayerConfig
  chevrons: ChevronPairConfig
}

export interface MaskScrollSceneProps {
  config?: MaskSceneConfig
  forceReducedMotion?: boolean
  initialHiddenSrcs?: readonly string[]
}

export const maskSceneConfig: MaskSceneConfig = {
  scrollHeightVh: 340,
  scrubSeconds: 1.15,
  topHeading: '',
  bottomHeading: '',
  rigAriaLabel:
    'Layered traditional Sri Lankan Gini Raksha, Gurulu Raksha, Sanni, and Yaksha masks splitting open in monochrome relief',
  crimsonHex: '#ffffff',
  maxRigScale: 1.18,
  maxBevelPx: 6,
  parallaxLargeCount: 12,
  parallaxSmallCount: 12,
  crossSrc: '/masks/cross-mark.svg',
  tint: {
    rGain: 1.28,
    gGain: 1.28,
    bGain: 1.32,
  },
  splitLayers: [
    {
      id: 'raksha-outer',
      src: '/masks/raksha-outer.webp',
      label: 'Traditional Sri Lankan Gini Raksha outer mask',
      zIndex: 5,
      splitXPercent: 81,
      bevelColor: '#2a2a2a',
      closedScale: 1.0,
      hideWhenClosed: false,
    },
    {
      id: 'gurulu-inner',
      src: '/masks/gurulu-inner.webp',
      label: 'Traditional Sri Lankan Gurulu Raksha mask',
      zIndex: 4,
      splitXPercent: 46,
      bevelColor: '#1f1f1f',
      closedScale: 0.82,
      hideWhenClosed: true,
    },
    {
      id: 'sanni-grin',
      src: '/masks/sanni-grin.webp',
      label: 'Traditional Sri Lankan grinning Sanni mask',
      zIndex: 3,
      splitXPercent: 22,
      bevelColor: '#171717',
      closedScale: 0.82,
      hideWhenClosed: true,
    },
  ],
  centerLayer: {
    id: 'yaksha-center',
    src: '/masks/yaksha-center.webp',
    label: 'Traditional Sri Lankan flame-browed Yaksha mask',
    zIndex: 2,
    closedScale: 0.82,
  },
  chevrons: {
    topSrc: '/masks/chevrons-top.svg',
    bottomSrc: '/masks/chevrons-bottom.svg',
    zIndex: 1,
    offsetYPercent: 54,
    closedScale: 0.6,
  },
}

export function splitHeadlineWords(text: string): string[] {
  return text.trim().split(/\s+/).filter(Boolean)
}

export function validateMaskSceneConfig(config: MaskSceneConfig): string[] {
  const errors: string[] = []

  if (!Number.isFinite(config.scrollHeightVh) || config.scrollHeightVh < 120) {
    errors.push('scrollHeightVh must be at least 120')
  }

  if (!Array.isArray(config.splitLayers) || config.splitLayers.length === 0) {
    errors.push('splitLayers must contain at least one layer')
  }

  const seenIds = new Set<string>()
  const seenSrcs = new Set<string>()

  for (const layer of config.splitLayers) {
    if (!layer.id.trim()) {
      errors.push('splitLayer id must be non-empty')
    } else if (seenIds.has(layer.id)) {
      errors.push(`duplicate splitLayer id: ${layer.id}`)
    } else {
      seenIds.add(layer.id)
    }

    if (!layer.src.trim()) {
      errors.push(`splitLayer ${layer.id || '(unnamed)'} src must be non-empty`)
    } else if (seenSrcs.has(layer.src)) {
      errors.push(`duplicate splitLayer src: ${layer.src}`)
    } else {
      seenSrcs.add(layer.src)
    }

    if (!Number.isFinite(layer.splitXPercent) || layer.splitXPercent <= 0) {
      errors.push(`splitLayer ${layer.id || '(unnamed)'} splitXPercent must be > 0`)
    }

    if (!Number.isFinite(layer.closedScale) || layer.closedScale <= 0 || layer.closedScale > 1) {
      errors.push(`splitLayer ${layer.id || '(unnamed)'} closedScale must be in (0, 1]`)
    }
  }

  if (!config.centerLayer.id.trim() || !config.centerLayer.src.trim()) {
    errors.push('centerLayer id and src must be non-empty')
  }
  if (
    !Number.isFinite(config.centerLayer.closedScale) ||
    config.centerLayer.closedScale <= 0 ||
    config.centerLayer.closedScale > 1
  ) {
    errors.push('centerLayer closedScale must be in (0, 1]')
  }

  if (!config.chevrons.topSrc.trim() || !config.chevrons.bottomSrc.trim()) {
    errors.push('chevrons topSrc and bottomSrc must be non-empty')
  }

  return errors
}
