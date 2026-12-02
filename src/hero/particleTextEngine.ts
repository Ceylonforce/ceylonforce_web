import { HERO_CONFIG, type HeroConfig } from './heroConfig.ts'

export interface ParticleTextBuffers {
  count: number
  origins: Float32Array
  positions: Float32Array
  velocities: Float32Array
  displacements: Float32Array
  alphas: Float32Array
  seeds: Float32Array
}

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v
}

function pseudoRandom(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453
  return x - Math.floor(x)
}

/**
 * Rasterizes the configured hero word onto a high-DPI offscreen 2D canvas,
 * detects perimeter pixels for organic edge erosion, and samples 18k–35k particles.
 */
export function sampleParticleText(
  viewportWidth: number,
  viewportHeight: number,
  config: HeroConfig = HERO_CONFIG,
): ParticleTextBuffers {
  const width = Math.max(Math.round(viewportWidth), 320)
  const height = Math.max(Math.round(viewportHeight), 320)

  const offscreen = document.createElement('canvas')
  offscreen.width = width
  offscreen.height = height
  const ctx = offscreen.getContext('2d', { willReadFrequently: true })!

  ctx.clearRect(0, 0, width, height)
  ctx.fillStyle = '#ffffff'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'

  const extendedCtx = ctx as CanvasRenderingContext2D & { letterSpacing?: string }
  if ('letterSpacing' in extendedCtx) {
    extendedCtx.letterSpacing = `${config.LETTER_SPACING_EM}em`
  }

  // Fit font size dynamically so the wordmark spans ~82% of viewport width
  const targetWidth = width * config.WIDTH_COVERAGE
  let fontSize = Math.min(width * 0.22, height * 0.42)
  ctx.font = `${config.FONT_WEIGHT} ${fontSize}px ${config.FONT_FAMILY}`

  const measured = ctx.measureText(config.TEXT).width
  if (measured > 0) {
    fontSize *= targetWidth / measured
  }
  fontSize = clamp(fontSize, 28, height * 0.46)
  ctx.font = `${config.FONT_WEIGHT} ${fontSize}px ${config.FONT_FAMILY}`

  const centerX = width * 0.5
  const centerY = height * 0.5
  ctx.fillText(config.TEXT, centerX, centerY)

  // Restrict ImageData scan to the vertical band containing the wordmark
  const bandHalf = Math.ceil(fontSize * 0.85)
  const yStart = Math.max(1, Math.floor(centerY - bandHalf))
  const yEnd = Math.min(height - 2, Math.ceil(centerY + bandHalf))
  const bandHeight = Math.max(1, yEnd - yStart + 1)

  const imgData = ctx.getImageData(0, yStart, width, bandHeight).data

  const alphaThreshold = 90
  const rawX: number[] = []
  const rawY: number[] = []
  const rawEdge: number[] = []

  for (let ly = 1; ly < bandHeight - 1; ly++) {
    const rowOffset = ly * width * 4
    for (let x = 1; x < width - 1; x++) {
      const idx = rowOffset + x * 4 + 3
      const a = imgData[idx]
      if (a < alphaThreshold) continue

      // Check 4-neighbor alpha to identify naturally eroded perimeter pixels
      const aLeft = imgData[idx - 4]
      const aRight = imgData[idx + 4]
      const aUp = imgData[idx - width * 4]
      const aDown = imgData[idx + width * 4]
      const isEdge =
        aLeft < 180 || aRight < 180 || aUp < 180 || aDown < 180 || a < 210 ? 1 : 0

      rawX.push(x)
      rawY.push(yStart + ly)
      rawEdge.push(isEdge)
    }
  }

  const areaTarget = Math.round(
    (width * height) / config.PARTICLE_DENSITY.pixelsPerParticle,
  )
  const targetCount = clamp(
    areaTarget,
    config.PARTICLE_DENSITY.minParticles,
    config.PARTICLE_DENSITY.maxParticles,
  )

  const totalCandidates = rawX.length
  if (totalCandidates === 0) {
    return {
      count: 0,
      origins: new Float32Array(0),
      positions: new Float32Array(0),
      velocities: new Float32Array(0),
      displacements: new Float32Array(0),
      alphas: new Float32Array(0),
      seeds: new Float32Array(0),
    }
  }

  const count = targetCount
  const origins = new Float32Array(count * 3)
  const positions = new Float32Array(count * 3)
  const velocities = new Float32Array(count * 2)
  const displacements = new Float32Array(count)
  const alphas = new Float32Array(count)
  const seeds = new Float32Array(count)

  // Uniform deterministic sampling across all glyph pixels
  const stride = totalCandidates / count
  for (let i = 0; i < count; i++) {
    const srcIdx = Math.min(totalCandidates - 1, Math.floor(i * stride))
    const isEdge = rawEdge[srcIdx] === 1
    const r1 = pseudoRandom(i * 1.13 + 0.1)
    const r2 = pseudoRandom(i * 2.37 + 0.7)
    const r3 = pseudoRandom(i * 3.71 + 1.9)

    // Edge erosion: +/-1.5px jitter & reduced opacity on perimeter pixels
    const jitterScale = isEdge ? 3.0 : 0.7
    const ox = rawX[srcIdx] + (r1 - 0.5) * jitterScale
    const oy = rawY[srcIdx] + (r2 - 0.5) * jitterScale

    const i3 = i * 3
    origins[i3] = ox
    origins[i3 + 1] = oy
    origins[i3 + 2] = 0

    positions[i3] = ox
    positions[i3 + 1] = oy
    positions[i3 + 2] = 0

    alphas[i] = isEdge ? 0.38 + r3 * 0.38 : 0.78 + r3 * 0.22
    seeds[i] = r3
  }

  return {
    count,
    origins,
    positions,
    velocities,
    displacements,
    alphas,
    seeds,
  }
}

