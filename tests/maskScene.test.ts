import test from 'node:test'
import assert from 'node:assert/strict'
import {
  maskSceneConfig,
  splitHeadlineWords,
  validateMaskSceneConfig,
} from '../src/data/maskScene.ts'

test('maskSceneConfig matches pinned monochrome Sri Lankan Raksha defaults with no headings', () => {
  assert.equal(maskSceneConfig.scrollHeightVh, 340)
  assert.equal(maskSceneConfig.scrubSeconds, 1.15)
  assert.equal(maskSceneConfig.topHeading, '')
  assert.equal(maskSceneConfig.bottomHeading, '')
  assert.equal(
    maskSceneConfig.rigAriaLabel,
    'Layered traditional Sri Lankan Gini Raksha, Gurulu Raksha, Sanni, and Yaksha masks splitting open in monochrome relief',
  )
  assert.equal(maskSceneConfig.crimsonHex, '#ffffff')
  assert.equal(maskSceneConfig.maxRigScale, 1.18)
  assert.equal(maskSceneConfig.maxBevelPx, 6)
  assert.deepEqual(maskSceneConfig.tint, { rGain: 1.28, gGain: 1.28, bGain: 1.32 })
  assert.deepEqual(
    maskSceneConfig.splitLayers.map((l) => [
      l.id,
      l.src,
      l.splitXPercent,
      l.bevelColor,
      l.closedScale,
      l.hideWhenClosed,
    ]),
    [
      ['raksha-outer', '/masks/raksha-outer.webp', 81, '#2a2a2a', 1.0, false],
      ['gurulu-inner', '/masks/gurulu-inner.webp', 46, '#1f1f1f', 0.82, true],
      ['sanni-grin', '/masks/sanni-grin.webp', 22, '#171717', 0.82, true],
    ],
  )
  assert.equal(maskSceneConfig.centerLayer.src, '/masks/yaksha-center.webp')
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
