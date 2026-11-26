import test from 'node:test'
import assert from 'node:assert/strict'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'
import { maskSceneConfig } from '../src/data/maskScene.ts'

async function renderMaskScene(props: Record<string, unknown> = {}): Promise<string> {
  const vite = await createServer({
    server: { middlewareMode: true },
    appType: 'custom',
    logLevel: 'silent',
  })
  try {
    const mod = await vite.ssrLoadModule('/src/components/MaskScrollScene.tsx')
    const MaskScrollScene = mod.default
    return renderToStaticMarkup(React.createElement(MaskScrollScene, props))
  } finally {
    await vite.close()
  }
}

test('renders 50/50 clip-path halves, static feColorMatrix, and accessible headings', async () => {
  const html = await renderMaskScene()
  assert.match(html, /id="cfMaskRedTintMatrix"/)
  assert.match(html, /1\.850 0 0 0 0  0 0\.280 0 0 0  0 0 0\.200 0 0  0 0 0 1 0/)
  assert.match(html, /inset\(0 49\.8% 0 0\)/)
  assert.match(html, /inset\(0 0 0 49\.8%\)/)
  assert.match(html, /aria-label="DON(?:'|&#x27;|&#39;)T JUST GET PEOPLE(?:'|&#x27;|&#39;)S ATTENTION\.\.\."/)
  assert.match(html, /aria-label="\.\.\.GET INSIDE THEIR HEADS\."/)
  assert.match(html, /role="img"[^>]*aria-label="Layered traditional Sri Lankan Raksha mask/)
  assert.match(html, /height:320vh/)
})

test('forceReducedMotion renders static split showcase without 320vh sticky scroll lock', async () => {
  const html = await renderMaskScene({ forceReducedMotion: true })
  assert.match(html, /data-reduced-motion="true"/)
  assert.doesNotMatch(html, /height:320vh/)
})

test('omits broken layer images cleanly and handles empty headline copy without empty masks', async () => {
  const customConfig = {
    ...maskSceneConfig,
    topHeading: '   ',
    bottomHeading: '',
  }
  const html = await renderMaskScene({
    config: customConfig,
    initialHiddenSrcs: ['/masks/face-inner.svg'],
  })
  assert.doesNotMatch(html, /\/masks\/face-inner\.svg/)
  assert.match(html, /\/masks\/raksha-outer\.svg/)
  assert.doesNotMatch(html, /cf-mask-word-mask/)
})
