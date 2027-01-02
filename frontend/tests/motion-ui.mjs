import assert from 'node:assert/strict'

import { chromium } from 'playwright-core'

const base = process.env.APP_URL || 'http://127.0.0.1:5178/'
const fallback = process.env.CSS_ONLY === '1'
const browser = await chromium.launch({ channel: 'chrome', args: fallback ? ['--disable-webgl'] : [] })

function observeMotion() {
  const effects = (window.motionEffects = [])
  document.addEventListener('transitionrun', event => effects.push(event.propertyName), true)
  document.addEventListener('animationstart', event => effects.push(event.animationName), true)
  const animate = Element.prototype.animate
  Element.prototype.animate = function (...args) {
    effects.push(this.hasAttribute('data-glass-highlight') ? 'lens' : 'animate')
    return animate.apply(this, args)
  }
}

async function checkPointer(page, reduced) {
  if (fallback) return
  await page.locator('.filterbutton[data-glass-ready]').waitFor()
  const requests = await page.evaluate(async () => {
    const frame = window.requestAnimationFrame
    let scheduled = 0
    window.requestAnimationFrame = callback => {
      scheduled++
      return frame(callback)
    }
    try {
      let idle = 0
      const deadline = performance.now() + 5000
      while (idle < 3) {
        if (performance.now() > deadline) throw new Error('Glass renderer did not settle')
        const before = scheduled
        await new Promise(resolve => frame(resolve))
        idle = scheduled === before ? idle + 1 : 0
      }
      const before = scheduled
      window.dispatchEvent(new PointerEvent('pointermove', { pointerType: 'mouse', clientX: 8, clientY: 1 }))
      return scheduled - before
    } finally {
      window.requestAnimationFrame = frame
    }
  })
  if (reduced) assert.equal(requests, 0, 'Moving outside controls should not wake the glass renderer')
  else assert.ok(requests > 0, 'Pointer lighting should request frames')
}

async function checkCounter(page, reduced) {
  const search = page.locator('.intro input')
  await search.fill('no-such-company-12345')
  await page.waitForFunction(() => document.querySelector('.toolbar small .sr-only')?.textContent === '0')
  if (!reduced) {
    await page.waitForFunction(() =>
      [...document.querySelectorAll('.toolbar .t-reel-digit')].some(el => el.style.transform !== 'none'),
    )
    await page.emulateMedia({ reducedMotion: 'reduce' })
  }
  const visible = await page.evaluate(async () => {
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
    return [...document.querySelectorAll('.toolbar .t-reel-digit')]
      .filter(el => el.style.opacity !== '0')
      .map(el => [el.textContent, el.style.transform, el.style.opacity])
  })
  assert.deepEqual(visible, [['0', 'none', '1']], 'Reduced motion should immediately show the final number')
  if (!reduced) await page.emulateMedia({ reducedMotion: 'no-preference' })
  await search.fill('')
}

async function checkCatalogReveal() {
  const page = await browser.newPage({ reducedMotion: 'no-preference' })
  page.setDefaultTimeout(6000)
  await page.route('**/*.css', async route => {
    const response = await route.fetch()
    await route.fulfill({ response, body: `${await response.text()}\n:root { --catalog-reveal-buffer: 10s }` })
  })
  for (const interrupt of ['section', 'motion']) {
    const gate = Promise.withResolvers()
    await page.route(
      '**/api/v1/companies',
      async route => {
        await gate.promise
        await route.continue()
      },
      { times: 1 },
    )
    await page.goto(base)
    const tabs = page.locator('.navtabs button')
    await tabs.last().click()
    await page.locator('.cards[data-loading=shimmer]').waitFor()
    gate.resolve()
    const reveal = page.locator('.cards[data-loading=reveal]')
    await reveal.waitFor()
    if (interrupt === 'section') {
      await page.getByRole('radio', { name: 'Companies', exact: true }).click()
      await page.locator('article.card').first().waitFor()
    } else {
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await reveal.waitFor({ state: 'detached' })
      await page.emulateMedia({ reducedMotion: 'no-preference' })
    }
    assert.equal(await reveal.count(), 0, interrupt)
    assert.equal(await page.locator('.skeleton-overlay').count(), 0, interrupt)
  }
  await page.close()
}

try {
  await checkCatalogReveal()
  for (const reducedMotion of ['reduce', 'no-preference']) {
    const reduced = reducedMotion === 'reduce'
    const page = await browser.newPage({ reducedMotion })
    page.setDefaultTimeout(6000)
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    await page.addInitScript(observeMotion)
    await page.goto(base, { waitUntil: 'networkidle' })
    const card = page.locator('article.card').first()
    await card.waitFor()
    await checkPointer(page, reduced)
    await card.locator('h3').hover()
    if (reduced) {
      for (const node of [card, card.locator('.cardfoot svg')]) {
        assert.equal(await node.evaluate(el => getComputedStyle(el).transform), 'none')
      }
    } else await page.waitForFunction(() => window.motionEffects.includes('transform'))
    for (const [trigger, surface] of [
      ['.sortbutton', '.ui-menu'],
      ['.filterbutton', '.glass-window'],
      ['.tile[aria-label]', '.tech-preview'],
    ]) {
      await page.locator(trigger).first().press('Enter')
      const panel = page.locator(surface)
      await panel.waitFor()
      if (reduced)
        assert.deepEqual(await panel.evaluate(el => el.getAnimations({ subtree: true }).map(a => a.playState)), [])
      await page.keyboard.press('Escape')
      await panel.waitFor({ state: 'hidden' })
    }
    await checkCounter(page, reduced)
    await page.locator('.navtabs button').last().hover()
    await page.mouse.down()
    await page.waitForTimeout(250)
    await page.mouse.up()
    await page.locator('.techcard').first().waitFor()
    const effects = await page.evaluate(() => window.motionEffects)
    if (reduced) assert.deepEqual(effects, [])
    else {
      assert.ok(effects.includes('scale'))
      if (!fallback) assert.ok(effects.includes('lens'))
    }
    await page.goto(new URL('/login', base).href, { waitUntil: 'networkidle' })
    await page.locator('.login-panel h1').waitFor()
    assert.equal(await page.evaluate(() => window.motionEffects.includes('login-in')), !reduced)
    assert.deepEqual(errors, [])
    await page.close()
  }
  console.log('Motion preferences, live changes, counters, overlays and glass interactions passed.')
} finally {
  await browser.close()
}
