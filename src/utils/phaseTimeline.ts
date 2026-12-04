export type Vec3Tuple = [number, number, number]
export type RgbTuple = [number, number, number]

export interface PhaseSceneFrame {
  scrollProgress: number
  activePhase: number
  phaseLocalProgress: number
  cameraPos: Vec3Tuple
  cameraTarget: Vec3Tuple
  cameraFov: number
  skyTopColor: RgbTuple
  skyHorizonColor: RgbTuple
  accentPrimary: RgbTuple
  accentSecondary: RgbTuple
  fogDensity: number
  orbOpacity: number
  orbShatter: number
  ribbonIntensity: number
  symbolSpread: number
  symbolScale: number
  wordmarkReveal: number
  cityRise: number
  monolithReveal: number
  portalGlow: number
  hyperRingsReveal: number
  rgbShift: number
  glitchIntensity: number
  monochromeAmount: number
  bloomStrength: number
  flashIntensity: number
}

interface PhaseKeyframe {
  cameraPos: Vec3Tuple
  cameraTarget: Vec3Tuple
  skyTop: RgbTuple
  skyHorizon: RgbTuple
  accentPrimary: RgbTuple
  accentSecondary: RgbTuple
  fogDensity: number
}

// 5 distinct Hatom-inspired visual stages mapped to CeylonForce's story
const PHASE_KEYFRAMES: PhaseKeyframe[] = [
  // Phase 01: Deep ultraviolet-magenta dusk, central plasma orb encasing Symbol
  {
    cameraPos: [0.0, 0.35, 6.2],
    cameraTarget: [0.0, 0.15, 0.0],
    skyTop: [0.04, 0.02, 0.12],
    skyHorizon: [0.32, 0.09, 0.42],
    accentPrimary: [0.97, 0.42, 0.99], // #F76CFE magenta
    accentSecondary: [0.76, 1.0, 0.07], // #C1FF12 acid lime
    fogDensity: 0.042,
  },
  // Phase 02: Orbit left, electric cyan/lime beam fracturing orb, 10 Arcs expand
  {
    cameraPos: [-2.6, 0.85, 5.1],
    cameraTarget: [0.35, 0.15, 0.0],
    skyTop: [0.03, 0.03, 0.14],
    skyHorizon: [0.24, 0.12, 0.48],
    accentPrimary: [0.33, 0.88, 1.0], // cyan
    accentSecondary: [0.76, 1.0, 0.07], // acid lime
    fogDensity: 0.038,
  },
  // Phase 03: Hero front-right push-in as full 3D CeylonForce logo emerges in molten-chrome
  {
    cameraPos: [2.1, 0.45, 4.7],
    cameraTarget: [0.0, 0.1, 0.0],
    skyTop: [0.07, 0.02, 0.13],
    skyHorizon: [0.42, 0.15, 0.31],
    accentPrimary: [1.0, 0.61, 0.29], // ember gold
    accentSecondary: [0.97, 0.42, 0.99], // magenta
    fogDensity: 0.035,
  },
  // Phase 04: Wide dramatic angle as glowing monolith city skyline rises behind logo
  {
    cameraPos: [-1.45, 1.25, 6.6],
    cameraTarget: [0.0, 0.45, -0.8],
    skyTop: [0.05, 0.02, 0.16],
    skyHorizon: [0.36, 0.11, 0.56],
    accentPrimary: [0.64, 0.32, 1.0], // violet
    accentSecondary: [0.97, 0.42, 0.99], // magenta
    fogDensity: 0.032,
  },
  // Phase 05: Cosmic zenith horizon with Obsidian Monolith & twin illuminated planetary rings
  {
    cameraPos: [0.2, 0.55, 6.9],
    cameraTarget: [0.0, 0.45, -2.0],
    skyTop: [0.05, 0.03, 0.13],
    skyHorizon: [0.46, 0.28, 0.34],
    accentPrimary: [1.0, 0.84, 0.56], // radiant gold-white zenith
    accentSecondary: [0.97, 0.42, 0.99], // magenta-violet halo
    fogDensity: 0.028,
  },
]

export function clamp01(value: number): number {
  if (!Number.isFinite(value) || value <= 0) return 0
  if (value >= 1) return 1
  return value
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / Math.max(edge1 - edge0, 1e-6))
  return t * t * (3 - 2 * t)
}

function lerpVec3(a: Vec3Tuple, b: Vec3Tuple, t: number): Vec3Tuple {
  return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]
}

