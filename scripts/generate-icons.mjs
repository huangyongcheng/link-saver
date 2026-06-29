import sharp from 'sharp'
import { writeFileSync } from 'fs'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))

// Design #6: red background + yellow star, rounded corners
const svg = (size) => {
  const r = Math.round(size * 0.25) // 25% corner radius
  // Star points scaled to current size, centered
  const s = size / 64  // scale factor from 64px base
  const star = [
    [32, 13], // top
    [36.4, 26.2], [49, 26.2], // right arm
    [38, 34.2], [42.2, 47.3], // lower right
    [32, 40.5], // center bottom
    [20.8, 47.3], [25.1, 34.2], // lower left
    [15, 26.2], [27.6, 26.2]  // left arm
  ].map(([x, y]) => [x * s, y * s])

  const [t, r1, r2, lr, ll1, cb, ll2, ul2, l1, l2] = star
  const d = `M${t[0]} ${t[1]}L${r1[0]} ${r1[1]}L${r2[0]} ${r2[1]}L${lr[0]} ${lr[1]}L${ll1[0]} ${ll1[1]}L${cb[0]} ${cb[1]}L${ll2[0]} ${ll2[1]}L${ul2[0]} ${ul2[1]}L${l1[0]} ${l1[1]}L${l2[0]} ${l2[1]}Z`

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <rect width="${size}" height="${size}" rx="${r}" fill="#dc2626"/>
  <path d="${d}" fill="#fef08a"/>
</svg>`
}

const sizes = [16, 32, 48, 128]
const outDir = resolve(__dirname, '../src/assets/icons')

for (const size of sizes) {
  const svgBuf = Buffer.from(svg(size))
  const outPath = resolve(outDir, `icon${size}.png`)
  await sharp(svgBuf, { density: 192 })
    .resize(size, size)
    .png()
    .toFile(outPath)
  console.log(`✓ icon${size}.png`)
}

console.log('Done — icons written to src/assets/icons/')
