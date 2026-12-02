import test from 'node:test'
import assert from 'node:assert/strict'
import { maskSceneConfig } from '../src/data/maskScene.ts'
import {
  computeInitialMaskSceneState,
  computeMaskSceneState,
  formatColorMatrixValues,
  generateCrossField,
} from '../src/utils/maskTimeline.ts'

test('opening frame shows the closed mask at rest; early scroll settles scale without inner bleed', () => {
  const start = computeMaskSceneState(0, maskSceneConfig)
  assert.equal(start.entranceProgress, 0)
  assert.equal(start.rigOpacity, 1)
  assert.equal(start.backdropOpacity, 1)
  assert.equal(start.hudOpacity, 1)
  assert.equal(start.rigScale, 0.9)
  assert.equal(start.splitProgress, 0)
  assert.equal(start.centerGlow, 0)
  assert.equal(start.exitProgress, 0)

  const emerging = computeMaskSceneState(0.08, maskSceneConfig)
  assert.equal(emerging.rigOpacity, 1)
  assert.ok(emerging.rigScale > 0.9 && emerging.rigScale < 1)
  assert.ok(emerging.hudOpacity < 1)
  assert.equal(emerging.splitProgress, 0)
  assert.equal(emerging.layers[1].opacity, 0)

  const materialized = computeMaskSceneState(0.18, maskSceneConfig)
  assert.equal(materialized.rigOpacity, 1)
  assert.equal(materialized.backdropOpacity, 1)
  assert.equal(materialized.crossesOpacity, 1)
  assert.equal(materialized.rigScale, 1)
  assert.equal(materialized.splitProgress, 0)
  assert.equal(materialized.bevelOffsetPx, 0)
  assert.equal(materialized.centerOpacity, 0)
  assert.equal(materialized.chevronOpacity, 0)
  assert.equal(materialized.layers[0].opacity, 1)
  assert.equal(materialized.layers[1].opacity, 0)
  assert.equal(materialized.layers[2].opacity, 0)
})

test('full split, robot glow bloom, and exit zoom-fade reach exact spec targets', () => {
  const mid = computeMaskSceneState(0.56, maskSceneConfig)
  assert.equal(mid.rigOpacity, 1)
  assert.equal(mid.splitProgress, 1)
  assert.equal(mid.layers[0].leftXPercent, -60)
  assert.equal(mid.layers[0].rightXPercent, 60)
  assert.equal(mid.layers[1].rightXPercent, 36)
  assert.equal(mid.layers[2].leftXPercent, -18)
  assert.equal(mid.layers[0].leftBevelPx, 6)
  assert.equal(mid.layers[0].rightBevelPx, -6)
  assert.equal(mid.centerOpacity, 1)
  assert.equal(mid.centerScale, 1)

  const preBloom = computeMaskSceneState(0.62, maskSceneConfig)
  assert.equal(preBloom.tintOpacity, 0)
  assert.equal(preBloom.rigScale, 1)
  assert.equal(preBloom.centerGlow, 0)

  const glow = computeMaskSceneState(0.88, maskSceneConfig)
  assert.equal(glow.rigOpacity, 1)
  assert.equal(glow.tintOpacity, 1)
  assert.equal(glow.rigScale, 1.18)
  assert.equal(glow.centerGlow, 1)
  assert.equal(glow.chevronTopYPercent, -54)
  assert.equal(glow.chevronBottomYPercent, 54)

  const end = computeMaskSceneState(1, maskSceneConfig)
  assert.equal(end.exitProgress, 1)
  assert.equal(end.rigOpacity, 0)
  assert.equal(end.backdropOpacity, 0)
  assert.equal(end.hudOpacity, 0)
  assert.ok(Math.abs(end.rigScale - 1.18 * 1.3) < 1e-9)
})

test('out-of-bounds and non-finite scroll progress clamp safely without NaN', () => {
  const neg = computeMaskSceneState(-0.4, maskSceneConfig)
  const over = computeMaskSceneState(2.5, maskSceneConfig)
  const nanState = computeMaskSceneState(Number.NaN, maskSceneConfig)
  const infState = computeMaskSceneState(Number.POSITIVE_INFINITY, maskSceneConfig)
  assert.equal(neg.clampedProgress, 0)
  assert.equal(over.clampedProgress, 1)
  assert.equal(nanState.clampedProgress, 0)
  assert.equal(infState.clampedProgress, 0)
  assert.ok(Number.isFinite(nanState.rigScale))
})

test('generateCrossField is deterministic and avoids central [30..70, 22..78] mask safe-zone', () => {
  const a = generateCrossField(12, 12)
  const b = generateCrossField(12, 12)
  assert.deepEqual(a, b)
  assert.equal(a.length, 24)
  for (const item of a) {
    const insideCenter =
      item.xPercent > 30 && item.xPercent < 70 && item.yPercent > 22 && item.yPercent < 78
    assert.equal(insideCenter, false, `Cross ${item.id} landed inside mask safe-zone`)
  }
})

test('formatColorMatrixValues formats exact 20-float sRGB diagonal matrix', () => {
  assert.equal(
    formatColorMatrixValues({ rGain: 1.85, gGain: 0.28, bGain: 0.2 }),
    '1.850 0 0 0 0  0 0.280 0 0 0  0 0 0.200 0 0  0 0 0 1 0',
  )
})

test('computeInitialMaskSceneState resets parallax, rotation progress, rigScale, and visibility in reduced motion', () => {
  const reducedState = computeInitialMaskSceneState(maskSceneConfig, true)
  assert.equal(reducedState.clampedProgress, 0)
  assert.equal(reducedState.parallaxLargeY, 0)
  assert.equal(reducedState.parallaxSmallY, 0)
  assert.equal(reducedState.headingsOutProgress, 0)
  assert.equal(reducedState.rigOpacity, 1)
  assert.equal(reducedState.backdropOpacity, 1)
  assert.equal(reducedState.crossesOpacity, 1)
  assert.equal(reducedState.rigScale, 1)
  assert.equal(reducedState.tintOpacity, 0.35)
  assert.equal(reducedState.splitProgress, 1)
})
