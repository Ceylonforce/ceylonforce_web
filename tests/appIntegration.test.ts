import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'

const SRC_DIR = path.resolve(import.meta.dirname, '../src')

test('App.tsx opens with HatomExperience followed directly by ForceSection and preserves all CeylonForce sections', () => {
  const appSource = fs.readFileSync(path.join(SRC_DIR, 'App.tsx'), 'utf8')
  const expIdx = appSource.indexOf('<HatomExperience')
  const forceIdx = appSource.indexOf('<ForceSection')
  const archiveIdx = appSource.indexOf('<ArchiveSection')
  const industriesIdx = appSource.indexOf('<Industries')
  const capIdx = appSource.indexOf('<Capabilities')
  const leadIdx = appSource.indexOf('<Leadership')
  const contactIdx = appSource.indexOf('<Contact')

  assert.ok(expIdx !== -1 && forceIdx !== -1, 'Missing HatomExperience or ForceSection in App.tsx')
  assert.ok(expIdx < forceIdx, 'HatomExperience must open the page before ForceSection')
  assert.ok(forceIdx < archiveIdx && archiveIdx < industriesIdx)
  assert.ok(industriesIdx < capIdx && capIdx < leadIdx && leadIdx < contactIdx)
  assert.match(appSource, /<PreloaderPortal/)
  assert.match(appSource, /<HatomHUD/)
  assert.match(appSource, /<HatomMenu/)
  assert.match(appSource, /<CustomCursor/)
  assert.doesNotMatch(appSource, /<ParticleHero/)
})

test('App.tsx mounts cosmic background and imports Hatom experience stylesheet', () => {
  const appSource = fs.readFileSync(path.join(SRC_DIR, 'App.tsx'), 'utf8')
  const cssSource = fs.readFileSync(path.join(SRC_DIR, 'styles/hatomExperience.css'), 'utf8')
  assert.match(appSource, /className="cf-page-bg"/)
  assert.match(appSource, /\.\/styles\/hatomExperience\.css/)
  assert.match(cssSource, /\.cf-page-bg\s*\{[\s\S]*#05030b/)
})

test('ParticleHero uses modular GLSL shaders and HERO_CONFIG for ParticleText', () => {
  const heroSource = fs.readFileSync(path.join(SRC_DIR, 'components/ParticleHero.tsx'), 'utf8')
  assert.match(heroSource, /uiRef/)
  assert.match(heroSource, /HERO_CONFIG/)
  assert.match(heroSource, /sampleParticleText/)
  assert.match(heroSource, /stepParticlePhysics/)
})
