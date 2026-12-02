import sharp from 'sharp'
import fs from 'node:fs'

const SIZE = 1024
const BG_THRESHOLD = 26

async function processAsset(src, dest, coverage) {
  const img = sharp(src).grayscale()
  const { data, info } = await img.raw().toBuffer({ resolveWithObject: true })
  const { width, height, channels } = info
  const alpha = new Uint8Array(width * height).fill(255)

  const lum = (i) => data[i * channels]
  const visited = new Uint8Array(width * height)
  const stack = []
  for (let x = 0; x < width; x++) {
    stack.push(x, (height - 1) * width + x)
  }
  for (let y = 0; y < height; y++) {
    stack.push(y * width, y * width + width - 1)
  }
  while (stack.length) {
    const p = stack.pop()
    if (visited[p]) continue
    visited[p] = 1
    if (lum(p) >= BG_THRESHOLD) continue
    alpha[p] = 0
    const x = p % width
    const y = (p / width) | 0
    if (x > 0) stack.push(p - 1)
    if (x < width - 1) stack.push(p + 1)
    if (y > 0) stack.push(p - width)
    if (y < height - 1) stack.push(p + width)
  }

  let minX = width, minY = height, maxX = 0, maxY = 0
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (alpha[y * width + x] > 0) {
        if (x < minX) minX = x
        if (x > maxX) maxX = x
        if (y < minY) minY = y
        if (y > maxY) maxY = y
      }
    }
  }

  const rgba = Buffer.alloc(width * height * 4)
  for (let p = 0; p < width * height; p++) {
    const v = data[p * channels]
    rgba[p * 4] = v
    rgba[p * 4 + 1] = v
    rgba[p * 4 + 2] = v
    rgba[p * 4 + 3] = alpha[p]
  }

  const cropW = maxX - minX + 1
  const cropH = maxY - minY + 1
  const targetW = Math.round(SIZE * coverage)
  const targetH = Math.round((cropH / cropW) * targetW)
  const resized = await sharp(rgba, { raw: { width, height, channels: 4 } })
    .extract({ left: minX, top: minY, width: cropW, height: cropH })
    .resize(targetW, targetH, { fit: 'fill' })
    .raw()
    .toBuffer()

  const left = Math.round((SIZE - targetW) / 2)
  const top = Math.round(SIZE * 0.52 - targetH / 2)
  const out = await sharp({
    create: { width: SIZE, height: SIZE, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } },
  })
    .composite([{ input: resized, raw: { width: targetW, height: targetH, channels: 4 }, left, top }])
    .webp({ quality: 84, effort: 6 })
    .toBuffer()

  fs.writeFileSync(dest, out)
  console.log(dest, `${(out.length / 1024).toFixed(0)}KB`, `content ${targetW}x${targetH}`)
}

await processAsset('vibe_images/mayura-raksha-mask_1796211440527_29e57ad9.png', 'public/masks/mayura-3d.webp', 0.6)
await processAsset('vibe_images/naga-raksha-mask_1796211472413_9a356e69.png', 'public/masks/naga-3d.webp', 0.42)
await processAsset('vibe_images/ai-robot-face_1796211490953_814a4126.png', 'public/masks/ai-core.webp', 0.46)