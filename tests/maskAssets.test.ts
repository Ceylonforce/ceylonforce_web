import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { maskSceneConfig } from '../src/data/maskScene.ts'

const PUBLIC_DIR = path.resolve(import.meta.dirname, '../public')

function assertPureMonochromeHexColors(svgSource: string, label: string): void {
  const hexMatches = svgSource.match(/#[0-9a-fA-F]{6}\b/g) ?? []
  assert.ok(hexMatches.length > 0, `Expected hex colors in ${label}`)
  for (const hex of hexMatches) {
    const r = Number.parseInt(hex.slice(1, 3), 16)
    const g = Number.parseInt(hex.slice(3, 5), 16)
    const b = Number.parseInt(hex.slice(5, 7), 16)
    const spread = Math.max(r, g, b) - Math.min(r, g, b)
    assert.ok(spread <= 6, `Non-monochrome color ${hex} found in ${label} (RGB spread ${spread})`)
  }
}

test('all v1 Sri Lankan mask SVGs exist, use pure black-and-white monochrome hexes, and stay under 40KB', () => {
  const rigUrls = [
    ...maskSceneConfig.splitLayers.map((l) => l.src),
    maskSceneConfig.centerLayer.src,
    maskSceneConfig.chevrons.topSrc,
    maskSceneConfig.chevrons.bottomSrc,
  ]
  let totalBytes = 0

  for (const url of rigUrls) {
    const filePath = path.join(PUBLIC_DIR, url)
    assert.equal(fs.existsSync(filePath), true, `Missing asset: ${url}`)
    const raw = fs.readFileSync(filePath, 'utf8')
    totalBytes += Buffer.byteLength(raw, 'utf8')
    assert.match(raw, /<svg[^>]*xmlns="http:\/\/www\.w3\.org\/2000\/svg"/)
    assert.match(raw, /<svg[^>]*viewBox="0 0 800 800"/)
    const withoutXmlns = raw.replace(/xmlns="http:\/\/www\.w3\.org\/2000\/svg"/g, '')
    assert.doesNotMatch(withoutXmlns, /<image\b|https?:\/\//i)
    assert.match(raw, /<(path|polygon|circle|ellipse)\b/)
    assertPureMonochromeHexColors(raw, url)
  }

  const crossPath = path.join(PUBLIC_DIR, maskSceneConfig.crossSrc)
  assert.equal(fs.existsSync(crossPath), true)
  const crossRaw = fs.readFileSync(crossPath, 'utf8')
  totalBytes += Buffer.byteLength(crossRaw, 'utf8')
  assert.match(crossRaw, /<svg[^>]*xmlns="http:\/\/www\.w3\.org\/2000\/svg"/)
  assert.match(crossRaw, /<svg[^>]*viewBox="0 0 24 24"/)
  assertPureMonochromeHexColors(crossRaw, maskSceneConfig.crossSrc)
  assert.ok(totalBytes < 40_960, `Total SVG size ${totalBytes}B exceeds 40KB budget`)
})
