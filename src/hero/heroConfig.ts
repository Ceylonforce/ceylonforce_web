export const HERO_CONFIG = {
  /** Hero wordmark rendered as interactive magnetic particles */
  TEXT: 'CEYLONFORCE',
  /** Typography stack used for offscreen high-DPI rasterization */
  FONT_FAMILY: "'Archivo Black', 'Archivo', 'Inter', 'Helvetica Neue', Arial, sans-serif",
  FONT_WEIGHT: 900,
  LETTER_SPACING_EM: -0.03,
  /** Target fraction of viewport width spanned by the wordmark */
  WIDTH_COVERAGE: 0.82,

  /** Active particle budget (clamped between min and max by viewport area) */
  PARTICLE_DENSITY: {
    minParticles: 18000,
    maxParticles: 35000,
    pixelsPerParticle: 28,
  },
  BASE_POINT_SIZE: 2.2,

  /** Spring-damper + curl turbulence cursor physics */
  MOUSE_RADIUS: 110,
  REPULSION_STRENGTH: 18.0,
  WAKE_STRENGTH: 0.32,
  CURL_TURBULENCE: 7.5,
  SPRING_STIFFNESS: 0.06,
  DAMPING: 0.86,

  /** Background fluid & halftone shader controls */
  HALFTONE_SCALE: 3.5,
  NOISE_SPEED: 0.04,

  /** Exact Propagande-inspired petrol-teal & silver-white palette */
  COLORS: {
    shadowBase: '#060E10',
    shadowMid: '#0D1E22',
    beamLow: '#B8C7C6',
    beamHigh: '#EEF3F2',
    particleInk: '#F4F7F6',
  },
} as const

export type HeroConfig = typeof HERO_CONFIG
