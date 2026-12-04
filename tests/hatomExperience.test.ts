import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'
import { EXPERIENCE_PHASES, HYPER_NARRATIVE_LINES } from '../src/data/phases.ts'
import { computePhaseFrame } from '../src/utils/phaseTimeline.ts'

const PUBLIC_DIR = path.resolve(import.meta.dirname, '../public')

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

test('computePhaseFrame computes all 5 phases, Click & Hold warp, and Hyper-Dimension cleanly', () => {
  for (let i = 0; i < 5; i++) {
    const f = computePhaseFrame(i / 4, 0, 0)
    assert.equal(f.activePhase, i)
    assert.ok(Number.isFinite(f.cameraPos[0]) && Number.isFinite(f.cameraPos[2]))
    assert.equal(f.monochromeAmount, 0)
  }

  // Phase 01 has visible plasma orb; Phase 05 has monolith & portals
  const p1 = computePhaseFrame(0, 0, 0)
  assert.ok(p1.orbOpacity > 0.9)
  assert.equal(p1.monolithReveal, 0)

  const p3 = computePhaseFrame(0.5, 0, 0)
  assert.ok(p3.wordmarkReveal > 0.5)

  const p4 = computePhaseFrame(0.75, 0, 0)
  assert.ok(p4.cityRise > 0.5)

  const p5 = computePhaseFrame(1, 0, 0)
  assert.ok(p5.monolithReveal > 0.9)
  assert.ok(p5.portalGlow > 0.8)

  // Click & Hold ramps FOV zoom, RGB shift, and glitch intensity
  const held = computePhaseFrame(0, 1, 0)
  assert.ok(held.cameraFov < p1.cameraFov - 10)
  assert.ok(held.rgbShift > p1.rgbShift * 4)
  assert.ok(held.glitchIntensity > 0.7)

  // Hyper-Dimension engages monochrome steel grading & sweeping orbital rings
  const hyper = computePhaseFrame(0.5, 0, 1)
  assert.ok(hyper.monochromeAmount > 0.85)
  assert.equal(hyper.hyperRingsReveal, 1)

  // Non-finite inputs clamp safely
  const safe = computePhaseFrame(Number.NaN, -2, 5)
  assert.equal(safe.scrollProgress, 0)
  assert.ok(Number.isFinite(safe.cameraFov))
})

test('PreloaderPortal, HatomHUD, HatomMenu, and HatomExperience render SSR markup cleanly', async () => {
  const vite = await createServer({
    server: { middlewareMode: true },
    appType: 'custom',
    logLevel: 'silent',
  })
  try {
    const [portalMod, hudMod, menuMod, expMod] = await Promise.all([
      vite.ssrLoadModule('/src/components/PreloaderPortal.tsx'),
      vite.ssrLoadModule('/src/components/HatomHUD.tsx'),
      vite.ssrLoadModule('/src/components/HatomMenu.tsx'),
      vite.ssrLoadModule('/src/components/HatomExperience.tsx'),
    ])

    const portalHtml = renderToStaticMarkup(
      React.createElement(portalMod.default, {
        loadProgress: 100,
        assetsReady: true,
        reducedMotion: false,
        onEnter: () => {},
      }),
    )
    assert.match(portalHtml, /LOADING 5 PHASES/)
    assert.match(portalHtml, /CEYLONFORCE/)
    assert.match(portalHtml, /CLICK TO ENTER/)
    assert.match(portalHtml, /HEADPHONES RECOMMENDED/)

    const hudHtml = renderToStaticMarkup(
      React.createElement(hudMod.default, {
        activePhase: 0,
        inHeroStage: true,
        soundEnabled: false,
        menuOpen: false,
        onToggleSound: () => {},
        onToggleMenu: () => {},
        onSelectPhase: () => {},
        onNavigateHref: () => {},
      }),
    )
    assert.equal((hudHtml.match(/class="cf-hud__phase-dot/g) ?? []).length, 5)
    assert.match(hudHtml, /MENU/)
    assert.match(hudHtml, /Sound/)

    const menuHtml = renderToStaticMarkup(
      React.createElement(menuMod.default, {
        open: true,
        onClose: () => {},
        onNavigateHref: () => {},
      }),
    )
    assert.match(menuHtml, /THE FORCE/)
    assert.match(menuHtml, /VERTICALS/)
    assert.match(menuHtml, /START A PROJECT/)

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
    assert.match(expHtml, /PHASE 01/)
    assert.match(expHtml, /BUILDING DIGITAL SYSTEMS THAT SCALE/)
    assert.match(expHtml, /CLICK &amp; HOLD TO INSPECT THE FORCE/)
  } finally {
    await vite.close()
  }
})
