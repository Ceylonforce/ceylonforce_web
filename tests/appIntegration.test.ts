import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'

const SRC_DIR = path.resolve(import.meta.dirname, '../src')

test('App.tsx renders the redesigned CeylonForce studio sections in order', () => {
  const appSource = fs.readFileSync(path.join(SRC_DIR, 'App.tsx'), 'utf8')
  const order = [
    '<Navbar',
    '<HeroSection',
    '<ProjectsSection',
    '<StatementBanner',
    '<CapabilitiesShowcase',
    '<WhyCeylonForce',
    '<ProcessSection',
    '<LeadershipSection',
    '<InquirySection',
    '<SiteFooter',
  ]
  let prev = -1
  for (const tag of order) {
    const idx = appSource.indexOf(tag)
    assert.ok(idx > prev, `Expected ${tag} in order inside App.tsx`)
    prev = idx
  }
  assert.match(appSource, /\.\/styles\/studio\.css/)
  assert.match(appSource, /useLenis/)
  assert.match(appSource, /useStudioFlow/)

  const heroSource = fs.readFileSync(path.join(SRC_DIR, 'components/HeroSection.tsx'), 'utf8')
  assert.match(heroSource, /data-aifx="liquid-metal"/)
  assert.match(heroSource, /data-aifx-bg="#000000"/)

  const indexHtml = fs.readFileSync(path.resolve(SRC_DIR, '../index.html'), 'utf8')
  assert.match(indexHtml, /cdn\.aidesigner\.ai\/effects\/runtime\/v1\.js/)
})

test('Redesigned components render SSR markup cleanly with authentic CeylonForce info', async () => {
  const vite = await createServer({
    server: { middlewareMode: true },
    appType: 'custom',
    logLevel: 'silent',
  })
  try {
    const appMod = await vite.ssrLoadModule('/src/App.tsx')
    const html = renderToStaticMarkup(React.createElement(appMod.default))

    assert.match(html, /Engineering digital/)
    assert.match(html, /scale\./)
    assert.match(html, /CeylonForce Technology Suite/)
    assert.match(html, /Offline-ready POS/)
    assert.match(html, /Transforming ideas into/)
    assert.match(html, /How we bring systems to life/)
    assert.match(html, /Thenuja Vilothmin Ganganath/)
    assert.match(html, /Kaveesha Thejan Disanayaka/)
    assert.match(html, /Ready to scale your business\?/)
    assert.match(html, /ceylonforce\.holdings@gmail\.com/)
    assert.match(html, /\+94 76 888 6044/)
  } finally {
    await vite.close()
  }
})
