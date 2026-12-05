export type GpuTier = 0 | 1 | 2 | 3

export interface DeviceCapabilityProfile {
  tier: GpuTier
  isTouch: boolean
  maxDpr: number
  enableBloom: boolean
  enableExtraTerrain: boolean
  particleCount: number
  rendererLabel: string
}

const LOW_END_GPU_RE =
  /swiftshader|llvmpipe|software|mali-4|mali-t|adreno\s*\(tm\)\s*[345]\d\d|powervr|intel.*hd\s*(4000|4400|5000|520|530)|uhd\s*600/i

const HIGH_END_GPU_RE =
  /apple\s*m[1-9]|apple\s*gpu|rtx\s*[2-5]\d\d\d|rx\s*[6-9]\d\d\d|radeon\s*pro|geforce\s*gtx\s*1[06]\d\d|adreno\s*\(tm\)\s*[78]\d\d|a1[5-9]|mali-g7[1-9]/i

export function classifyGpuTier(params: {
  rendererLabel?: string
  isTouch?: boolean
  hardwareConcurrency?: number
  deviceMemory?: number
  maxTextureSize?: number
}): GpuTier {
  const {
    rendererLabel = '',
    isTouch = false,
    hardwareConcurrency = 4,
    deviceMemory = 4,
    maxTextureSize = 8192,
  } = params

  if (maxTextureSize <= 2048 || LOW_END_GPU_RE.test(rendererLabel)) {
    return 0
  }

  if (HIGH_END_GPU_RE.test(rendererLabel) && deviceMemory >= 4) {
    return isTouch ? 2 : 3
  }

  if (isTouch) {
    return hardwareConcurrency >= 6 && deviceMemory >= 4 ? 2 : 1
  }

  if (hardwareConcurrency >= 8 && deviceMemory >= 8) {
    return 3
  }
  if (hardwareConcurrency >= 4 && deviceMemory >= 4) {
    return 2
  }
  return 1
}

export function buildCapabilityProfile(
  tier: GpuTier,
  isTouch: boolean,
  rendererLabel = '',
): DeviceCapabilityProfile {
  return {
    tier,
    isTouch,
    // Hatom blueprint rule: cap DPR at 1.0x for tier <= 1 and 1.4x max for tier > 1
    maxDpr: tier <= 1 ? 1.0 : 1.4,
    // Disable bloom completely on tier <= 1
    enableBloom: tier > 1,
    // Hide extra perimeter mountain/crystal layers on tier 0
    enableExtraTerrain: tier > 0,
    particleCount: tier === 0 ? 120 : tier === 1 ? 200 : tier === 2 ? 360 : 520,
    rendererLabel,
  }
}

export function detectDeviceCapabilities(gl?: WebGLRenderingContext | WebGL2RenderingContext | null): DeviceCapabilityProfile {
  if (typeof window === 'undefined') {
    return buildCapabilityProfile(2, false, 'ssr')
  }

  const isTouch =
    'ontouchstart' in document.documentElement ||
    window.matchMedia('(pointer: coarse)').matches

  let rendererLabel = ''
  let maxTextureSize = 8192

  try {
    const context =
      gl ??
      (() => {
        const canvas = document.createElement('canvas')
        return (
          canvas.getContext('webgl2', { powerPreference: 'high-performance' }) ||
          canvas.getContext('webgl', { powerPreference: 'high-performance' })
        )
      })()

    if (context) {
      maxTextureSize = Number(context.getParameter(context.MAX_TEXTURE_SIZE)) || 8192
      const debugExt = context.getExtension('WEBGL_debug_renderer_info')
      if (debugExt) {
        rendererLabel = String(context.getParameter(debugExt.UNMASKED_RENDERER_WEBGL) || '')
      } else {
        rendererLabel = String(context.getParameter(context.RENDERER) || '')
      }
    }
  } catch {
    rendererLabel = ''
  }

  const nav = navigator as Navigator & { deviceMemory?: number }
  const tier = classifyGpuTier({
    rendererLabel,
    isTouch,
    hardwareConcurrency: navigator.hardwareConcurrency || 4,
    deviceMemory: nav.deviceMemory || 4,
    maxTextureSize,
  })

  return buildCapabilityProfile(tier, isTouch, rendererLabel)
}
