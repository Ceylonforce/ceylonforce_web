export type Vec3Tuple = [number, number, number]
export type RgbTuple = [number, number, number]

export interface PhaseSceneFrame {
  scrollProgress: number
  siteProgress: number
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
  ambientDim: number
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

// 10 continuous Hatom story waypoints connecting the entire website as ONE unbroken 3D journey:
// u in [0..4] = Opening 5-Phase Hero Story (#top)
// u in (4..9] = Continuous 5-Chapter Story Below Hero (#about -> #industries -> #capabilities -> #leadership -> #contact)
const SITE_KEYFRAMES: PhaseKeyframe[] = [
  // u = 0: PHASE 01 — Plasma Orb encasing CeylonForce's 10-Arc Symbol
  {
    cameraPos: [0.0, 0.35, 6.2],
    cameraTarget: [0.0, 0.15, 0.0],
    skyTop: [0.04, 0.02, 0.12],
    skyHorizon: [0.32, 0.09, 0.42],
    accentPrimary: [0.97, 0.42, 0.99],
    accentSecondary: [0.76, 1.0, 0.07],
    fogDensity: 0.042,
  },
  // u = 1: PHASE 02 — Orbit left, acid-lime ribbon fractures orb, 10 Arcs expand
  {
    cameraPos: [-2.6, 0.85, 5.1],
    cameraTarget: [0.35, 0.15, 0.0],
    skyTop: [0.03, 0.03, 0.14],
    skyHorizon: [0.24, 0.12, 0.48],
    accentPrimary: [0.33, 0.88, 1.0],
    accentSecondary: [0.76, 1.0, 0.07],
    fogDensity: 0.038,
  },
  // u = 2: PHASE 03 — Full 3D extruded CeylonForce logo emerges in liquid chrome
  {
    cameraPos: [2.1, 0.45, 4.7],
    cameraTarget: [0.0, 0.1, 0.0],
    skyTop: [0.07, 0.02, 0.13],
    skyHorizon: [0.42, 0.15, 0.31],
    accentPrimary: [1.0, 0.61, 0.29],
    accentSecondary: [0.97, 0.42, 0.99],
    fogDensity: 0.035,
  },
  // u = 3: PHASE 04 — Glowing neon skyline rises behind the 3D crest
  {
    cameraPos: [-1.45, 1.25, 6.6],
    cameraTarget: [0.0, 0.45, -0.8],
    skyTop: [0.05, 0.02, 0.16],
    skyHorizon: [0.36, 0.11, 0.56],
    accentPrimary: [0.64, 0.32, 1.0],
    accentSecondary: [0.97, 0.42, 0.99],
    fogDensity: 0.032,
  },
  // u = 4: PHASE 05 — Obsidian Monolith & twin cosmic planetary portals
  {
    cameraPos: [0.2, 0.55, 6.9],
    cameraTarget: [0.0, 0.45, -2.0],
    skyTop: [0.05, 0.03, 0.13],
    skyHorizon: [0.46, 0.28, 0.34],
    accentPrimary: [1.0, 0.84, 0.56],
    accentSecondary: [0.97, 0.42, 0.99],
    fogDensity: 0.028,
  },
  // u = 5: PHASE 06 (#about — The Force) — Sweeps toward Sigiriya & Ruwanwelisaya Chaitya with orbital rings
  {
    cameraPos: [-3.1, 0.95, 4.3],
    cameraTarget: [-5.2, 0.7, -11.0],
    skyTop: [0.03, 0.015, 0.1],
    skyHorizon: [0.24, 0.07, 0.36],
    accentPrimary: [0.76, 1.0, 0.07],
    accentSecondary: [0.97, 0.42, 0.99],
    fogDensity: 0.032,
  },
  // u = 6: PHASE 07 (#industries — 07 Industries) — Glides toward Lotus Tower & Colombo City Skyline
  {
    cameraPos: [3.2, 1.4, 2.8],
    cameraTarget: [6.4, 1.5, -13.5],
    skyTop: [0.028, 0.016, 0.095],
    skyHorizon: [0.22, 0.07, 0.38],
    accentPrimary: [0.97, 0.42, 0.99],
    accentSecondary: [0.33, 0.88, 1.0],
    fogDensity: 0.031,
  },
  // u = 7: PHASE 08 (#capabilities — 08 Capabilities) — Rises through the neon holographic skyline canyon
  {
    cameraPos: [1.7, 1.8, 5.9],
    cameraTarget: [0.5, 0.75, -5.0],
    skyTop: [0.035, 0.016, 0.12],
    skyHorizon: [0.28, 0.09, 0.42],
    accentPrimary: [0.64, 0.32, 1.0],
    accentSecondary: [0.76, 1.0, 0.07],
    fogDensity: 0.033,
  },
  // u = 8: PHASE 09 (#leadership — Executive Command) — Calm obsidian vista facing Galle Fort & Sri Pada
  {
    cameraPos: [-1.85, 0.95, 3.8],
    cameraTarget: [-1.6, 0.85, -13.2],
    skyTop: [0.035, 0.018, 0.1],
    skyHorizon: [0.26, 0.1, 0.34],
    accentPrimary: [0.97, 0.42, 0.99],
    accentSecondary: [1.0, 0.84, 0.56],
    fogDensity: 0.03,
  },
  // u = 9: PHASE 10 (#contact & #footer — Finale) — Full-circle return to 3D CeylonForce Logo + cosmic portals
  {
    cameraPos: [0.0, 0.42, 6.0],
    cameraTarget: [0.0, 0.2, -0.4],
    skyTop: [0.045, 0.02, 0.12],
    skyHorizon: [0.4, 0.16, 0.34],
    accentPrimary: [0.97, 0.42, 0.99],
    accentSecondary: [0.76, 1.0, 0.07],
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

const CAMERA_SPLINE_POINTS: Vec3Tuple[] = SITE_KEYFRAMES.map((k) => k.cameraPos)
const TARGET_SPLINE_POINTS: Vec3Tuple[] = SITE_KEYFRAMES.map((k) => k.cameraTarget)

/**
 * Computes the continuous 10-phase 3D WebGL story across the entire website:
 * - rawHeroProgress in [0..1] -> u in [0..4] (Phases 01..05)
 * - rawPostHeroProgress in [0..1] -> u in [4..9] (Phases 06..10: #about -> #industries -> #capabilities -> #leadership -> #contact)
 */
export function computePhaseFrame(
  rawHeroProgress: number,
  rawHoldProgress = 0,
  rawHyperMode = 0,
  rawPostHeroProgress = 0,
): PhaseSceneFrame {
  const scrollProgress = clamp01(rawHeroProgress)
  const postHeroProgress = clamp01(rawPostHeroProgress)
  const holdProgress = clamp01(rawHoldProgress)
  const hyperMode = clamp01(rawHyperMode)

  const u = scrollProgress * 4 + postHeroProgress * 5
  const maxIdx = SITE_KEYFRAMES.length - 1
  const seg = Math.min(maxIdx - 1, Math.floor(u))
  const segT = clamp01(u - seg)
  const easedSegT = segT * segT * (3 - 2 * segT)

  const activePhase = Math.min(4, Math.round(scrollProgress * 4))
  const phaseLocalProgress = clamp01(scrollProgress * 4 - activePhase + 0.5)
  const siteProgress = clamp01(u / maxIdx)

  const kA = SITE_KEYFRAMES[seg]
  const kB = SITE_KEYFRAMES[seg + 1]

  const baseCameraPos = sampleSpline(CAMERA_SPLINE_POINTS, u)
  const baseCameraTarget = sampleSpline(TARGET_SPLINE_POINTS, u)

  const hyperCameraPos: Vec3Tuple = [0.0, 0.72, 7.6]
  const hyperCameraTarget: Vec3Tuple = [0.0, 0.32, -0.6]

  const cameraPos = lerpVec3(baseCameraPos, hyperCameraPos, hyperMode)
  const cameraTarget = lerpVec3(baseCameraTarget, hyperCameraTarget, hyperMode)

  const baseFov = lerp(46, 31, holdProgress * holdProgress)
  const cameraFov = lerp(baseFov, 52, hyperMode)

  const skyTopColor = lerpVec3(kA.skyTop, kB.skyTop, easedSegT)
  const skyHorizonColor = lerpVec3(kA.skyHorizon, kB.skyHorizon, easedSegT)
  const accentPrimary = lerpVec3(kA.accentPrimary, kB.accentPrimary, easedSegT)
  const accentSecondary = lerpVec3(kA.accentSecondary, kB.accentSecondary, easedSegT)
  const fogDensity = lerp(kA.fogDensity, kB.fogDensity, easedSegT)

  const orbOpacity = (1 - smoothstep(1.35, 1.95, u)) * (1 - hyperMode * 0.85)
  const orbShatter = smoothstep(0.85, 1.85, u)
  const ribbonIntensity =
    smoothstep(0.65, 1.15, u) * (1 - smoothstep(1.65, 2.05, u)) +
    smoothstep(4.5, 5.1, u) * (1 - smoothstep(5.6, 6.2, u)) * 0.45

  const symbolSpread =
    smoothstep(0.55, 1.25, u) * (1 - smoothstep(1.85, 2.35, u)) +
    smoothstep(4.5, 5.3, u) * (1 - smoothstep(7.6, 8.3, u)) * 0.55 +
    holdProgress * 0.45

  const symbolScale =
    lerp(1.0, 1.25, smoothstep(0.7, 1.5, u)) *
    (1 - smoothstep(3.4, 4.0, u) * 0.2) *
    (1 + smoothstep(8.1, 9.0, u) * 0.14)

  // Full 3D extruded Wordmark emerges in Phase 03-04 AND returns full-circle in Phase 10 (#contact finale)
  const heroWordmark = smoothstep(1.55, 2.25, u) * (1 - smoothstep(3.45, 3.92, u))
  const finaleWordmark = smoothstep(8.2, 8.92, u)
  const wordmarkReveal = Math.max(heroWordmark, finaleWordmark)

  // Neon skyline towers rise in Phase 04 AND rise again in Phase 08 (#capabilities)
  const heroCity = smoothstep(2.35, 3.05, u) * (1 - smoothstep(3.55, 4.0, u) * 0.65)
  const capCity = smoothstep(6.45, 7.1, u) * (1 - smoothstep(7.6, 8.2, u)) * 0.85
  const cityRise = Math.max(heroCity, capCity)

  const monolithReveal = Math.max(
    smoothstep(3.25, 3.85, u) * (1 - smoothstep(4.2, 4.9, u)),
    hyperMode * 0.92,
  )
  const portalGlow =
    Math.max(
      smoothstep(3.15, 3.9, u) * (1 - smoothstep(4.5, 5.2, u)),
      smoothstep(8.0, 8.95, u) * 0.82,
    ) *
    (1 - hyperMode * 0.75)

  // Sweeping orbital rings frame Hyper-Dimension AND Phase 06 (#about)
  const hyperRingsReveal = Math.max(
    hyperMode,
    smoothstep(4.35, 5.0, u) * (1 - smoothstep(5.55, 6.2, u)) * 0.42,
  )

  const flashPeak = 1 - Math.min(1, Math.abs(u - 1.82) / 0.16)
  const flashIntensity = Math.max(0, flashPeak * flashPeak * 0.65)

  // Subtle Hatom chromatic pulse at EVERY phase/chapter transition across the whole site!
  const boundaryProximity = 1 - Math.abs(segT - 0.5) * 2
  const transitionPulse = Math.pow(Math.max(0, boundaryProximity - 0.55) / 0.45, 2)
  const pulseWeight = u <= 4.05 ? 1.0 : 0.45
  const rgbShift =
    0.0012 + transitionPulse * 0.0042 * pulseWeight + holdProgress * 0.016 + hyperMode * 0.0025
  const glitchIntensity =
    transitionPulse * 0.16 * pulseWeight + holdProgress * 0.85 + hyperMode * 0.14
  const monochromeAmount = hyperMode * 0.92
  const bloomStrength = lerp(0.58 + holdProgress * 0.42, 0.3, hyperMode)

  // Balanced ambient dim while reading text chapters (#about..#leadership), brightening back for Contact Finale
  const ambientDim = smoothstep(4.15, 4.85, u) * 0.38 * (1 - smoothstep(8.2, 9.0, u) * 0.55)

  return {
    scrollProgress,
    siteProgress,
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
    ambientDim,
  }
}
