import gsap from 'gsap'
import { CustomEase } from 'gsap/CustomEase'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

let easesRegistered = false
let easeArchSnap: string | gsap.EaseFunction = 'none'
let easeMaskRecede: string | gsap.EaseFunction = 'none'
let easeApertureClear: string | gsap.EaseFunction = 'none'

function ensureCustomEases(): void {
  if (easesRegistered || typeof window === 'undefined') return
  gsap.registerPlugin(CustomEase, ScrollTrigger)
  // Architectural CustomEase curves for snap-in, optical recede, and aperture clearance
  easeArchSnap = CustomEase.create('cfArchSnap', 'M0,0 C0.19,1 0.22,1 1,1')
  easeMaskRecede = CustomEase.create('cfMaskRecede', 'M0,0 C0.65,0 0.15,1 1,1')
  easeApertureClear = CustomEase.create('cfApertureClear', 'M0,0 C0.12,0.8 0.2,1 1,1')
  easesRegistered = true
}

export const MASK_PHASE_END = 0.82
export const ROBOT_VIDEO_START = 0.32
export const ROBOT_VIDEO_END = 0.72
export const MOUTH_HANDOFF_START = 0.48
export const MOUTH_HANDOFF_END = 0.82

/**
 * Maps raw section scroll progress [0..1] onto the mask choreography [0..1] over
 * [0..maskPhaseEnd], reserving [maskPhaseEnd..1] as an interactive dwell window
 * where the settled CEYLONFORCE wordmark stays pinned on screen.
 */
export function mapRawScrollToMaskProgress(
  rawProgress: number,
  maskPhaseEnd = MASK_PHASE_END,
): number {
  if (!Number.isFinite(rawProgress) || rawProgress <= 0) return 0
  if (rawProgress >= maskPhaseEnd) return 1
  return rawProgress / Math.max(maskPhaseEnd, 0.001)
}

/**
 * Maps raw scroll progress [0..1] onto the robotic mask frame sequence [0..1],
 * opening its cheek plates and jaw as soon as the inner masks part.
 */
export function mapScrollToRobotVideoProgress(
  rawProgress: number,
  start = ROBOT_VIDEO_START,
  end = ROBOT_VIDEO_END,
): number {
  if (!Number.isFinite(rawProgress) || rawProgress <= start) return 0
  if (rawProgress >= end) return 1
  return (rawProgress - start) / Math.max(end - start, 0.001)
}

/**
 * Maps raw scroll progress onto the mouth-to-wordmark handoff timeline [0..1].
 */
export function mapMaskHandoffProgress(
  progress: number,
  handoffStart = MOUTH_HANDOFF_START,
  handoffEnd = MOUTH_HANDOFF_END,
): number {
  if (!Number.isFinite(progress) || progress <= handoffStart) return 0
  if (progress >= handoffEnd) return 1
  const span = Math.max(handoffEnd - handoffStart, 0.001)
  return (progress - handoffStart) / span
}

export interface MaskToLogoConfig {
  /** Scope element containing both the mask layer and MaskLogoOverlay */
  stageEl: HTMLElement
  /** Mask rig wrapper zooming through the mouth and receding into #000 negative space */
  maskEl: HTMLElement
  /** Root element of MaskLogoOverlay positioned behind the mask mouth portal */
  overlayEl: HTMLElement
  /** Normalized raw scroll threshold where CEYLONFORCE starts emerging inside the mouth */
  handoffStart?: number
  /** Normalized raw scroll threshold where CEYLONFORCE settles at full hero scale */
  handoffEnd?: number
  /** Optional reduced-motion flag */
  reducedMotion?: boolean
}

export interface MaskToLogoController {
  timeline: gsap.core.Timeline
  /**
   * Maps raw scroll progress [0..1] onto the mouth emergence & zoom-through timeline
   * with zero DOM reads or layout thrashing inside the scrub loop.
   */
  syncMaskProgress: (rawProgress: number) => void
  /** Cleanly reverts GSAP context and transient inline styles */
  destroy: () => void
}

