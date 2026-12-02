import { chromium } from 'playwright-core'
import fs from 'node:fs'

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
const OUT = 'vibe_images/shots'
fs.mkdirSync(OUT, { recursive: true })

const browser = await chromium.launch({
  executablePath: CHROME,
  headless: true,
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--hide-scrollbars'],
})

const problems = []
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
page.on('console', (m) => {
  if (m.type() === 'error') problems.push(`[error] ${m.text()}`)
})
page.on('pageerror', (e) => problems.push(`[pageerror] ${e.message}`))
await page.goto('http://localhost:5199', { waitUntil: 'load' })
await page.waitForSelector('.cf-loader', { state: 'detached', timeout: 20000 }).catch(() => {})
await page.waitForTimeout(1500)

// Force statement spacing
await page.evaluate(() => document.querySelector('.cf-force__statement').scrollIntoView({ block: 'center' }))
await page.waitForTimeout(1800)
await page.screenshot({ path: `${OUT}/fix-force.png` })

// Hero mid — no top HUD behind nav
await page.evaluate(() => window.scrollTo(0, Math.round(3.6 * 900 + 0.5 * (2.4 * 900 - 900))))
await page.waitForTimeout(2000)
await page.screenshot({ path: `${OUT}/fix-hero.png` })

// Anchor jump: click CONTACT in nav, verify landing below nav
await page.click('.cf-nav__link[href="#contact"]')
await page.waitForTimeout(2500)
const landing = await page.evaluate(() => {
  const el = document.querySelector('#contact')
  const nav = document.querySelector('.cf-nav__inner')
  return { contactTop: Math.round(el.getBoundingClientRect().top), navBottom: Math.round(nav.getBoundingClientRect().bottom), scrollY: Math.round(window.scrollY) }
})
console.log('anchor landing:', JSON.stringify(landing))
await page.screenshot({ path: `${OUT}/fix-contact.png` })

// Brand anchor back to top
await page.click('.cf-nav__brand')
await page.waitForTimeout(2600)
console.log('back to top scrollY:', await page.evaluate(() => Math.round(window.scrollY)))
await page.close()

// Reduced motion static poster
const rmPage = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' })
rmPage.on('pageerror', (e) => problems.push(`[rm pageerror] ${e.message}`))
await rmPage.goto('http://localhost:5199', { waitUntil: 'load' })
await rmPage.waitForTimeout(1500)
await rmPage.screenshot({ path: `${OUT}/fix-reduced.png` })
await rmPage.close()

// Mobile force + hero
const mPage = await browser.newPage({ viewport: { width: 390, height: 844 } })
mPage.on('pageerror', (e) => problems.push(`[m pageerror] ${e.message}`))
await mPage.goto('http://localhost:5199', { waitUntil: 'load' })
await mPage.waitForSelector('.cf-loader', { state: 'detached', timeout: 20000 }).catch(() => {})
await mPage.waitForTimeout(1200)
await mPage.evaluate(() => document.querySelector('.cf-force__statement').scrollIntoView({ block: 'center' }))
await mPage.waitForTimeout(1600)
await mPage.screenshot({ path: `${OUT}/fix-mobile-force.png` })
await mPage.evaluate(() => window.scrollTo(0, Math.round(3.6 * 844 + 0.5 * (2.4 * 844 - 844))))
await mPage.waitForTimeout(1800)
await mPage.screenshot({ path: `${OUT}/fix-mobile-hero.png` })
await mPage.close()

await browser.close()
console.log('problems:', problems.length ? problems : 'none')