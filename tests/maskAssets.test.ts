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

test('sculptural mask WebP layers and geometric monochrome SVGs exist, are valid, and stay within budget', () => {
  const webpUrls = [
    ...maskSceneConfig.splitLayers.map((l) => l.src),
    maskSceneConfig.centerLayer.src,
  ]
  let totalWebpBytes = 0

  for (const url of webpUrls) {
    assert.match(url, /\.webp$/, `Expected WebP sculpture path for ${url}`)
    const filePath = path.join(PUBLIC_DIR, url)
    assert.equal(fs.existsSync(filePath), true, `Missing WebP asset: ${url}`)
    const buf = fs.readFileSync(filePath)
    totalWebpBytes += buf.byteLength
    assert.equal(buf.subarray(0, 4).toString('ascii'), 'RIFF', `Invalid RIFF header in ${url}`)
    assert.equal(buf.subarray(8, 12).toString('ascii'), 'WEBP', `Invalid WEBP header in ${url}`)
    assert.ok(buf.byteLength > 5_000, `Unexpectedly tiny WebP asset: ${url}`)
  }

  assert.ok(
    totalWebpBytes < 900_000,
    `Total WebP payload ${totalWebpBytes}B exceeds 900KB budget`,
  )

  const svgChecks: [string, RegExp][] = [
    [maskSceneConfig.chevrons.topSrc, /<svg[^>]*viewBox="0 0 800 800"/],
    [maskSceneConfig.chevrons.bottomSrc, /<svg[^>]*viewBox="0 0 800 800"/],
    [maskSceneConfig.crossSrc, /<svg[^>]*viewBox="0 0 24 24"/],
  ]

  for (const [url, viewBoxPattern] of svgChecks) {
    const filePath = path.join(PUBLIC_DIR, url)
    assert.equal(fs.existsSync(filePath), true, `Missing SVG asset: ${url}`)
    const raw = fs.readFileSync(filePath, 'utf8')
    assert.match(raw, /<svg[^>]*xmlns="http:\/\/www\.w3\.org\/2000\/svg"/)
    assert.match(raw, viewBoxPattern)
    const withoutXmlns = raw.replace(/xmlns="http:\/\/www\.w3\.org\/2000\/svg"/g, '')
    assert.doesNotMatch(withoutXmlns, /<image\b|https?:\/\//i)
    assertPureMonochromeHexColors(raw, url)
  }
})
