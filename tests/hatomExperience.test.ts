import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'
import { EXPERIENCE_PHASES, HYPER_NARRATIVE_LINES } from '../src/data/phases.ts'
import { computePhaseFrame } from '../src/utils/phaseTimeline.ts'
import { buildCapabilityProfile, classifyGpuTier } from '../src/utils/gpuTier.ts'

const PUBLIC_DIR = path.resolve(import.meta.dirname, '../public')
const SRC_DIR = path.resolve(import.meta.dirname, '../src')

test('public/models/ceylonforce_logo_3d.glb is a valid glTF 2.0 binary with Symbol arcs and Wordmark letters', () => {
  const glbPath = path.join(PUBLIC_DIR, 'models/ceylonforce_logo_3d.glb')
  assert.ok(fs.existsSync(glbPath), 'Missing ceylonforce_logo_3d.glb in public/models/')
  const buf = fs.readFileSync(glbPath)
  assert.equal(buf.toString('ascii', 0, 4), 'glTF')
  assert.equal(buf.readUInt32LE(4), 2)
  const jsonLen = buf.readUInt32LE(12)
  const gltf = JSON.parse(buf.toString('utf8', 20, 20 + jsonLen)) as {
    nodes: Array<{ name: string }>
  }
  const names = gltf.nodes.map((n) => n.name)
  assert.ok(names.includes('Symbol'))
  assert.ok(names.includes('Wordmark'))
  assert.ok(names.includes('Arc_01') && names.includes('Arc_10'))
  assert.ok(names.includes('Letter_01_c') && names.includes('Letter_11_e'))
})

test('EXPERIENCE_PHASES has 5 authentic CeylonForce phases without Hatom brand text', () => {
  assert.equal(EXPERIENCE_PHASES.length, 5)
  assert.equal(HYPER_NARRATIVE_LINES.length, 5)
  const serialized = JSON.stringify({ EXPERIENCE_PHASES, HYPER_NARRATIVE_LINES })
  assert.doesNotMatch(serialized, /hatom|multiversx|griffin|defi|stablecoin/i)
  assert.match(serialized, /CeylonForce/i)
  assert.deepEqual(
    EXPERIENCE_PHASES.map((p) => p.code),
    ['PHASE 01', 'PHASE 02', 'PHASE 03', 'PHASE 04', 'PHASE 05'],
  )
})

