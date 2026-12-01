import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'
import { maskSceneConfig } from '../src/data/maskScene.ts'
import { bindMaskScrollScrub } from '../src/utils/maskTimeline.ts'

async function loadMaskSceneModule() {
  const vite = await createServer({
    server: { middlewareMode: true },
    appType: 'custom',
    logLevel: 'silent',
  })
  const mod = await vite.ssrLoadModule('/src/components/MaskScrollScene.tsx')
  return { vite, mod }
}

async function renderMaskScene(props: Record<string, unknown> = {}): Promise<string> {
  const { vite, mod } = await loadMaskSceneModule()
  try {
    const MaskScrollScene = mod.default
    return renderToStaticMarkup(React.createElement(MaskScrollScene, props))
  } finally {
    await vite.close()
  }
}

test('renders 50/50 clip-path halves, monochrome feColorMatrix, and zero top/bottom text by default', async () => {
  const html = await renderMaskScene()
  assert.match(html, /id="cfMaskRedTintMatrix"/)
  assert.match(html, /1\.280 0 0 0 0  0 1\.280 0 0 0  0 0 1\.320 0 0  0 0 0 1 0/)
  assert.match(html, /inset\(0 49\.8% 0 0\)/)
  assert.match(html, /inset\(0 0 0 49\.8%\)/)
  assert.doesNotMatch(html, /<h2\b|cf-mask-heading-wrap/)
  assert.match(html, /role="img"[^>]*aria-label="Layered traditional Sri Lankan Gini Raksha/)
  assert.match(html, /height:340vh/)
  assert.match(html, /cf-mask-backdrop/)
  assert.match(html, /cf-mask-dust/)
  assert.doesNotMatch(html, /cross-mark\.svg/)

  const cssPath = path.resolve(import.meta.dirname, '../src/App.css')
  const css = fs.readFileSync(cssPath, 'utf8')
  const maskCss = css.slice(css.indexOf('SRI LANKAN MASK SCROLL SCENE'))
  assert.doesNotMatch(maskCss, /sepia\(|hue-rotate\(|rgba\(168,\s*18,\s*18|rgba\(217,\s*22,\s*22/)
  assert.match(maskCss, /margin-top:\s*-132vh/)
})

test('forceReducedMotion renders static split showcase without 340vh sticky scroll lock', async () => {
  const html = await renderMaskScene({ forceReducedMotion: true })
  assert.match(html, /data-reduced-motion="true"/)
  assert.doesNotMatch(html, /height:340vh/)
})

test('omits broken layer images cleanly and handles empty headline copy without empty masks', async () => {
  const customConfig = {
    ...maskSceneConfig,
    topHeading: '   ',
    bottomHeading: '',
  }
  const html = await renderMaskScene({
    config: customConfig,
    initialHiddenSrcs: ['/masks/gurulu-3d.webp'],
  })
  assert.doesNotMatch(html, /\/masks\/gurulu-3d\.webp/)
  assert.match(html, /\/masks\/raksha-outer\.webp/)
  assert.doesNotMatch(html, /cf-mask-word-mask/)
})

test('bindMaskScrollScrub wires config.scrubSeconds onto a gsap.to playhead tween and syncs initial progress', () => {
  const progressed: number[] = []
  let capturedVars: Record<string, unknown> | null = null

  const fakeGsap = {
    to(_target: { progress: number }, vars: Record<string, unknown>) {
      capturedVars = vars
      return {
        scrollTrigger: { progress: 0.48 },
      }
    },
  }

  const fakeOuter = {} as HTMLElement
  bindMaskScrollScrub(fakeGsap, fakeOuter, maskSceneConfig, (p: number) => {
    progressed.push(p)
  })

  assert.ok(capturedVars, 'Expected gsap.to to be called for smoothed scrub')
  const stVars = (capturedVars as Record<string, unknown>).scrollTrigger as Record<string, unknown>
  assert.equal(stVars.scrub, 1.15)
  assert.deepEqual(progressed, [0.48])

  const tsxPath = path.resolve(import.meta.dirname, '../src/components/MaskScrollScene.tsx')
  const tsx = fs.readFileSync(tsxPath, 'utf8')
  assert.match(tsx, /\bbindMaskScrollScrub\(gsap,\s*outer,\s*config,/)
})

test('.cf-mask-sticky uses stable 100vh + 100svh without 100dvh URL-bar override', () => {
  const cssPath = path.resolve(import.meta.dirname, '../src/App.css')
  const css = fs.readFileSync(cssPath, 'utf8')
  const stickyBlock = css.match(/\.cf-mask-sticky\s*\{[^}]+\}/)
  assert.ok(stickyBlock, 'Expected .cf-mask-sticky rule in App.css')
  assert.match(stickyBlock[0], /height:\s*100vh;[\s\S]*height:\s*100svh;/)
  assert.doesNotMatch(stickyBlock[0], /100dvh/)
})

test('MaskScrollScene useEffect re-applies initialState when reduced toggles true after scroll', () => {
  const tsxPath = path.resolve(import.meta.dirname, '../src/components/MaskScrollScene.tsx')
  const tsx = fs.readFileSync(tsxPath, 'utf8')
  assert.match(tsx, /if\s*\(\s*reduced\s*\)\s*\{\s*applyFrameState\(initialState\)/)
})