export function createMaskToLogoTransition({
  stageEl,
  maskEl,
  overlayEl,
  handoffStart = MOUTH_HANDOFF_START,
  handoffEnd = MOUTH_HANDOFF_END,
  reducedMotion = false,
}: MaskToLogoConfig): MaskToLogoController {
  ensureCustomEases()

  let timeline!: gsap.core.Timeline
  let phase: 'idle' | 'active' | 'settled' = 'idle'
  let lastMapped = -1

  const ctx = gsap.context(() => {
    const axisEl = overlayEl.querySelector<HTMLElement>('.cf-logo-overlay__axis')
    const glyphs = gsap.utils.toArray<HTMLElement>('.cf-logo-overlay__glyph', overlayEl)
    const centerIndex = (glyphs.length - 1) / 2

    if (reducedMotion) {
      phase = 'settled'
      overlayEl.dataset.phase = 'settled'
      gsap.set(overlayEl, { clearProps: 'all' })
      gsap.set(glyphs, { clearProps: 'all' })
      if (axisEl) gsap.set(axisEl, { clearProps: 'all' })
      timeline = gsap.timeline({ paused: true })
      return
    }

    // Measure mouth vertical offset once at setup (frame_59 mouth center cy=0.674 -> +0.255 * rigSize)
    const rigFootprint = maskEl.querySelector<HTMLElement>('.cf-mask-intro')?.offsetHeight || 420
    const mouthOffsetY = Math.round(rigFootprint * 0.255)

    const promoteLayers = () => {
      if (phase === 'active') return
      phase = 'active'
      overlayEl.dataset.phase = 'active'
      // Promote strictly before motion begins to avoid permanent VRAM reservation
      gsap.set(maskEl, { willChange: 'transform, opacity, filter' })
      gsap.set(overlayEl, { visibility: 'visible', willChange: 'transform, opacity, filter' })
      gsap.set(glyphs, { willChange: 'transform, clip-path' })
      if (axisEl) gsap.set(axisEl, { willChange: 'transform, opacity' })
    }

    const releaseSettledLayers = () => {
      if (phase === 'settled') return
      phase = 'settled'
      overlayEl.dataset.phase = 'settled'
      // Clear transient inline styles once settled into CSS resting state
      gsap.set(overlayEl, { clearProps: 'all' })
      gsap.set(glyphs, { clearProps: 'all' })
      gsap.set(maskEl, { clearProps: 'will-change,filter' })
      if (axisEl) gsap.set(axisEl, { clearProps: 'all' })
    }

    const resetIdleLayers = () => {
      if (phase === 'idle') return
      phase = 'idle'
      overlayEl.dataset.phase = 'idle'
      gsap.set(maskEl, { clearProps: 'all' })
      gsap.set(overlayEl, { clearProps: 'will-change,filter' })
      gsap.set(glyphs, { clearProps: 'will-change' })
      if (axisEl) gsap.set(axisEl, { clearProps: 'will-change' })
    }

    timeline = gsap.timeline({
      paused: true,
      defaults: { force3D: true },
    })

    // Stage 1 (0.00s -> 0.55s): CEYLONFORCE materializes INSIDE the hollow opening mouth
    timeline
      .addLabel('mouthAppear', 0)
      .fromTo(
        overlayEl,
        {
          y: mouthOffsetY,
          scale: 0.13,
          opacity: 0,
          filter: 'blur(8px)',
        },
        {
          y: mouthOffsetY,
          scale: 0.21,
          opacity: 1,
          filter: 'blur(0px)',
          duration: 0.52,
          ease: easeApertureClear,
        },
        'mouthAppear',
      )
      .fromTo(
        glyphs,
        {
          yPercent: 110,
          x: (index: number) => (index - centerIndex) * 14,
          clipPath: 'inset(100% 0% 0% 0%)',
        },
        {
          yPercent: 0,
          x: 0,
          clipPath: 'inset(0% 0% 0% 0%)',
          duration: 0.56,
          ease: easeArchSnap,
          stagger: {
            each: 0.025,
            from: 'center',
          },
        },
        'mouthAppear+=0.04',
      )

    // Stage 2 (0.50s -> 1.38s): Zoom smoothly THROUGH the open mouth while mask dissolves outward
    timeline
      .addLabel('mouthZoom', 0.50)
      .fromTo(
        maskEl,
        { scale: 1, opacity: 1, filter: 'blur(0px)' },
        {
          scale: 3.6,
          opacity: 0,
          filter: 'blur(10px)',
          duration: 0.82,
          ease: easeMaskRecede,
        },
        'mouthZoom',
      )
      .to(
        overlayEl,
        {
          y: 0,
          scale: 1,
          opacity: 1,
          filter: 'blur(0px)',
          duration: 0.90,
          ease: easeArchSnap,
        },
        'mouthZoom+=0.04',
      )

    // Subtle central axis spine flash during the mouth-to-hero emergence
    if (axisEl) {
      timeline
        .fromTo(
          axisEl,
          { scaleY: 0, opacity: 0 },
          { scaleY: 1, opacity: 1, duration: 0.30, ease: easeArchSnap },
          'mouthZoom+=0.08',
        )
        .to(
          axisEl,
          { scaleY: 0, opacity: 0, duration: 0.36, ease: easeMaskRecede },
          '>-0.05',
        )
    }

    // Attach lifecycle helpers on timeline data for zero-allocation syncMaskProgress calls
    timeline.data = { promoteLayers, releaseSettledLayers, resetIdleLayers }
  }, stageEl)

  const syncMaskProgress = (rawProgress: number) => {
    if (reducedMotion) return
    const mapped = mapMaskHandoffProgress(rawProgress, handoffStart, handoffEnd)
    if (Math.abs(mapped - lastMapped) < 0.0005) return
    lastMapped = mapped

    const hooks = timeline.data as
      | {
          promoteLayers: () => void
          releaseSettledLayers: () => void
          resetIdleLayers: () => void
        }
      | undefined

    if (mapped <= 0) {
      timeline.progress(0)
      hooks?.resetIdleLayers()
      return
    }

    if (mapped >= 1) {
      timeline.progress(1)
      hooks?.releaseSettledLayers()
      return
    }

    hooks?.promoteLayers()
    timeline.progress(mapped)
  }

  return {
    timeline,
    syncMaskProgress,
    destroy: () => {
      ctx.revert()
    },
  }
}