/**
 * Advances spring-damper + curl-turbulence particle physics for one frame.
 */
export function stepParticlePhysics(
  buffers: ParticleTextBuffers,
  mouseX: number,
  mouseY: number,
  mouseVx: number,
  mouseVy: number,
  mouseActive: boolean,
  dtSeconds: number,
  config: HeroConfig = HERO_CONFIG,
): void {
  const { count, origins, positions, velocities, displacements, seeds } = buffers
  if (count === 0) return

  const dt60 = Math.min(dtSeconds, 0.033) * 60
  const radius = config.MOUSE_RADIUS
  const radiusSq = radius * radius
  const repulsion = config.REPULSION_STRENGTH
  const wake = config.WAKE_STRENGTH
  const curl = config.CURL_TURBULENCE
  const stiffness = config.SPRING_STIFFNESS
  const damping = Math.pow(config.DAMPING, dt60)

  for (let i = 0; i < count; i++) {
    const i2 = i * 2
    const i3 = i * 3

    let px = positions[i3]
    let py = positions[i3 + 1]
    const ox = origins[i3]
    const oy = origins[i3 + 1]
    let vx = velocities[i2]
    let vy = velocities[i2 + 1]

    if (mouseActive) {
      const dx = px - mouseX
      const dy = py - mouseY
      const distSq = dx * dx + dy * dy

      if (distSq < radiusSq && distSq > 0.0001) {
        const dist = Math.sqrt(distSq)
        const dirX = dx / dist
        const dirY = dy / dist
        const ratio = 1 - dist / radius
        const falloff = ratio * ratio

        // Radial repulsion + directional cursor wake + rotational curl swirl
        const curlSign = seeds[i] > 0.5 ? 1 : -1
        const curlScale = curl * (0.45 + seeds[i] * 0.8) * curlSign

        vx +=
          (dirX * repulsion * falloff +
            mouseVx * wake * falloff +
            -dirY * curlScale * falloff) *
          dt60
        vy +=
          (dirY * repulsion * falloff +
            mouseVy * wake * falloff +
            dirX * curlScale * falloff) *
          dt60
      }
    }

    // Hooke's Law spring return toward origin
    vx += (ox - px) * stiffness * dt60
    vy += (oy - py) * stiffness * dt60

    // Damping
    vx *= damping
    vy *= damping

    px += vx * dt60
    py += vy * dt60

    positions[i3] = px
    positions[i3 + 1] = py
    velocities[i2] = vx
    velocities[i2 + 1] = vy

    const dispX = px - ox
    const dispY = py - oy
    displacements[i] = Math.sqrt(dispX * dispX + dispY * dispY)
  }
}
