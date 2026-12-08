import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'

const SRC_DIR = path.resolve(import.meta.dirname, '../src')

test('App.tsx mounts the pure monochrome editorial flow without PreloaderPortal or 3D WebGL background', () => {
  const appSource = fs.readFileSync(path.join(SRC_DIR, 'App.tsx'), 'utf8')

  assert.doesNotMatch(appSource, /<PreloaderPortal/)
  assert.doesNotMatch(appSource, /<HatomExperience/)
  assert.doesNotMatch(appSource, /<HatomHUD/)
  assert.doesNotMatch(appSource, /<HatomMenu/)
  assert.doesNotMatch(appSource, /<ParticleHero/)

  const headerIdx = appSource.indexOf('<EditorialHeader')
  const heroIdx = appSource.indexOf('<EditorialHero')
  const forceIdx = appSource.indexOf('<ForceSection')
  const industriesIdx = appSource.indexOf('<Industries')
  const capIdx = appSource.indexOf('<Capabilities')
  const leadIdx = appSource.indexOf('<Leadership')
  const contactIdx = appSource.indexOf('<Contact')

  assert.doesNotMatch(appSource, /<WorkSection/)
  assert.ok(headerIdx !== -1 && heroIdx !== -1 && forceIdx !== -1, 'Missing editorial components in App.tsx')
  assert.ok(heroIdx < forceIdx && forceIdx < industriesIdx)
  assert.ok(industriesIdx < capIdx && capIdx < leadIdx && leadIdx < contactIdx)
  assert.match(appSource, /\.\/styles\/editorial\.css/)
})
