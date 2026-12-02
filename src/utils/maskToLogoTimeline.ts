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

export const MASK_PHASE_END = 0.78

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

export function mapMaskHandoffProgress(maskProgress: number, handoffStart = 0.82): number {
  if (!Number.isFinite(maskProgress) || maskProgress <= handoffStart) return 0
  if (maskProgress >= 1) return 1
  const span = Math.max(1 - handoffStart, 0.001)
  return (maskProgress - handoffStart) / span
}

export interface MaskToLogoConfig {
  /** Scope element containing both the mask layer and MaskLogoOverlay */
  stageEl: HTMLElement
  /** Mask rig wrapper receding into dark negative space */
  maskEl: HTMLElement
  /** Root element of MaskLogoOverlay */
  overlayEl: HTMLElement
  /** Normalized progress threshold where the handoff begins (default 0.82 -> final 18%) */
  handoffStart?: number
  /** Optional reduced-motion flag */
  reducedMotion?: boolean
}

export interface MaskToLogoController {
  timeline: gsap.core.Timeline
  /**
   * Maps normalized mask scroll/canvas progress [0..1] directly onto the handoff timeline
   * over [handoffStart..1] with zero DOM reads or layout thrashing.
   */
  syncMaskProgress: (maskProgress: number) => void
  /** Cleanly reverts GSAP context and transient inline styles */
  destroy: () => void
}

export function createMaskToLogoTransition({
  stageEl,
  maskEl,
  overlayEl,
  handoffStart = 0.82,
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

    // 1. Mask recede (0.00s -> 0.85s): optical depth-push into dark #000 negative space
    timeline
      .addLabel('maskRecede', 0)
      .fromTo(
        maskEl,
        { scale: 1, opacity: 1, filter: 'blur(0px)' },
        {
          scale: 1.14,
          opacity: 0,
          filter: 'blur(10px)',
          duration: 0.85,
          ease: easeMaskRecede,
        },
        'maskRecede',
      )

    // 2. Central axis pulse (-=0.52s overlap): bridges mask vertical spine to wordmark center
    if (axisEl) {
      timeline
        .fromTo(
          axisEl,
          { scaleY: 0, opacity: 0 },
          { scaleY: 1, opacity: 1, duration: 0.34, ease: easeArchSnap },
          '-=0.52',
        )
        .to(
          axisEl,
          { scaleY: 0, opacity: 0, duration: 0.38, ease: easeMaskRecede },
          '>-0.06',
        )
    }

    // 3. Logo optical emergence (-=0.45s overlap with mask dissolve): pulls out of #000 void
    timeline
      .addLabel('logoReveal', 'maskRecede+=0.40')
      .fromTo(
        overlayEl,
        {
          scale: 0.93,
          opacity: 0,
          filter: 'blur(12px)',
        },
        {
          scale: 1,
          opacity: 1,
          filter: 'blur(0px)',
          duration: 0.92,
          ease: easeApertureClear,
        },
        'logoReveal',
      )

    // 4. Symmetric center-out glyph reveal (0.025s stagger):
    //    - Tight vertical clip-path wipe + sub-pixel yPercent rise
    //    - GPU-composited optical tracking compression via symmetric X-pull (zero layout reflow)
    timeline.fromTo(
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
        duration: 0.98,
        ease: easeArchSnap,
        stagger: {
          each: 0.025,
          from: 'center',
        },
      },
      'logoReveal+=0.06',
    )

    // Attach lifecycle helpers on timeline data for zero-allocation syncMaskProgress calls
    timeline.data = { promoteLayers, releaseSettledLayers, resetIdleLayers }
  }, stageEl)

  const syncMaskProgress = (maskProgress: number) => {
    if (reducedMotion) return
    const mapped = mapMaskHandoffProgress(maskProgress, handoffStart)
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
