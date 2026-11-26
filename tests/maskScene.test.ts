import test from 'node:test'
import assert from 'node:assert/strict'
import {
  maskSceneConfig,
  splitHeadlineWords,
  validateMaskSceneConfig,
} from '../src/data/maskScene.ts'

test('maskSceneConfig matches pinned v1 Sri Lankan Raksha defaults', () => {
  assert.equal(maskSceneConfig.scrollHeightVh, 320)
  assert.equal(maskSceneConfig.scrubSeconds, 1.15)
  assert.equal(maskSceneConfig.topHeading, "DON'T JUST GET PEOPLE'S ATTENTION...")
  assert.equal(maskSceneConfig.bottomHeading, '...GET INSIDE THEIR HEADS.')
  assert.equal(
    maskSceneConfig.rigAriaLabel,
    'Layered traditional Sri Lankan Raksha mask splitting open to reveal inner human, spirit, and skull layers',
  )
  assert.equal(maskSceneConfig.crimsonHex, '#d91616')
  assert.equal(maskSceneConfig.maxRigScale, 1.36)
  assert.equal(maskSceneConfig.maxBevelPx, 6)
  assert.deepEqual(maskSceneConfig.tint, { rGain: 1.85, gGain: 0.28, bGain: 0.20 })
  assert.deepEqual(
    maskSceneConfig.splitLayers.map((l) => [l.id, l.splitXPercent, l.closedScale, l.hideWhenClosed]),
    [
      ['raksha-outer', 74, 1.0, false],
      ['face-inner', 48, 0.82, true],
      ['spirit-muscle', 25, 0.82, true],
    ],
  )
  assert.deepEqual(validateMaskSceneConfig(maskSceneConfig), [])
})

test('splitHeadlineWords trims extra whitespace and returns empty array for blank copy', () => {
  assert.deepEqual(splitHeadlineWords("  DON'T   JUST  "), ["DON'T", 'JUST'])
  assert.deepEqual(splitHeadlineWords('   '), [])
  assert.deepEqual(splitHeadlineWords(''), [])
})

test('validateMaskSceneConfig reports invalid layer paths, scales, and scroll height', () => {
  const broken = {
    ...maskSceneConfig,
    scrollHeightVh: 80,
    splitLayers: [
      { ...maskSceneConfig.splitLayers[0], src: '', splitXPercent: -10, closedScale: 0 },
    ],
  }
  const errors = validateMaskSceneConfig(broken)
  assert.ok(errors.length >= 3)
})
