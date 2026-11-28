import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { computeIsotropicHeroScale } from '../src/utils/particleHeroMath.ts'

test('computeIsotropicHeroScale projects unit-circle points to a true physical-pixel circle across all aspect ratios', () => {
  const viewports: [number, number][] = [
    [1920, 1080],
    [1728, 1117],
    [2560, 1080],
    [1029, 1042],
    [390, 844],
  ]

  for (const [w, h] of viewports) {
    const { aspect, scaleX, scaleY } = computeIsotropicHeroScale(w, h)
    assert.ok(Math.abs(aspect - w / h) < 1e-9, `aspect mismatch for ${w}x${h}`)

    const expectedRadiusPx = Math.min(w, h) / 2
    for (const deg of [0, 30, 45, 90, 135, 180, 225, 270, 315]) {
      const theta = (deg * Math.PI) / 180
      const wx = Math.cos(theta)
      const wy = Math.sin(theta)
      const ndcX = wx * scaleX
      const ndcY = wy * scaleY

      assert.ok(Math.abs(ndcX) <= 1 + 1e-9, `ndcX clipped for ${w}x${h} at ${deg}deg`)
      assert.ok(Math.abs(ndcY) <= 1 + 1e-9, `ndcY clipped for ${w}x${h} at ${deg}deg`)

      const px = ndcX * (w / 2)
      const py = ndcY * (h / 2)
      const radiusPx = Math.hypot(px, py)
      assert.ok(
        Math.abs(radiusPx - expectedRadiusPx) < 1e-6,
        `radial distortion for ${w}x${h} at ${deg}deg: got ${radiusPx}, expected ${expectedRadiusPx}`,
      )

      if (Math.abs(Math.cos(theta)) > 1e-6 && Math.abs(Math.sin(theta)) > 1e-6) {
        assert.ok(
          Math.abs(px / Math.cos(theta) - py / Math.sin(theta)) < 1e-6,
          `X/Y pixel scale mismatch for ${w}x${h} at ${deg}deg`,
        )
      }
    }
  }
})

test('computeIsotropicHeroScale handles degenerate or non-finite dimensions safely', () => {
  for (const [w, h] of [
    [0, 0],
    [-120, 800],
    [Number.NaN, 1080],
    [1440, Number.POSITIVE_INFINITY],
  ] as [number, number][]) {
    const res = computeIsotropicHeroScale(w, h)
    assert.ok(Number.isFinite(res.aspect) && res.aspect > 0)
    assert.ok(Number.isFinite(res.scaleX) && res.scaleX > 0 && res.scaleX <= 1)
    assert.ok(Number.isFinite(res.scaleY) && res.scaleY > 0 && res.scaleY <= 1)
  }
})

test('ParticleHero.tsx uses isotropic rest disc and shader projection without aspect stretching', () => {
  const heroPath = path.resolve(import.meta.dirname, '../src/components/ParticleHero.tsx')
  const src = fs.readFileSync(heroPath, 'utf8')

  assert.doesNotMatch(src, /Math\.cos\(th\)\s*\*\s*r\s*\*\s*aspect/)
  assert.match(src, /gl_Position\s*=\s*vec4\(pos\.xy\s*\*\s*uScale,\s*pos\.z\s*\*\s*0\.08,\s*1\.0\);/)
  assert.doesNotMatch(src, /vec4\(pos\.x,\s*pos\.y\s*\*\s*uAspect/)
  assert.match(src, /mouseWorld\s*=\s*uMouse\s*\/\s*max\(uScale,\s*vec2\(0\.001\)\);/)
  assert.doesNotMatch(src, /pos\.xy\s*\*\s*vec2\(uAspect,\s*1\.0\)/)
})