test('CeylonForceWorld, CustomCursor, and all sections satisfy Hatom performance architecture & unified Hatom-only animations', () => {
  const worldSrc = fs.readFileSync(path.join(SRC_DIR, 'experience/CeylonForceWorld.ts'), 'utf8')
  const cursorSrc = fs.readFileSync(path.join(SRC_DIR, 'components/CustomCursor.tsx'), 'utf8')
  const horizonSrc = fs.readFileSync(path.join(SRC_DIR, 'experience/sriLankanHorizon.ts'), 'utf8')
  const cssSrc = fs.readFileSync(path.join(SRC_DIR, 'styles/hatomExperience.css'), 'utf8')

  // Zero runtime PBR materials and zero dynamic PointLights (including Sri Lankan horizon landmarks!)
  assert.doesNotMatch(worldSrc, /MeshPhysicalMaterial/)
  assert.doesNotMatch(worldSrc, /MeshStandardMaterial/)
  assert.doesNotMatch(worldSrc, /PointLight/)
  assert.doesNotMatch(horizonSrc, /MeshPhysicalMaterial/)
  assert.doesNotMatch(horizonSrc, /MeshStandardMaterial/)

  // Verify all 6 Sri Lankan landmarks & Dev 3D Inspector from commit ad91549 are synced
  for (const landmark of [
    'LotusTower',
    'ColomboSkyline',
    'RuwanwelisayaChaitya',
    'SigiriyaRockFortress',
    'GalleFort',
    'SriPadaSummitShrine',
  ]) {
    assert.ok(horizonSrc.includes(landmark), `Missing Sri Lankan landmark: ${landmark}`)
  }
  assert.match(worldSrc, /setDevFreeCam/)
  assert.match(worldSrc, /teleportDevCamera/)
  assert.match(worldSrc, /getDevTelemetry/)
  assert.ok(fs.existsSync(path.resolve(import.meta.dirname, '../docs/hatom-performance-architecture.md')))

  // Unified gsap.ticker loop (zero competing requestAnimationFrame calls)
  assert.doesNotMatch(worldSrc, /requestAnimationFrame\s*\(/)
  assert.match(worldSrc, /gsap\.ticker\.add/)
  assert.doesNotMatch(cursorSrc, /requestAnimationFrame\s*\(/)
  assert.match(cursorSrc, /gsap\.ticker\.add/)
  assert.match(cursorSrc, /if \(!mounted\) return null/)

  // InstancedMesh batching, compileScene warm-up, visibilitychange, antialias: false, autoReset: false, 0.25x bloom
  assert.match(worldSrc, /new THREE\.InstancedMesh/)
  assert.match(worldSrc, /public compileScene\(\)/)
  assert.match(worldSrc, /visibilitychange/)
  assert.match(worldSrc, /antialias:\s*false/)
  assert.match(worldSrc, /renderer\.info\.autoReset\s*=\s*false/)
  assert.match(worldSrc, /width \* 0\.25/)

  // Non-Hatom animations and mismatched VEYL archive files are completely removed
  assert.equal(fs.existsSync(path.join(SRC_DIR, 'utils/tiltCard.ts')), false)
  assert.equal(fs.existsSync(path.join(SRC_DIR, 'components/ArchiveSection.tsx')), false)
  assert.equal(fs.existsSync(path.join(SRC_DIR, 'archive.css')), false)
  assert.doesNotMatch(cssSrc, /\.cf-tilt-card|\.cf-magnetic|\.cf-laser-line|\.cf-lead__corner/)
})

test('gpuTier enforces Hatom DPR caps, bloom gating, and Tier 0 pruning', () => {
  assert.equal(classifyGpuTier({ rendererLabel: 'Google SwiftShader' }), 0)
  assert.equal(classifyGpuTier({ rendererLabel: 'Apple M3 Pro', hardwareConcurrency: 12, deviceMemory: 16 }), 3)
  assert.equal(classifyGpuTier({ rendererLabel: 'Generic Mobile GPU', isTouch: true, hardwareConcurrency: 4, deviceMemory: 2 }), 1)

  const t0 = buildCapabilityProfile(0, true)
  assert.equal(t0.maxDpr, 1.0)
  assert.equal(t0.enableBloom, false)
  assert.equal(t0.enableExtraTerrain, false)

  const t1 = buildCapabilityProfile(1, true)
  assert.equal(t1.maxDpr, 1.0)
  assert.equal(t1.enableBloom, false)

  const t3 = buildCapabilityProfile(3, false)
  assert.equal(t3.maxDpr, 1.4)
  assert.equal(t3.enableBloom, true)
  assert.equal(t3.enableExtraTerrain, true)
})

test('computePhaseFrame computes all 5 hero phases AND continuous full-site post-hero stages', () => {
  for (let i = 0; i < 5; i++) {
    const f = computePhaseFrame(i / 4, 0, 0, 0)
    assert.equal(f.activePhase, i)
    assert.ok(Number.isFinite(f.cameraPos[0]) && Number.isFinite(f.cameraPos[2]))
    assert.equal(f.monochromeAmount, 0)
  }

  // Hero Phase 01..05 checks
  const p1 = computePhaseFrame(0, 0, 0, 0)
  assert.ok(p1.orbOpacity > 0.9)
  assert.equal(p1.ambientDim, 0)

  const p5 = computePhaseFrame(1, 0, 0, 0)
  assert.ok(p5.monolithReveal > 0.9)
  assert.ok(p5.portalGlow > 0.8)

  // Post-hero continuous full-site 10-phase story stages (u in 4..9)
  const aboutStage = computePhaseFrame(1, 0, 0, 0.2) // u = 5 (Phase 06 #about)
  assert.ok(aboutStage.hyperRingsReveal > 0.35)
  assert.ok(aboutStage.ambientDim > 0.25)

  const capStage = computePhaseFrame(1, 0, 0, 0.6) // u = 7 (Phase 08 #capabilities)
  assert.ok(capStage.cityRise > 0.5)

  const contactFinale = computePhaseFrame(1, 0, 0, 1.0) // u = 9 (Phase 10 #contact finale)
  assert.ok(contactFinale.wordmarkReveal > 0.9)
  assert.ok(contactFinale.portalGlow > 0.6)

  // Click & Hold ramps FOV zoom, RGB shift, and glitch intensity
  const held = computePhaseFrame(0, 1, 0, 0)
  assert.ok(held.cameraFov < p1.cameraFov - 10)
  assert.ok(held.rgbShift > p1.rgbShift * 4)
  assert.ok(held.glitchIntensity > 0.7)

  // Hyper-Dimension engages monochrome steel grading & sweeping orbital rings
  const hyper = computePhaseFrame(0.5, 0, 1, 0)
  assert.ok(hyper.monochromeAmount > 0.85)
  assert.equal(hyper.hyperRingsReveal, 1)

  // Non-finite inputs clamp safely
  const safe = computePhaseFrame(Number.NaN, -2, 5, Number.POSITIVE_INFINITY)
  assert.equal(safe.scrollProgress, 0)
  assert.ok(Number.isFinite(safe.cameraFov))
})

test('Legacy Hatom 3D modules remain SSR-importable without throwing in Node', async () => {
  const vite = await createServer({
    server: { middlewareMode: true },
    appType: 'custom',
    logLevel: 'silent',
  })
  try {
    const expMod = await vite.ssrLoadModule('/src/components/HatomExperience.tsx')
    const expHtml = renderToStaticMarkup(
      React.createElement(expMod.default, {
        entered: true,
        activePhase: 0,
        onPhaseChange: () => {},
        onLoadProgress: () => {},
        onLoadComplete: () => {},
        onStageVisibilityChange: () => {},
        onNavigateHref: () => {},
        scrollTrackRef: { current: null },
      }),
    )
    assert.match(expHtml, /cf-global-webgl/)
  } finally {
    await vite.close()
  }
})
