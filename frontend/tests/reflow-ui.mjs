import assert from 'node:assert/strict'

import { chromium } from 'playwright-core'

const base = process.env.APP_URL || 'http://127.0.0.1:5178/'
const browser = await chromium.launch({
  channel: 'chrome',
  args: process.env.CSS_ONLY === '1' ? ['--disable-webgl'] : [],
})
const spacing =
  '* { line-height: 1.5 !important; letter-spacing: .12em !important; word-spacing: .16em !important } p { margin-bottom: 2em !important }'

async function check(page, state) {
  const failures = await page.evaluate(() => {
    const bad = new Set()
    const rect = el => el.getBoundingClientRect()
    for (const el of document.querySelectorAll(
      '.top a, .top button, .toolbar button, .toolbar h2, .intro, .card, .identity, .ui-chip, .apply button, .actions button, .profile-evidence button, .login-page button',
    )) {
      if (!el.clientWidth) continue
      const bounds = rect(el)
      if (bounds.left < -1 || bounds.right > innerWidth + 1)
        bad.add(`outside: ${el.innerText.slice(0, 35) || el.ariaLabel}`)
    }
    for (const el of document.querySelectorAll(
      'html, .sheet, .stack-groups, .profile-results, .choices, .category-bar, .product-filters, .ui-stable-label, .tile.more, .identity',
    )) {
      if (el.clientWidth && el.scrollWidth > el.clientWidth + 1) bad.add(`overflow: ${el.className}`)
    }
    for (const save of document.querySelectorAll('.card .save')) {
      const a = rect(save)
      for (const text of save.closest('.card').querySelectorAll('h3,.domain,.cardfoot,.icons')) {
        const b = rect(text)
        if (b.right > a.left && b.top < a.bottom && b.bottom > a.top) bad.add(`overlap: ${text.innerText}`)
      }
    }
    return [...bad]
  })
  assert.deepEqual(failures, [], state)
}

const compactViewport = { width: 320, height: 256 }

async function checkOverlay(page, menu, fits) {
  const panel = page.locator(menu ? '.ui-menu' : '.tech-preview')
  const target = menu ? '[role=menuitem]:last-child' : 'button'
  await panel.locator(`${target}:focus`).waitFor()
  if (!menu && process.env.CSS_ONLY !== '1') await panel.locator('button[data-glass-ready]').waitFor()
  await page.waitForFunction(() => {
    const action = document.activeElement
    const scroll = action.closest('[data-glass-list], .ui-popover-scroll')
    if (!scroll) return false
    const bounds = scroll.getBoundingClientRect()
    const box = action.getBoundingClientRect()
    return box.top >= Math.max(-1, bounds.top - 1) && box.bottom <= Math.min(innerHeight + 1, bounds.bottom + 1)
  })
  const geometry = await panel.evaluate(el => {
    const list = el.querySelector('[data-glass-list], .ui-popover-scroll')
    const canvas = el.querySelector(':scope > canvas')?.getBoundingClientRect()
    const bounds = el.getBoundingClientRect()
    return {
      hostScrolls: /auto|scroll/.test(getComputedStyle(el).overflow),
      scrollbar: getComputedStyle(list).scrollbarWidth,
      extraWidth: list.scrollWidth - list.clientWidth,
      extraHeight: list.scrollHeight - list.clientHeight,
      covered: !canvas?.height || (canvas.top <= bounds.top + 1 && canvas.bottom >= bounds.bottom - 1),
    }
  })
  assert.equal(geometry.hostScrolls, false, 'The glass surface must not scroll')
  assert.equal(geometry.scrollbar, 'none')
  assert.equal(geometry.extraWidth, 0)
  if (fits) assert.equal(geometry.extraHeight, 0, 'Decorations must not create vertical scrolling')
  if (!menu) assert.ok(geometry.covered, 'The glass must stay behind the entire preview')
}

async function overlays(page, { resize = false, fits = false } = {}) {
  const viewport = page.viewportSize()
  const triggers = [page.locator('.sortbutton'), page.locator('.tile[aria-label]').first()]
  if (resize || fits) triggers.push(...(await page.locator('.tools button[aria-haspopup=menu]').all()))
  for (const trigger of triggers) {
    const menu = (await trigger.getAttribute('aria-haspopup')) === 'menu'
    await trigger.evaluate(el => el.scrollIntoView({ block: 'center' }))
    await trigger.press('Enter')
    if (menu) {
      await page.getByRole('menu').waitFor()
      await page.keyboard.press('End')
    }
    await checkOverlay(page, menu, fits)
    if (resize) {
      await page.setViewportSize(compactViewport)
      await checkOverlay(page, menu, false)
    }
    await page.keyboard.press('Escape')
    await page.locator('.ui-menu,.tech-preview').waitFor({ state: 'hidden' })
    if (resize) await page.setViewportSize(viewport)
  }
}

