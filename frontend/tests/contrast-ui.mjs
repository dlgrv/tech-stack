import assert from 'node:assert/strict'

import { chromium } from 'playwright-core'

const base = process.env.APP_URL || 'http://127.0.0.1:5178/'
const browser = await chromium.launch({
  channel: 'chrome',
  args: process.env.CSS_ONLY === '1' ? ['--disable-webgl'] : [],
})

async function checkContrast(locator, minimum = 4.5) {
  const png = await locator.screenshot({ animations: 'disabled' })
  const ratio = await locator.evaluate(async (el, data) => {
    const image = new Image()
    image.src = `data:image/png;base64,${data}`
    await image.decode()
    const canvas = document.createElement('canvas')
    canvas.width = image.width
    canvas.height = image.height
    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    ctx.drawImage(image, 0, 0)
    const pixels = ctx.getImageData(image.width / 4, image.height / 4, image.width / 2, image.height / 2).data
    const median = channel => pixels.filter((_, i) => i % 4 === channel).sort()[Math.floor(pixels.length / 8)]
    const luminance = rgb => {
      const [r, g, b] = rgb.map(n => n / 255).map(v => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
      return 0.2126 * r + 0.7152 * g + 0.0722 * b + 0.05
    }
    if (el.matches('img')) {
      const lightness = []
      for (let i = 0; i < pixels.length; i += 4) lightness.push(luminance([pixels[i], pixels[i + 1], pixels[i + 2]]))
      return Math.max(...lightness) / Math.min(...lightness)
    }
    const bg = [0, 1, 2].map(median)
    ctx.fillStyle = getComputedStyle(el, el.matches('input') ? '::placeholder' : null).color
    ctx.fillRect(0, 0, 1, 1)
    let opacity = 1
    for (let node = el; node; node = node.parentElement) opacity *= Number(getComputedStyle(node).opacity)
    const ink = ctx.getImageData(0, 0, 1, 1).data
    const fg = bg.map((value, i) => value + opacity * (ink[i] - value))
    const contrast = luminance(fg) / luminance(bg)
    return Math.max(contrast, 1 / contrast)
  }, png.toString('base64'))
  assert.ok(ratio >= minimum, `${locator}: ${ratio} < ${minimum}`)
}

async function checkMenu(page) {
  await page.locator('.sortbutton').press('Enter')
  await page.getByRole('menu').waitFor()
  await page.keyboard.press('ArrowDown')
  const item = page.locator('[role=menuitem][data-highlighted]:focus-visible')
  await item.waitFor()
  await page.waitForFunction(
    () => getComputedStyle(document.querySelector('[role=menuitem]:last-child')).opacity === '1',
  )
  assert.equal(await item.evaluate(el => getComputedStyle(el).outlineStyle), 'solid')
  await checkContrast(item)
}

async function forcedColors(page) {
  const opaque = async locator => {
    assert.ok(
      await locator.evaluate(el => {
        const surface = getComputedStyle(el)
        return (
          surface.backgroundColor === getComputedStyle(document.documentElement).backgroundColor &&
          surface.color !== surface.backgroundColor &&
          !el.querySelector(':scope > canvas')?.checkVisibility()
        )
      }),
      `Expected a system background without a glass layer on ${locator}`,
    )
  }
  await opaque(page.locator('.saved'))
  await checkContrast(page.locator('.tools img[data-logo="GitHub"]'), 3)
  await page.locator('.wordmark').focus()
  await page.keyboard.press('Tab')
  const checked = page.locator('.navtabs [aria-checked=true]:focus-visible')
  assert.equal(await checked.evaluate(el => getComputedStyle(el).outlineStyle), 'solid')
  assert.equal(await checked.locator('[data-glass-highlight]').evaluate(el => getComputedStyle(el).borderWidth), '2px')
  await page.keyboard.press('Control+k')
  const search = page.locator('.ui-search:has(input:focus-visible)')
  assert.equal(await search.evaluate(el => getComputedStyle(el).outlineStyle), 'solid')
  await page.keyboard.type('Python')
  const match = page.locator('.tile[data-match=true]').first()
  assert.equal(await match.evaluate(el => getComputedStyle(el, '::after').borderWidth), '2px')
  await page.keyboard.press('Escape')
  await checkMenu(page)
  await opaque(page.getByRole('menu'))
  await page.keyboard.press('Escape')
  await page.locator('button.tile').first().press('Enter')
  await opaque(page.locator('.tech-preview'))
  await page.keyboard.press('Escape')
  await page.locator('.filterbutton').press('Enter')
  await page.locator('.choices button').first().press('Space')
  const chip = page.locator('.choices [aria-pressed=true]:focus-visible')
  assert.ok(
    await chip.evaluate(el => {
      const style = getComputedStyle(el)
      const gap = parseFloat(style.outlineWidth) + parseFloat(style.outlineOffset)
      const list = el.parentElement.getBoundingClientRect()
      const rect = el.getBoundingClientRect()
      return (
        getComputedStyle(el, '::after').borderWidth === '2px' &&
        style.outlineStyle === 'solid' &&
        rect.top - list.top >= gap &&
        rect.left - list.left >= gap
      )
    }),
  )
}

try {
  for (const colorScheme of ['light', 'dark']) {
    const page = await browser.newPage({ colorScheme, reducedMotion: 'reduce' })
    page.setDefaultTimeout(5000)
    await page.goto(base, { waitUntil: 'networkidle' })
    const inactive = page.locator('.navtabs [aria-checked=false]')
    await checkContrast(inactive)
    await inactive.hover()
    await checkContrast(inactive)
    await checkContrast(page.locator('.ui-search input'))
    await checkContrast(page.locator('.ui-search kbd'))
    await checkContrast(page.locator('.ui-search > span:has(+ input)'), 3)
    await checkMenu(page)
    await page.emulateMedia({ forcedColors: 'active' })
    await page.evaluate(
      scheme => localStorage.setItem('techstack.theme', scheme),
      colorScheme === 'light' ? 'dark' : 'light',
    )
    await page.reload({ waitUntil: 'networkidle' })
    await forcedColors(page)
    await page.close()
  }
  console.log('Rendered contrast, keyboard focus and Forced Colors passed in light and dark palettes.')
} finally {
  await browser.close()
}
