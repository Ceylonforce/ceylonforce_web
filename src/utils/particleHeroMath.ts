export interface IsotropicHeroScale {
  aspect: number
  scaleX: number
  scaleY: number
}

/**
 * Computes isotropic NDC scale factors so 1 world unit maps to
 * min(width, height) / 2 physical pixels in both X and Y axes.
 */
export function computeIsotropicHeroScale(width: number, height: number): IsotropicHeroScale {
  const w = Number.isFinite(width) && width > 0 ? width : 1
  const h = Number.isFinite(height) && height > 0 ? height : 1
  const aspect = w / h
  return {
    aspect,
    scaleX: Math.min(1, h / w),
    scaleY: Math.min(1, w / h),
  }
}
