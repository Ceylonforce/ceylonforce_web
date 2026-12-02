import test from 'node:test'
import assert from 'node:assert/strict'
import {
  maskSceneConfig,
  splitHeadlineWords,
  validateMaskSceneConfig,
} from '../src/data/maskScene.ts'

test('maskSceneConfig opens with the Raksha mask story and ends on the AI robot face', () => {
  assert.equal(maskSceneConfig.scrollHeightVh, 460)
  assert.equal(maskSceneConfig.scrubSeconds, 1.15)
  assert.equal(maskSceneConfig.topHeading, '')
  assert.equal(maskSceneConfig.bottomHeading, '')
  assert.equal(
    maskSceneConfig.rigAriaLabel,
    'Layered Sri Lankan Raksha, Mayura, and Naga masks splitting open in monochrome relief to reveal an AI robot face',
  )
  assert.equal(maskSceneConfig.topAccentHex, '#FFFFFF')
  assert.equal(maskSceneConfig.bottomAccentHex, '#FFFFFF')
  assert.equal(maskSceneConfig.maxRigScale, 1.18)
  assert.equal(maskSceneConfig.maxBevelPx, 6)
  assert.equal(maskSceneConfig.parallaxLargeCount, 0)
  assert.equal(maskSceneConfig.parallaxSmallCount, 0)
  assert.deepEqual(maskSceneConfig.tint, { rGain: 1.28, gGain: 1.28, bGain: 1.28 })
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
      ['raksha-outer', '/masks/raksha-outer.webp', 60, '#2a2a2a', 1.0, false],
      ['mayura-fan', '/masks/mayura-3d.webp', 36, '#1f1f1f', 0.82, true],
      ['naga-guard', '/masks/naga-3d.webp', 18, '#171717', 0.82, true],
    ],
  )
  assert.equal(maskSceneConfig.centerLayer.src, '/masks/ai-core.webp')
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
