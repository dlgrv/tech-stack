import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'

const browser = await chromium.launch({ channel: 'chrome' })
try {
  const fallback = process.env.CSS_ONLY === '1'
  const reducedMotion = process.env.REDUCED_MOTION === '1' ? 'reduce' : 'no-preference'
  const context = await browser.newContext({ colorScheme: 'dark', reducedMotion })
  const page = await context.newPage()
  if (fallback) await page.addInitScript(() => {
    const context = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (kind, ...args) {
      return kind === 'webgl2' ? null : context.call(this, kind, ...args)
    }
  })
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  page.setDefaultTimeout(4500)
  const button = name => page.getByRole('button', { name, exact: true })
  const radio = name => page.getByRole('radio', { name, exact: true })
  const search = page.locator('.search input')
  const count = async n => assert.equal(await page.locator('.card').count(), n)
  await page.goto(process.env.APP_URL || 'http://127.0.0.1:5178/', { waitUntil: 'networkidle' })
  if (fallback) assert.equal(await page.locator('[data-glass-ready]').count(), 0)
  else await page.locator('.filterbutton[data-glass-ready]').waitFor()
  const checkTheme = async (mode, scheme) => {
    await page.waitForFunction(([mode, scheme]) => document.documentElement.dataset.preference === mode && getComputedStyle(document.documentElement).colorScheme === scheme, [mode, scheme])
    const contrast = await page.locator('.toolbar small').evaluate(el => {
      const luminance = rgb => {
        const [r, g, b] = rgb.match(/\d+/g).map(n => Number(n) / 255)
          .map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4)
        return .2126 * r + .7152 * g + .0722 * b
      }
      const style = getComputedStyle(el)
      const fg = luminance(style.color), bg = luminance(style.backgroundColor)
      return (Math.max(fg, bg) + .05) / (Math.min(fg, bg) + .05)
    })
    assert.ok(contrast >= 4.5, `${scheme} counter contrast: ${contrast}`)
  }
  // Keep tracking the real popup after inert removes it from the accessibility tree.
  const menu = page.locator('[role=menu]')
  const openMenu = async name => {
    await button(name).click()
    await menu.waitFor()
    await page.waitForFunction(() => {
      const last = document.querySelector('[role=menuitem]:last-child')
      return last && getComputedStyle(last).opacity === '1'
    })
  }
  const expectClosed = () => menu.waitFor({ state: 'hidden', timeout: 275 })
  const choose = async label => {
    await openMenu('Theme')
    await menu.evaluate(el => {
      el.addEventListener('click', () => {
        window.themeFrame = new Promise(resolve => requestAnimationFrame(() => {
          const root = document.documentElement
          const preference = root.dataset.preference
          const scheme = getComputedStyle(root).colorScheme
          // Allow the renderer's RAF to run, then sample the glass itself, not just its CSS.
          requestAnimationFrame(() => {
            const canvas = el.querySelector('canvas')
            const box = canvas?.getBoundingClientRect()
            let pixel = null
            if (box?.width && box.height) {
              const rect = el.getBoundingClientRect()
              const x = (rect.left + rect.width / 2 - box.left) * canvas.width / box.width
              const y = (rect.top + rect.height / 2 - box.top) * canvas.height / box.height
              pixel = [...canvas.getContext('2d').getImageData(x, y, 1, 1).data]
            }
            resolve({ preference, scheme, pixel })
          })
        }))
      }, { once: true, capture: true })
    })
    await page.getByRole('menuitem', { name: label, exact: true }).click()
    const frame = await page.evaluate(() => window.themeFrame)
    assert.equal(frame.preference, label.toLowerCase())
    assert.equal(frame.scheme, label === 'System' ? 'dark' : label.toLowerCase())
    if (frame.pixel?.[3]) assert.equal(frame.pixel[0] > 160, frame.scheme === 'light', `Stale menu: ${frame.pixel}`)
    await expectClosed()
  }
  await checkTheme('system', 'dark')
  await page.emulateMedia({ colorScheme: 'light' })
  await checkTheme('system', 'light')
  await choose('Dark')
  await checkTheme('dark', 'dark')
  await page.reload({ waitUntil: 'networkidle' })
  await checkTheme('dark', 'dark')
  await button('About TechStack').click()
  const panel = page.locator('.glass-window')
  await panel.waitFor()
  assert.equal(await panel.evaluate(el => getComputedStyle(el).backgroundColor), 'rgb(27, 28, 33)')
  await page.keyboard.press('Escape')
  await panel.waitFor({ state: 'hidden' })
  await choose('Light')
  await page.emulateMedia({ colorScheme: 'dark' })
  await checkTheme('light', 'light')
  await page.setViewportSize({ width: 320, height: 800 })
  await choose('System')
  await checkTheme('system', 'dark')
  await page.reload({ waitUntil: 'networkidle' })
  await checkTheme('system', 'dark')
  assert.ok(await button('Saved').isVisible())
  assert.equal(await button('Saved').locator('.ui-label').evaluate(el => getComputedStyle(el).display), 'none')
  await page.emulateMedia({ colorScheme: 'light' })
  await checkTheme('system', 'light')
  for (const width of [320, 390, 425, 768, 1024, 1366]) {
    await page.setViewportSize({ width, height: 900 })
    await page.waitForTimeout(450)
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width)
    if ([390, 1366].includes(width)) await page.screenshot({ path: `node_modules/preview${width}.png` })
  }
  await count(13)
  assert.equal(await page.locator('.card > button.stretched').count(), 13)
  assert.equal(await page.locator('button button, button a, a button, .card canvas').count(), 0)
  assert.equal(await page.locator('.toolbar small .sr-only').textContent(), '13')
  if (reducedMotion === 'reduce') {
    assert.equal(await page.locator('.card').first().evaluate(el => getComputedStyle(el).animationName), 'none')
  }
  await page.keyboard.press('Control+k')
  assert.ok(await search.evaluate(el => el === document.activeElement))
  await search.fill('Go')
  await count(3)
  await search.fill('golang')
  await count(3)
  await search.fill('postgrés')
  await count(2)
  await search.fill('PyTorch')
  await count(1)
  assert.equal(await page.locator('.toolbar small .sr-only').textContent(), '1')
  await button('Clear search').click()
  await count(13)
  await button('Save OpenAI').click()
  await page.locator('[data-glass-toast]').filter({ hasText: 'OpenAI saved' }).waitFor()
  await page.reload({ waitUntil: 'networkidle' })
  await button('Saved (1)').click()
  await count(1)
  await radio('Companies').click()
  await count(13)
  assert.equal(await page.locator('.tile canvas, .tile[data-glass-host]').count(), 0)
  await button('PostgreSQL at OpenAI').hover()
  const preview = page.locator('.tech-preview')
  await preview.waitFor()
  assert.match(await preview.textContent(), /DB & storage/)
  await button('Explore technology').click()
  await count(2)
  await button('Remove PostgreSQL filter').click()
  await count(13)
  // A vivid page behind the opaque panel must not tint the actions' WebGL textures.
  if (!fallback) await page.evaluate(() => {
    const probe = document.createElement('div')
    probe.id = 'backdrop-probe'
    probe.style.cssText = 'position:fixed;inset:0;background:#ff0080;pointer-events:none'
    document.body.append(probe)
  })
  await button('View OpenAI stack').press('Enter')
  const dialog = page.locator('.glass-window[role=dialog]')
  await dialog.waitFor()
  assert.ok(page.url().endsWith('#company/openai'))
  if (!fallback) {
    const actions = dialog.locator('.actions button[data-glass-ready]')
    await actions.nth(1).waitFor()
    await dialog.evaluate(el => Promise.all(el.getAnimations().map(a => a.finished)))
    const pixels = await actions.evaluateAll(buttons => buttons.map(button => {
      const canvas = button.querySelector('canvas')
      const rect = canvas.getBoundingClientRect(), host = button.getBoundingClientRect()
      const x = (host.x + host.width / 2 - rect.x) * canvas.width / rect.width
      const y = (host.y + host.height / 2 - rect.y) * canvas.height / rect.height
      return [...canvas.getContext('2d').getImageData(x, y, 1, 1).data]
    }))
    assert.equal(pixels.length, 2)
    for (const [r, g, b, a] of pixels) {
      assert.ok(a > 0 && Math.min(r, g, b) > 220, `Page visible through dialog action: ${r},${g},${b},${a}`)
    }
    await page.locator('#backdrop-probe').evaluate(el => el.remove())
  }
  await page.goBack()
  await dialog.waitFor({ state: 'hidden' })
  await button('Filters').click()
  await page.locator('.choices').waitFor()
  await page.goForward()
  await page.getByRole('dialog', { name: 'OpenAI tech stack' }).waitFor()
  assert.equal(await dialog.count(), 1, 'Forward must replace the filters, not stack dialogs')
  assert.equal(await page.locator('.choices').count(), 0)
  await page.waitForTimeout(750)
  assert.equal(await dialog.evaluate(el => getComputedStyle(el).backgroundColor), 'rgb(255, 255, 255)')
  assert.equal(await dialog.locator(':scope > canvas').count(), 0)
  await page.screenshot({ path: 'node_modules/profile.png' })
  const pointerSweep = async () => {
    const box = await page.locator('.filterbutton').boundingBox()
    await page.mouse.move(box.x, box.y)
    await page.evaluate(() => { window.filterCopies = 0 })
    await page.mouse.move(box.x + box.width, box.y + 20, { steps: 20 })
    return page.evaluate(() => window.filterCopies)
  }
  const checkFreeze = !fallback && reducedMotion === 'no-preference'
  if (checkFreeze) {
    await page.locator('.filterbutton canvas').first().evaluate(canvas => {
      const ctx = canvas.getContext('2d')
      const draw = ctx.drawImage.bind(ctx)
      ctx.drawImage = (...args) => { window.filterCopies++; return draw(...args) }
    })
    assert.equal(await pointerSweep(), 0, 'Filters should not redraw under a modal')
  }
  await button('Saved').click()
  await page.locator('[data-glass-toast]').filter({ hasText: 'OpenAI removed from saved' }).waitFor()
  await button('Rust').click()
  await button('All companies using Rust').click()
  await dialog.waitFor({state:'hidden'})
  assert.ok(await page.locator('.card').count() >= 4)
  if (checkFreeze) assert.ok(await pointerSweep() > 0, 'Filters must resume drawing when the modal closes')
  await button('Filters').click()
  const filterSearch = page.getByRole('searchbox', { name: 'Find a technology' })
  await filterSearch.focus()
  await page.keyboard.press('Control+k')
  assert.ok(await filterSearch.evaluate(el => el === document.activeElement))
  await filterSearch.fill('PostgreSQL')
  assert.equal(await dialog.locator('.choices button').count(), 1)
  await button('PostgreSQL').click()
  assert.equal(await button('PostgreSQL').getAttribute('aria-pressed'), 'true')
  assert.equal(await dialog.locator('.choices canvas').count(), 0)
  await button('Show 2 companies').click()
  await count(2)
  const firstCard = await page.locator('.card').first().elementHandle()
  await radio('List view').click()
  await page.locator('.cards.list').waitFor()
  assert.ok(await firstCard.evaluate(el => el === document.querySelector('.cards.list .card')))
  await firstCard.dispose()
  await button('Clear all').click()
  await openMenu('Sort results')
  await page.keyboard.press('Escape')
  await expectClosed()
  assert.ok(await button('Sort results').evaluate(el => el === document.activeElement))
  await openMenu('Sort results')
  await page.getByRole('menuitem', { name: 'Name A–Z' }).click()
  await expectClosed()
  assert.equal(await page.locator('.card h3').first().textContent(), 'Airbnb')
  await radio('Technologies').click()
  await count(58)
  await button('AI & ML').press('Space')
  await count(3)
  await button('AI & ML').press('Enter')
  assert.equal(await button('All').getAttribute('aria-pressed'), 'true')
  await count(58)
  await button('AI & ML').click()
  await count(3)
  await page.getByRole('button', {name:'Python 1 company', exact:true}).click()
  await count(1)
  assert.equal(await page.locator('.card h3').textContent(), 'Google')
  await button('Clear all').click()
  await count(13)
  await radio('Technologies').click()
  await button('DB & storage').click()
  await search.fill('MongoDB')
  await count(1)
  await page.locator('.techcard').click()
  await count(1)
  await page.setViewportSize({ width: 390, height: 800 })
  await button('View Stripe stack').click({ position: { x: 38, y: 38 } })
  await dialog.waitFor()
  await page.keyboard.press('Escape')
  await dialog.waitFor({state:'hidden'})
  await button('Filters').click()
  await page.locator('.choices').waitFor()
  await page.keyboard.press('Escape')
  await dialog.waitFor({ state: 'hidden' })
  await button('Clear all').click()
  await count(13)
  const base = new URL(page.url())
  base.searchParams.set('source', 'direct')
  const other = await page.context().newPage()
  await other.goto(base.href, { waitUntil: 'networkidle' })
  await other.evaluate(() => {
    localStorage.setItem('techstack.saved', '["Stripe", "Stripe", "obsolete"]')
    localStorage.setItem('techstack.theme', 'dark')
  })
  await checkTheme('dark', 'dark')
  await button('Saved (1)').waitFor()
  assert.equal(await button('Save Stripe').getAttribute('aria-pressed'), 'true')
  await other.evaluate(() => {
    localStorage.setItem('techstack.saved', '{broken')
    localStorage.removeItem('techstack.theme')
  })
  await other.close()
  await checkTheme('system', 'light')
  await button('Saved').waitFor()

  // New visit from an external link, without clipboard or local storage access.
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('Blocked', 'SecurityError') } })
    Object.defineProperty(navigator, 'clipboard', { value: undefined })
  })
  await page.goto(`${base.href}#company/openai`, { waitUntil: 'networkidle' })
  await dialog.waitFor()
  await button('Copy link').click()
  const manual = page.getByLabel('Copy this link', { exact: true })
  assert.equal(await manual.inputValue(), page.url())
  await manual.focus()
  assert.ok(await manual.evaluate(el => el.readOnly && el.selectionStart === 0 && el.selectionEnd === el.value.length))
  await page.keyboard.press('Meta+.')
  await dialog.waitFor({ state: 'hidden' })
  await page.waitForURL(base.href)
  await button('Save OpenAI').press('Space')
  await button('Saved (1)').waitFor()
  await choose('Dark')
  await checkTheme('dark', 'dark')
  assert.deepEqual(errors, [])
  console.log('Responsive layout, search, bookmarks, profiles, multi-select filters, sorting and technology navigation passed.')
} finally {
  await browser.close()
}
