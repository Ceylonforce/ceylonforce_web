import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'

const ROOT_DIR = path.resolve(import.meta.dirname, '..')
const PUBLIC_DIR = path.join(ROOT_DIR, 'public')
const SRC_DIR = path.join(ROOT_DIR, 'src')

test('Security hygiene: internal Cost/Profit PDF is removed and no internal margins or broken wedding paths exist in src/data', () => {
  assert.equal(
    fs.existsSync(path.join(PUBLIC_DIR, 'Service_Pricing_Guide.pdf')),
    false,
    'public/Service_Pricing_Guide.pdf must be deleted so internal margins are not publicly accessible',
  )

  const dataFiles = fs.readdirSync(path.join(SRC_DIR, 'data')).filter((f) => f.endsWith('.ts'))
  for (const file of dataFiles) {
    const content = fs.readFileSync(path.join(SRC_DIR, 'data', file), 'utf8')
    assert.doesNotMatch(content, /Cost \(LKR\)|Profit \(LKR\)|Break-even example/i, `Leaked margin text in ${file}`)
    assert.doesNotMatch(content, /\/images\/digital-invitations\//, `Broken 404 image path in ${file}`)
    assert.doesNotMatch(
      content,
      /No advanced animations|No smart shortcut keys|Desktop responsive only|Only for \d/i,
      `Negative pricing copy still present in ${file}`,
    )
    assert.doesNotMatch(content, /stkn=|utm_source=qr|_t=ZS-/, `Social tracking params still present in ${file}`)
  }
})

test('Technical SEO: index.html, robots.txt, sitemap.xml, og-cover.png, and non-blocking fonts satisfy all audit rules', () => {
  const indexHtml = fs.readFileSync(path.join(ROOT_DIR, 'index.html'), 'utf8')

  assert.match(indexHtml, /<title>CeylonForce — Web, POS, E-Commerce &amp; Software Studio Sri Lanka<\/title>|<title>CeylonForce — Web, POS, E-Commerce & Software Studio Sri Lanka<\/title>/)
  assert.match(
    indexHtml,
    /<meta\s+name="description"\s+content="CeylonForce builds custom business websites, cloud POS systems, e-commerce stores, iOS apps, and 3D web experiences\. Based in Sri Lanka, delivering globally\."/,
  )
  assert.match(indexHtml, /<link\s+rel="canonical"\s+href="https:\/\/ceylonforce\.com\/"/)
  assert.match(indexHtml, /<meta\s+property="og:image"\s+content="https:\/\/ceylonforce\.com\/og-cover\.png"/)
  assert.match(indexHtml, /<meta\s+name="twitter:image"\s+content="https:\/\/ceylonforce\.com\/og-cover\.png"/)
  assert.doesNotMatch(indexHtml, /ceylonforce_logo_3d\.glb/, '3D GLB preload must be removed')
  assert.match(indexHtml, /Inter\+Tight/, 'Inter Tight grotesque font must load via non-blocking link in index.html')
  assert.match(indexHtml, /<noscript>[\s\S]*CeylonForce[\s\S]*<\/noscript>/, 'Semantic noscript fallback required for non-JS crawlers')

  // Validate JSON-LD structured data parses cleanly and uses active linked email
  const ldMatch = indexHtml.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)
  assert.ok(ldMatch, 'Missing application/ld+json script in index.html')
  const parsedLd = JSON.parse(ldMatch[1]) as { '@graph': Array<Record<string, unknown>> }
  assert.ok(Array.isArray(parsedLd['@graph']) && parsedLd['@graph'].length >= 3)
  const serializedLd = JSON.stringify(parsedLd)
  assert.match(serializedLd, /ceylonforce\.holdings@gmail\.com/)
  assert.match(serializedLd, /ProfessionalService/)
  assert.match(serializedLd, /OfferCatalog/)

  // Verify static public SEO assets exist
  assert.ok(fs.existsSync(path.join(PUBLIC_DIR, 'robots.txt')), 'Missing public/robots.txt')
  assert.ok(fs.existsSync(path.join(PUBLIC_DIR, 'sitemap.xml')), 'Missing public/sitemap.xml')
  assert.ok(fs.existsSync(path.join(PUBLIC_DIR, 'og-cover.png')), 'Missing public/og-cover.png')

  const robots = fs.readFileSync(path.join(PUBLIC_DIR, 'robots.txt'), 'utf8')
  assert.match(robots, /Sitemap:\s*https:\/\/ceylonforce\.com\/sitemap\.xml/)

  // Verify CSS does not use render-blocking @import or global 0.01ms !important anti-pattern
  const indexCss = fs.readFileSync(path.join(SRC_DIR, 'index.css'), 'utf8')
  assert.doesNotMatch(indexCss, /@import\s+url\(/)
  assert.doesNotMatch(indexCss, /animation-duration:\s*0\.01ms\s*!important/)
})

test('Inquiry brief builder formats selected package, scope chips, WhatsApp link, and mailto link cleanly', async () => {
  const mod = await import('../src/utils/inquiryBrief.ts')
  const brief = mod.formatInquiryMessage({
    name: 'Amal Perera',
    email: 'amal@company.lk',
    phone: '+94 77 123 4567',
    company: 'Lanka Retail Group',
    scopes: ['Point-of-Sale (POS)', 'E-Commerce'],
    selectedPackage: {
      title: 'Cloud POS — Premium',
      price: '74,900',
      currency: 'LKR',
    },
    message: 'Need multi-branch inventory sync for 3 stores in Colombo.',
  })

  assert.match(brief, /Amal Perera/)
  assert.match(brief, /Lanka Retail Group/)
  assert.match(brief, /Cloud POS — Premium \(LKR 74,900\)/)
  assert.match(brief, /Point-of-Sale \(POS\), E-Commerce/)
  assert.match(brief, /Need multi-branch inventory sync/)

  const waUrl = mod.buildWhatsAppInquiryUrl('https://wa.me/94768886044', brief)
  assert.ok(waUrl.startsWith('https://wa.me/94768886044?text='))
  assert.ok(decodeURIComponent(waUrl).includes('Cloud POS — Premium'))

  const mailUrl = mod.buildMailtoInquiryUrl('ceylonforce.holdings@gmail.com', 'Cloud POS — Premium', brief)
  assert.ok(mailUrl.startsWith('mailto:ceylonforce.holdings@gmail.com?subject='))
  assert.ok(decodeURIComponent(mailUrl).includes('Cloud POS — Premium'))
})

test('Categorized pricing schema covers 6 master categories, 20 tiers, E-Commerce footnote, Events add-ons, and 6 partner sectors', async () => {
  const indMod = await import('../src/data/industries.ts')
  assert.equal(indMod.PRICING_CATEGORIES.length, 6)

  const totalPackages = indMod.PRICING_CATEGORIES.reduce(
    (sum: number, cat: { packages: unknown[] }) => sum + cat.packages.length,
    0,
  )
  assert.equal(totalPackages, 20)

  const ecom = indMod.PRICING_CATEGORIES.find((c: { id: string }) => c.id === 'ecommerce')
  assert.ok(ecom?.footnote?.includes('3,900'))

  const events = indMod.PRICING_CATEGORIES.find((c: { id: string }) => c.id === 'events')
  assert.ok(Array.isArray(events?.addOns) && events.addOns.length >= 5)

  assert.equal(indMod.PARTNER_SECTORS.length, 6)
  const serializedSectors = JSON.stringify(indMod.PARTNER_SECTORS)
  assert.doesNotMatch(serializedSectors, /Coming Soon|waitlist/i)
})

test('Full App SSR renders strictly ONE h1, zero preloader/3D background, Master-Detail sections, and accessible scoped Contact form', async () => {
  const vite = await createServer({
    server: { middlewareMode: true },
    appType: 'custom',
    logLevel: 'silent',
  })
  try {
    const appMod = await vite.ssrLoadModule('/src/App.tsx')
    const html = renderToStaticMarkup(React.createElement(appMod.default))

    // Strict single <h1> rule across the entire rendered document
    const h1Matches = html.match(/<h1\b[^>]*>[\s\S]*?<\/h1>/gi) ?? []
    assert.equal(h1Matches.length, 1, `Expected exactly 1 <h1>, found ${h1Matches.length}: ${h1Matches.join(' | ')}`)
    const h1Text = h1Matches[0].replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim()
    assert.equal(h1Text, 'Custom Websites, POS & Software Built to Scale')

    // Zero click-gate preloader & zero 3D WebGL backdrop
    assert.doesNotMatch(html, /CLICK TO ENTER|HEADPHONES RECOMMENDED|cf-global-webgl/)
    assert.doesNotMatch(html, /Coming Soon|Join the waitlist/i)

    // Editorial parenthetical section anchors & core headings (WorkSection & Leadership label/numbering removed)
    assert.doesNotMatch(html, /\(Selected work\)/)
    assert.doesNotMatch(html, /\(Leadership\)/)
    assert.doesNotMatch(html, /ed-lead-card__idx/)
    for (const label of [
      '(About us)',
      '(Solutions &amp; LKR pricing)',
      '(Capabilities)',
      '(Get in touch)',
    ]) {
      assert.ok(html.includes(label), `Missing editorial section label: ${label}`)
    }

    assert.match(html, /One Studio\./i)
    assert.match(html, /ceylonforce\.holdings@gmail\.com/)
    assert.match(html, /Thenuja Vilothmin Ganganath/)
    assert.match(html, /Kaveesha Thejan Disanayaka/)

    // Accessible Contact form with required brief inputs
    assert.match(html, /<form\b/)
    assert.match(html, /id="cf-name"/)
    assert.match(html, /id="cf-email"/)
    assert.match(html, /id="cf-message"/)
  } finally {
    await vite.close()
  }
})
