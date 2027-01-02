import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

import { chromium } from 'playwright-core'

const icons = JSON.parse(readFileSync('src/app/icons.json', 'utf8'))
const files = [...new Set(Object.values(icons))]
function image(path) {
  const type = path.endsWith('.png') ? 'png' : 'svg+xml'
  return `<img src="data:image/${type};base64,${readFileSync(`public${path}`).toString('base64')}">`
}
const size = 64
const columns = 12
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const page = await browser.newPage({
    colorScheme: 'light',
    viewport: {
      width: columns * size,
      height: Math.ceil(files.length / columns) * size,
    },
  })
  await page.setContent(`<style>${readFileSync('src/ui/tokens.css', 'utf8')}
    body { margin:0; display:grid; grid-template-columns:repeat(${columns},1fr); background:var(--subtle) }
    img { width:${size}px; height:${size}px; object-fit:contain }
  </style>${files.map(image).join('')}`)
  await page.evaluate(() => Promise.all([...document.images].map(img => img.decode())))
  const backgrounds = new Set()
  for (const theme of ['light', 'dark']) {
    await page.evaluate(theme => {
      document.documentElement.className = theme
    }, theme)
    assert.equal(await page.evaluate(() => getComputedStyle(document.documentElement).colorScheme), theme)
    const background = await page.evaluate(() => getComputedStyle(document.body).backgroundColor)
    assert.ok(!backgrounds.has(background), `Expected a distinct ${theme} tile background`)
    backgrounds.add(background)
    const png = await page.screenshot()
    const visible = await page.evaluate(
      async ({ data, size }) => {
        const bitmap = await createImageBitmap(await (await fetch(`data:image/png;base64,${data}`)).blob())
        const canvas = document.createElement('canvas')
        canvas.width = bitmap.width
        canvas.height = bitmap.height
        const ctx = canvas.getContext('2d')
        ctx.drawImage(bitmap, 0, 0)
        const linear = Array.from({ length: 256 }, (_, i) =>
          i <= 10 ? i / 3294.6 : ((i / 255 + 0.055) / 1.055) ** 2.4,
        )
        const luminance = (r, g, b) => 0.2126 * linear[r] + 0.7152 * linear[g] + 0.0722 * linear[b]
        const bg = luminance(...getComputedStyle(document.body).backgroundColor.match(/\d+/g))
        return [...document.images].map(img => {
          const pixels = ctx.getImageData(img.offsetLeft, img.offsetTop, size, size).data
          let count = 0
          for (let i = 0; i < pixels.length; i += 4) {
            const ink = luminance(pixels[i], pixels[i + 1], pixels[i + 2])
            if ((Math.max(ink, bg) + 0.05) / (Math.min(ink, bg) + 0.05) >= 3) count++
          }
          return count / (size * size)
        })
      },
      { data: png.toString('base64'), size },
    )
    assert.deepEqual(
      files.filter((file, i) => visible[i] < 0.03),
      [],
      `Review low-contrast logos on ${theme} tiles`,
    )
  }
} finally {
  await browser.close()
}
