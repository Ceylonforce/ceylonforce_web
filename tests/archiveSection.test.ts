import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'
import { ARCHIVE_ITEMS } from '../src/data/archiveItems.ts'
import {
  computeArchiveScrollState,
  type ArchiveStageGeometry,
} from '../src/utils/archiveChoreography.ts'

const SRC_DIR = path.resolve(import.meta.dirname, '../src')
const PUBLIC_DIR = path.resolve(import.meta.dirname, '../public')

const MOCK_GEOMETRY: ArchiveStageGeometry = {
  stageWidth: 1440,
  stageBox: { x: 0, y: 136, w: 634, h: 764 },
  thumbBoxes: Array.from({ length: 7 }, (_, idx) => ({
    x: 706 + idx * 96,
    y: 236,
    w: 86,
    h: 86,
  })),
}

async function renderArchiveSection(): Promise<string> {
  const vite = await createServer({
    server: { middlewareMode: true },
    appType: 'custom',
    logLevel: 'silent',
  })
  try {
    const mod = await vite.ssrLoadModule('/src/components/ArchiveSection.tsx')
    const ArchiveSection = mod.default
    return renderToStaticMarkup(React.createElement(ArchiveSection))
  } finally {
    await vite.close()
  }
}

test('App.tsx renders ArchiveSection after ForceSection and before Industries', () => {
  const appSource = fs.readFileSync(path.join(SRC_DIR, 'App.tsx'), 'utf8')
  const forceIdx = appSource.indexOf('<ForceSection')
  const archiveIdx = appSource.indexOf('<ArchiveSection')
  const industriesIdx = appSource.indexOf('<Industries')

  assert.ok(forceIdx !== -1 && archiveIdx !== -1 && industriesIdx !== -1)
  assert.ok(forceIdx < archiveIdx, 'ArchiveSection must follow ForceSection')
  assert.ok(archiveIdx < industriesIdx, 'ArchiveSection must precede Industries')
})

test('ARCHIVE_ITEMS contains 7 CeylonForce verticals with valid image assets', () => {
  assert.equal(ARCHIVE_ITEMS.length, 7)
  assert.deepEqual(
    ARCHIVE_ITEMS.map((item) => item.id),
    ['001', '002', '003', '004', '005', '006', '007'],
  )
  assert.deepEqual(
    ARCHIVE_ITEMS.map((item) => item.year),
    ['01', '02', '03', '04', '05', '06', '07'],
  )
  assert.deepEqual(
    ARCHIVE_ITEMS.map((item) => item.title),
    [
      'TECHNOLOGY',
      'RETAIL',
      'TRADING',
      'AUTOMOBILE',
      'REAL ESTATE',
      'MEDIA & CREATIVE',
      'DIGITAL ASSETS',
    ],
  )
  for (const item of ARCHIVE_ITEMS) {
    assert.ok(item.capabilities.length > 0, `${item.title} must include capabilities`)
    assert.ok(item.image.startsWith('/images/archive/'), `${item.title} must have archive image path`)
    const imageFile = path.join(PUBLIC_DIR, item.image.replace(/^\//, ''))
    assert.ok(fs.existsSync(imageFile), `Missing image asset: ${imageFile}`)
  }
})

test('archive.css scopes all selectors under .archive-page and uses absolute topbar', () => {
  const cssSource = fs.readFileSync(path.join(SRC_DIR, 'archive.css'), 'utf8')
  assert.doesNotMatch(cssSource, /(^|\s):root\b/m)
  assert.doesNotMatch(cssSource, /(^|\s)body\b/m)
  assert.doesNotMatch(cssSource, /(^|\s)\*\s*\{/m)
  assert.match(cssSource, /\.archive-page\s+\.topbar\s*\{[\s\S]*position:\s*absolute;/)
  assert.doesNotMatch(cssSource, /\.archive-page\s+\.topbar\s*\{[\s\S]*position:\s*fixed;/)
})

test('ArchiveSection renders split-screen SSR markup with flying specimen and scrubber fill', async () => {
  const html = await renderArchiveSection()
  assert.match(html, /C E Y L O N \/ F O R C E \./)
  assert.match(html, /07 INDUSTRIES\. ONE FORCE\./)
  assert.match(html, /CEYLONFORCE \/ HOLDINGS ARCHIVE/)
  assert.match(html, /TECHNOLOGY/)
  assert.match(html, /Custom Web Development/)
  assert.match(html, /class="flying-specimen"/)
  assert.match(html, /class="scrubber-fill"/)
  assert.equal((html.match(/class="specimen-img(?:\s|")/g) ?? []).length, 7)
  assert.equal((html.match(/class="thumb-img(?:\s|")/g) ?? []).length, 7)
  assert.equal((html.match(/class="flying-specimen__img(?:\s|")/g) ?? []).length, 7)
  assert.equal((html.match(/class="thumb-btn(?:\s|")/g) ?? []).length, 7)
  assert.equal((html.match(/class="year-btn(?:\s|")/g) ?? []).length, 7)
})

test('computeArchiveScrollState settles cleanly at all 7 integer vertical stops', () => {
  for (let k = 0; k < 7; k++) {
    const frame = computeArchiveScrollState(k / 6, 7, MOCK_GEOMETRY)
    assert.equal(frame.displayIndex, k)
    assert.equal(frame.outgoingInstalledIndex, k)
    assert.equal(frame.outgoingXPercent, 0)
    assert.equal(frame.flyerVisible, false)
    assert.equal(frame.metaOpacity, 1)
  }
})

test('computeArchiveScrollState lifts thumbnail on right then glides into left hero stage', () => {
  // Phase 1: Thumbnail lift & pop around t = 0.34 on segment 0 -> 1
  const popFrame = computeArchiveScrollState(0.34 / 6, 7, MOCK_GEOMETRY)
  assert.equal(popFrame.flyerVisible, true)
  assert.equal(popFrame.flyerIndex, 1)
  assert.ok(popFrame.flyerBox.w > MOCK_GEOMETRY.thumbBoxes[1].w * 1.8)
  assert.ok(popFrame.flyerBox.x >= MOCK_GEOMETRY.stageBox.w)

  // Midpoint: metadata clears cleanly at t = 0.50
  const midFrame = computeArchiveScrollState(0.5 / 6, 7, MOCK_GEOMETRY)
  assert.equal(midFrame.metaOpacity, 0)
  assert.equal(midFrame.displayIndex, 1)

  // Phase 2: Cross-stage glide toward left visual-pane at t = 0.65 while outgoing slides left
  const glideFrame = computeArchiveScrollState(0.65 / 6, 7, MOCK_GEOMETRY)
  assert.equal(glideFrame.flyerVisible, true)
  assert.ok(glideFrame.flyerBox.x < popFrame.flyerBox.x)
  assert.ok(glideFrame.flyerBox.w > popFrame.flyerBox.w)
  assert.ok(glideFrame.outgoingXPercent < -25 && glideFrame.outgoingXPercent > -100)

  // Safe clamping for non-finite / out-of-bounds progress
  const nanFrame = computeArchiveScrollState(Number.NaN, 7, MOCK_GEOMETRY)
  assert.equal(nanFrame.progress, 0)
  assert.equal(nanFrame.displayIndex, 0)
})
