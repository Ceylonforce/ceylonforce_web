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

async function shoot(name, width, height, stops) {
  const page = await browser.newPage({ viewport: { width, height } })
  const problems = []
  page.on('console', (m) => {
    if (m.type() === 'error' || m.type() === 'warning') problems.push(`[${m.type()}] ${m.text()}`)
  })
  page.on('pageerror', (e) => problems.push(`[pageerror] ${e.message}`))
  await page.goto('http://localhost:5199', { waitUntil: 'load' })
  await page.waitForSelector('.cf-loader', { state: 'detached', timeout: 20000 }).catch(() => {})
  await page.waitForTimeout(1800)

  for (const [label, y] of stops) {
    await page.evaluate((yy) => window.scrollTo(0, yy), y)
    await page.waitForTimeout(2100)
    await page.screenshot({ path: `${OUT}/${name}-${label}.png` })
  }
  console.log(`${name} problems:`, problems.length ? problems : 'none')
  await page.close()
}

const vh = 900
const maskRange = 3.6 * vh - vh
await shoot('desktop', 1440, 900, [
  ['01-open', 0],
  ['02-early', Math.round(0.12 * maskRange)],
  ['03-split', Math.round(0.45 * maskRange)],
  ['04-reveal', Math.round(0.6 * maskRange)],
  ['05-robot', Math.round(0.85 * maskRange)],
  ['06-exit', Math.round(0.97 * maskRange)],
  ['07-hero', Math.round(3.6 * vh + 0.5 * (2.4 * vh - vh))],
  ['08-force', Math.round(6.1 * vh)],
  ['09-industries', Math.round(7.4 * vh)],
  ['10-contact', Math.round(9.6 * vh)],
])

const mvh = 844
const mMaskRange = 3.6 * mvh - mvh
await shoot('mobile', 390, 844, [
  ['01-open', 0],
  ['02-split', Math.round(0.45 * mMaskRange)],
  ['03-robot', Math.round(0.85 * mMaskRange)],
  ['04-hero', Math.round(3.6 * mvh + 0.5 * (2.4 * mvh - mvh))],
  ['05-force', Math.round(6.1 * mvh)],
])

await browser.close()
console.log('done')