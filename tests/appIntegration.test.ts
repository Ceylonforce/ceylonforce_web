import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'

const SRC_DIR = path.resolve(import.meta.dirname, '../src')

test('App.tsx opens with MaskScrollScene followed directly by ForceSection without ParticleHero', () => {
  const appSource = fs.readFileSync(path.join(SRC_DIR, 'App.tsx'), 'utf8')
  const maskIdx = appSource.indexOf('<MaskScrollScene')
  const forceIdx = appSource.indexOf('<ForceSection')
  assert.ok(maskIdx !== -1 && forceIdx !== -1, 'Missing expected sections in App.tsx')
  assert.ok(maskIdx < forceIdx, 'MaskScrollScene must open the page before ForceSection')
  assert.doesNotMatch(appSource, /<ParticleHero/)
  assert.match(appSource, /<MaskScrollScene introReady=\{loaded\}/)
})

test('App.tsx mounts unified first-page monochrome radial background across the site', () => {
  const appSource = fs.readFileSync(path.join(SRC_DIR, 'App.tsx'), 'utf8')
  const cssSource = fs.readFileSync(path.join(SRC_DIR, 'App.css'), 'utf8')
  assert.match(appSource, /className="cf-page-bg"/)
  assert.doesNotMatch(appSource, /<ShaderBackdrop/)
  assert.doesNotMatch(appSource, /<BackgroundParticles/)
  assert.match(cssSource, /\.cf-page-bg\s*\{[\s\S]*radial-gradient\(circle at 50% 50%/)
})

test('ParticleHero uses modular GLSL shaders and HERO_CONFIG for ParticleText', () => {
  const heroSource = fs.readFileSync(path.join(SRC_DIR, 'components/ParticleHero.tsx'), 'utf8')
  assert.match(heroSource, /uiRef/)
  assert.match(heroSource, /HERO_CONFIG/)
  assert.match(heroSource, /sampleParticleText/)
  assert.match(heroSource, /stepParticlePhysics/)
})
