import test from 'node:test'
import assert from 'node:assert/strict'
import { maskSceneConfig } from '../src/data/maskScene.ts'
import {
  computeInitialMaskSceneState,
  computeMaskSceneState,
  formatColorMatrixValues,
  generateCrossField,
} from '../src/utils/maskTimeline.ts'

test('closed phase (o <= 0.18) keeps outer mask closed and inner/bevel layers strictly hidden', () => {
  for (const p of [0, 0.09, 0.18]) {
    const s = computeMaskSceneState(p, maskSceneConfig)
    assert.equal(s.splitProgress, 0)
    assert.equal(s.bevelOffsetPx, 0)
    assert.equal(s.centerOpacity, 0)
    assert.equal(s.chevronOpacity, 0)
    assert.equal(s.layers[0].opacity, 1)
    assert.equal(s.layers[0].leftXPercent, 0)
    assert.equal(s.layers[1].opacity, 0)
    assert.equal(s.layers[1].scale, 0.82)
    assert.equal(s.layers[2].opacity, 0)
  }
})

test('full split, crimson wipe, and end hold reach exact spec targets', () => {
  const mid = computeMaskSceneState(0.48, maskSceneConfig)
  assert.equal(mid.splitProgress, 1)
  assert.equal(mid.layers[0].leftXPercent, -74)
  assert.equal(mid.layers[0].rightXPercent, 74)
  assert.equal(mid.layers[1].rightXPercent, 48)
  assert.equal(mid.layers[2].leftXPercent, -25)
  assert.equal(mid.layers[0].leftBevelPx, 6)
  assert.equal(mid.layers[0].rightBevelPx, -6)
  assert.equal(mid.centerOpacity, 1)
  assert.equal(mid.centerScale, 1)

  const wiped = computeMaskSceneState(0.62, maskSceneConfig)
  assert.equal(wiped.crimsonWipeProgress, 1)
  assert.equal(wiped.tintOpacity, 0)
  assert.equal(wiped.rigScale, 1)

  for (const endP of [0.88, 1.0]) {
    const end = computeMaskSceneState(endP, maskSceneConfig)
    assert.equal(end.tintOpacity, 1)
    assert.equal(end.rigScale, 1.36)
    assert.equal(end.headingsOutProgress, 1)
    assert.equal(end.chevronTopYPercent, -54)
    assert.equal(end.chevronBottomYPercent, 54)
  }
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

test('computeInitialMaskSceneState resets parallax, rotation progress, rigScale, and heading exit in reduced motion', () => {
  const reducedState = computeInitialMaskSceneState(maskSceneConfig, true)
  assert.equal(reducedState.clampedProgress, 0)
  assert.equal(reducedState.parallaxLargeY, 0)
  assert.equal(reducedState.parallaxSmallY, 0)
  assert.equal(reducedState.headingsOutProgress, 0)
  assert.equal(reducedState.rigScale, 1)
  assert.equal(reducedState.tintOpacity, 0.35)
  assert.equal(reducedState.splitProgress, 1)
})