function catmullRom1D(p0: number, p1: number, p2: number, p3: number, t: number): number {
  const t2 = t * t
  const t3 = t2 * t
  return (
    0.5 *
    (2 * p1 +
      (-p0 + p2) * t +
      (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 +
      (-p0 + 3 * p1 - 3 * p2 + p3) * t3)
  )
}

function sampleSpline(points: Vec3Tuple[], u: number): Vec3Tuple {
  const maxIdx = points.length - 1
  const clamped = Math.max(0, Math.min(maxIdx, u))
  const i1 = Math.min(maxIdx - 1, Math.floor(clamped))
  const t = clamped - i1
  const i0 = Math.max(0, i1 - 1)
  const i2 = Math.min(maxIdx, i1 + 1)
  const i3 = Math.min(maxIdx, i1 + 2)
  return [
    catmullRom1D(points[i0][0], points[i1][0], points[i2][0], points[i3][0], t),
    catmullRom1D(points[i0][1], points[i1][1], points[i2][1], points[i3][1], t),
    catmullRom1D(points[i0][2], points[i1][2], points[i2][2], points[i3][2], t),
  ]
}

const CAMERA_SPLINE_POINTS: Vec3Tuple[] = PHASE_KEYFRAMES.map((k) => k.cameraPos)
const TARGET_SPLINE_POINTS: Vec3Tuple[] = PHASE_KEYFRAMES.map((k) => k.cameraTarget)

export function computePhaseFrame(
  rawScrollProgress: number,
  rawHoldProgress = 0,
  rawHyperMode = 0,
): PhaseSceneFrame {
  const scrollProgress = clamp01(rawScrollProgress)
  const holdProgress = clamp01(rawHoldProgress)
  const hyperMode = clamp01(rawHyperMode)

  const phaseCount = PHASE_KEYFRAMES.length
  const maxStep = phaseCount - 1
  const u = scrollProgress * maxStep
  const seg = Math.min(maxStep - 1, Math.floor(u))
  const segT = clamp01(u - seg)
  const easedSegT = segT * segT * (3 - 2 * segT)

  const activePhase = Math.min(maxStep, Math.round(u))
  const phaseLocalProgress = clamp01(u - activePhase + 0.5)

  const kA = PHASE_KEYFRAMES[seg]
  const kB = PHASE_KEYFRAMES[seg + 1]

  const baseCameraPos = sampleSpline(CAMERA_SPLINE_POINTS, u)
  const baseCameraTarget = sampleSpline(TARGET_SPLINE_POINTS, u)

  // Hyper-Dimension pulls back dramatically to frame the sweeping metallic orbital rings
  const hyperCameraPos: Vec3Tuple = [0.0, 0.72, 7.6]
  const hyperCameraTarget: Vec3Tuple = [0.0, 0.32, -0.6]

  const cameraPos = lerpVec3(baseCameraPos, hyperCameraPos, hyperMode)
  const cameraTarget = lerpVec3(baseCameraTarget, hyperCameraTarget, hyperMode)

  // Click & Hold zooms camera FOV inward before snapping wide into Hyper-Dimension
  const baseFov = lerp(46, 31, holdProgress * holdProgress)
  const cameraFov = lerp(baseFov, 52, hyperMode)

  const skyTopColor = lerpVec3(kA.skyTop, kB.skyTop, easedSegT)
  const skyHorizonColor = lerpVec3(kA.skyHorizon, kB.skyHorizon, easedSegT)
  const accentPrimary = lerpVec3(kA.accentPrimary, kB.accentPrimary, easedSegT)
  const accentSecondary = lerpVec3(kA.accentSecondary, kB.accentSecondary, easedSegT)
  const fogDensity = lerp(kA.fogDensity, kB.fogDensity, easedSegT)

  // Stage-specific 3D choreography curves across u in [0..4]
  const orbOpacity = (1 - smoothstep(1.35, 1.95, u)) * (1 - hyperMode * 0.85)
  const orbShatter = smoothstep(0.85, 1.85, u)
  const ribbonIntensity = smoothstep(0.65, 1.15, u) * (1 - smoothstep(1.65, 2.05, u))
  const symbolSpread =
    smoothstep(0.55, 1.25, u) * (1 - smoothstep(1.85, 2.35, u)) + holdProgress * 0.45
  const symbolScale = lerp(1.0, 1.25, smoothstep(0.7, 1.5, u)) * (1 - smoothstep(3.4, 4.0, u) * 0.2)
  const wordmarkReveal = smoothstep(1.55, 2.25, u) * (1 - smoothstep(3.45, 3.92, u))
  const cityRise = smoothstep(2.35, 3.05, u) * (1 - smoothstep(3.55, 4.0, u) * 0.65)
  const monolithReveal = Math.max(smoothstep(3.25, 3.85, u), hyperMode * 0.92)
  const portalGlow = smoothstep(3.15, 3.9, u) * (1 - hyperMode * 0.75)
  const hyperRingsReveal = hyperMode

  // White chromatic flash between Phase 02 -> Phase 03 (matching video 00:22)
  const flashPeak = 1 - Math.min(1, Math.abs(u - 1.82) / 0.16)
  const flashIntensity = Math.max(0, flashPeak * flashPeak * 0.65)

  // Post-processing glitch & RGB shift spike during Click & Hold and phase boundary transitions
  const boundaryProximity = 1 - Math.abs(segT - 0.5) * 2
  const transitionPulse = Math.pow(Math.max(0, boundaryProximity - 0.55) / 0.45, 2)
  const rgbShift = 0.0014 + transitionPulse * 0.0045 + holdProgress * 0.016 + hyperMode * 0.0025
  const glitchIntensity = transitionPulse * 0.18 + holdProgress * 0.85 + hyperMode * 0.14
  const monochromeAmount = hyperMode * 0.92
  const bloomStrength = lerp(0.62 + holdProgress * 0.45, 0.32, hyperMode)

  return {
    scrollProgress,
    activePhase,
    phaseLocalProgress,
    cameraPos,
    cameraTarget,
    cameraFov,
    skyTopColor,
    skyHorizonColor,
    accentPrimary,
    accentSecondary,
    fogDensity,
    orbOpacity,
    orbShatter,
    ribbonIntensity,
    symbolSpread,
    symbolScale,
    wordmarkReveal,
    cityRise,
    monolithReveal,
    portalGlow,
    hyperRingsReveal,
    rgbShift,
    glitchIntensity,
    monochromeAmount,
    bloomStrength,
    flashIntensity,
  }
}