try {
  for (const lang of ['en', 'ru']) {
    const page = await browser.newPage({ reducedMotion: 'reduce' })
    page.setDefaultTimeout(6000)
    await page.addInitScript(lang => localStorage.setItem('techstack.language', lang), lang)
    await page.goto(base)
    const first = page.locator('article.card a.stretched').first()
    await first.waitFor()
    await page.evaluate(() => document.fonts.ready)
    const sizes = () =>
      page
        .locator(
          '.wordmark,.navtabs button,.intro h1,.intro input,.toolbar h2,.card:first-child h3,.card:first-child .more',
        )
        .evaluateAll(nodes => nodes.map(el => parseFloat(getComputedStyle(el).fontSize)))
    const normal = await sizes()
    await overlays(page, { fits: true })
    for (const width of [366, 421, 741, 921, 1081]) {
      await page.setViewportSize({ width, height: 800 })
      const rows = await page
        .locator('.wordmark, .navtabs, .tools')
        .evaluateAll(nodes => nodes.map(el => Math.round(el.getBoundingClientRect().top + el.offsetHeight / 2)))
      assert.ok(Math.abs(rows[0] - rows[2]) <= 1, `Header tools ${lang} ${width}`)
      assert.equal(rows[1] > rows[0] + 1, width <= 740, `Navigation row ${lang} ${width}`)
    }
    const style = await page.addStyleTag({ content: ' ' })
    for (const [width, height, css] of [
      [640, 400, ''],
      [320, 256, ''],
      [320, 256, spacing],
      [741, 800, spacing],
      [921, 800, spacing],
      [320, 640, ':root {font-size:200%}'],
      [1280, 800, ':root {font-size:200%}'],
    ]) {
      const state = `${lang} ${width} ${css}`
      await style.evaluate((el, css) => (el.textContent = css), css)
      await page.setViewportSize({ width, height })
      if (width === 1280)
        assert.deepEqual(
          await sizes(),
          normal.map(size => 2 * size),
          state,
        )
      await check(page, state)
      if (width === 320 || width === 1280) await overlays(page)
      if (width >= 640) {
        await page.locator('.layouttabs button').last().press('Space')
        await page.locator('.list .icons').first().waitFor()
        await check(page, `list ${state}`)
        await page.locator('.layouttabs button').first().press('Space')
      }
      await page.locator('.filterbutton').press('Enter')
      await page.locator('.choices button').first().waitFor()
      await check(page, state)
      await page.locator('.apply button').last().click()
      await first.press('Enter')
      await page.locator('.profile-evidence').waitFor()
      await check(page, state)
      await page.keyboard.press('Escape')
      await page.getByRole('dialog').waitFor({ state: 'hidden' })
      const tabs = page.locator('.navtabs button')
      const stacked = width === 320 && height === 640
      if (stacked) {
        await page.locator('.navtabs[aria-orientation="vertical"]').waitFor()
        const [a, b] = await tabs.evaluateAll(nodes => nodes.map(el => el.getBoundingClientRect().toJSON()))
        assert.ok(a.bottom <= b.top, state)
        await tabs.first().press('ArrowDown')
      } else await tabs.last().press('Space')
      await page.locator('.techcard').first().waitFor()
      await check(page, state)
      if (stacked) await tabs.last().press('ArrowUp')
      else await tabs.first().press('Space')
      await first.waitFor()
    }
    await page.setViewportSize({ width: compactViewport.width, height: 800 })
    await overlays(page, { resize: true })
    await page.setViewportSize(compactViewport)
    await overlays(page)
    await page.goto(new URL('/login', base).href)
    await page.locator('.login-page').waitFor()
    await page.addStyleTag({ content: spacing })
    await page.setViewportSize({ width: 320, height: 256 })
    await check(page, `login ${lang}`)
    await page.close()
  }
  console.log('Reflow, text at 200%, text spacing and short viewport overlays passed in English and Russian.')
} finally {
  await browser.close()
}
