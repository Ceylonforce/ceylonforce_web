import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'

const SRC_DIR = path.resolve(import.meta.dirname, '../src')

test('App.tsx mounts MaskScrollScene immediately between ParticleHero and ForceSection', () => {
  const appSource = fs.readFileSync(path.join(SRC_DIR, 'App.tsx'), 'utf8')
  const heroIdx = appSource.indexOf('<ParticleHero')
  const maskIdx = appSource.indexOf('<MaskScrollScene')
  const forceIdx = appSource.indexOf('<ForceSection')
  assert.ok(heroIdx !== -1 && maskIdx !== -1 && forceIdx !== -1, 'Missing expected sections in App.tsx')
  assert.ok(heroIdx < maskIdx && maskIdx < forceIdx, 'MaskScrollScene must sit between ParticleHero and ForceSection')
})

test('App.tsx mounts ShaderBackdrop without BackgroundParticles', () => {
  const appSource = fs.readFileSync(path.join(SRC_DIR, 'App.tsx'), 'utf8')
  assert.match(appSource, /<ShaderBackdrop/)
  assert.doesNotMatch(appSource, /<BackgroundParticles/)
})

test('ParticleHero uses modular GLSL shaders and HERO_CONFIG for ParticleText', () => {
  const heroSource = fs.readFileSync(path.join(SRC_DIR, 'components/ParticleHero.tsx'), 'utf8')
  assert.match(heroSource, /uiRef/)
  assert.match(heroSource, /HERO_CONFIG/)
  assert.match(heroSource, /sampleParticleText/)
  assert.match(heroSource, /stepParticlePhysics/)
})
