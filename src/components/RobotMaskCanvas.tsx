import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react'
import gsap from 'gsap'
import { CustomEase } from 'gsap/CustomEase'

export const ROBOT_FRAME_COUNT = 60
export const ROBOT_FRAME_WIDTH = 450
export const ROBOT_FRAME_HEIGHT = 800

export function getRobotFrameUrl(index: number): string {
  const clamped = Math.max(0, Math.min(ROBOT_FRAME_COUNT - 1, Math.round(index)))
  return `/masks/robot-frames/frame_${String(clamped).padStart(2, '0')}.webp`
}

export interface RobotMaskCanvasHandle {
  /** Sets target normalized video progress [0..1] with GSAP smoothed cross-frame blending */
  setProgress: (progress: number, immediate?: boolean) => void
}

export interface RobotMaskCanvasProps {
  className?: string
  initialProgress?: number
  reducedMotion?: boolean
}

let blendEaseRegistered = false
let frameBlendEase: string | gsap.EaseFunction = 'none'

function ensureBlendEase(): void {
  if (blendEaseRegistered || typeof window === 'undefined') return
  gsap.registerPlugin(CustomEase)
  frameBlendEase = CustomEase.create('cfRobotFrameScrub', 'M0,0 C0.16,1 0.3,1 1,1')
  blendEaseRegistered = true
}

export const RobotMaskCanvas = forwardRef<RobotMaskCanvasHandle, RobotMaskCanvasProps>(
  function RobotMaskCanvas(
    { className, initialProgress = 0, reducedMotion = false },
    forwardedRef,
  ) {
    const canvasRef = useRef<HTMLCanvasElement | null>(null)
    const framesRef = useRef<(HTMLImageElement | null)[]>(
      Array.from({ length: ROBOT_FRAME_COUNT }, () => null),
    )
    const playheadRef = useRef({ frame: initialProgress * (ROBOT_FRAME_COUNT - 1) })
    const tweenRef = useRef<gsap.core.Tween | null>(null)
    const lastDrawnRef = useRef(-1)

    const findNearestLoaded = (targetIdx: number): HTMLImageElement | null => {
      const frames = framesRef.current
      if (frames[targetIdx]) return frames[targetIdx]
      for (let offset = 1; offset < ROBOT_FRAME_COUNT; offset++) {
        const down = targetIdx - offset
        if (down >= 0 && frames[down]) return frames[down]
        const up = targetIdx + offset
        if (up < ROBOT_FRAME_COUNT && frames[up]) return frames[up]
      }
      return null
    }

    const drawBlendedFrame = (frameFloat: number, force = false) => {
      const canvas = canvasRef.current
      if (!canvas) return
      const clamped = Math.max(0, Math.min(ROBOT_FRAME_COUNT - 1, frameFloat))
      if (!force && Math.abs(clamped - lastDrawnRef.current) < 0.002) return

      const ctx = canvas.getContext('2d')
      if (!ctx) return

      const idxA = Math.floor(clamped)
      const idxB = Math.min(ROBOT_FRAME_COUNT - 1, idxA + 1)
      const frac = clamped - idxA

      const imgA = findNearestLoaded(idxA)
      const imgB = idxB !== idxA ? findNearestLoaded(idxB) : null
      if (!imgA && !imgB) return

      lastDrawnRef.current = clamped
      ctx.clearRect(0, 0, ROBOT_FRAME_WIDTH, ROBOT_FRAME_HEIGHT)

      if (!imgB || imgA === imgB || frac <= 0.02) {
        if (imgA) {
          ctx.globalAlpha = 1
          ctx.drawImage(imgA, 0, 0, ROBOT_FRAME_WIDTH, ROBOT_FRAME_HEIGHT)
        }
        return
      }

      if (frac >= 0.98) {
        ctx.globalAlpha = 1
        ctx.drawImage(imgB, 0, 0, ROBOT_FRAME_WIDTH, ROBOT_FRAME_HEIGHT)
        return
      }

      // Smooth dual-frame cross-dissolve for fluid scroll interpolation between frames
      const smoothFrac = frac * frac * (3 - 2 * frac)
      if (imgA) {
        ctx.globalAlpha = 1 - smoothFrac * smoothFrac * 0.45
        ctx.drawImage(imgA, 0, 0, ROBOT_FRAME_WIDTH, ROBOT_FRAME_HEIGHT)
      }
      ctx.globalAlpha = smoothFrac
      ctx.drawImage(imgB, 0, 0, ROBOT_FRAME_WIDTH, ROBOT_FRAME_HEIGHT)
      ctx.globalAlpha = 1
    }

    useImperativeHandle(
      forwardedRef,
      () => ({
        setProgress: (progress: number, immediate = false) => {
          const clamped = Number.isFinite(progress) ? Math.max(0, Math.min(1, progress)) : 0
          const targetFrame = clamped * (ROBOT_FRAME_COUNT - 1)

          if (immediate || reducedMotion || typeof window === 'undefined') {
            tweenRef.current?.kill()
            tweenRef.current = null
            playheadRef.current.frame = targetFrame
            drawBlendedFrame(targetFrame)
            return
          }

          ensureBlendEase()
          tweenRef.current?.kill()
          tweenRef.current = gsap.to(playheadRef.current, {
            frame: targetFrame,
            duration: 0.24,
            ease: frameBlendEase,
            overwrite: true,
            onUpdate: () => {
              drawBlendedFrame(playheadRef.current.frame)
            },
          })
        },
      }),
      [reducedMotion],
    )

    useEffect(() => {
      if (typeof window === 'undefined') return
      let cancelled = false

      // Priority order: endpoints first, then coarse stride, then remaining frames
      const order: number[] = []
      const seen = new Set<number>()
      const push = (idx: number) => {
        if (idx >= 0 && idx < ROBOT_FRAME_COUNT && !seen.has(idx)) {
          seen.add(idx)
          order.push(idx)
        }
      }

      push(0)
      push(ROBOT_FRAME_COUNT - 1)
      for (let i = 0; i < ROBOT_FRAME_COUNT; i += 4) push(i)
      for (let i = 0; i < ROBOT_FRAME_COUNT; i += 2) push(i)
      for (let i = 0; i < ROBOT_FRAME_COUNT; i++) push(i)

      const loadOne = (idx: number) => {
        const img = new Image()
        img.decoding = 'async'
        img.onload = () => {
          if (cancelled) return
          framesRef.current[idx] = img
          // Redraw immediately if the current playhead is near this frame
          if (Math.abs(playheadRef.current.frame - idx) <= 2 || lastDrawnRef.current < 0) {
            drawBlendedFrame(playheadRef.current.frame, true)
          }
        }
        img.src = getRobotFrameUrl(idx)
      }

      // Kick off loading in clean batches to keep main thread responsive
      for (const idx of order) {
        loadOne(idx)
      }

      return () => {
        cancelled = true
        tweenRef.current?.kill()
        tweenRef.current = null
      }
    }, [])

    return (
      <canvas
        ref={canvasRef}
        width={ROBOT_FRAME_WIDTH}
        height={ROBOT_FRAME_HEIGHT}
        className={className ? `cf-mask-robot-canvas ${className}` : 'cf-mask-robot-canvas'}
        aria-hidden="true"
      />
    )
  },
)
