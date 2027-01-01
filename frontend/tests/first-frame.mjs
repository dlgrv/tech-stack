import assert from 'node:assert/strict'

import { chromium } from 'playwright-core'

const base = new URL(process.env.APP_URL || 'http://127.0.0.1:5178/')
const browser = await chromium.launch({ channel: 'chrome', args: ['--disable-webgl'] })
function observe(lang) {
  localStorage.setItem('techstack.language', lang)
  const frames = (window.catalogFrames = [])
  function sample() {
    const first = document.querySelector('.cards .card')
    if (first || frames.length) {
      const rect = node => {
        if (!node?.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return null
        const { x, y, width, height } = node.getBoundingClientRect()
        return [x, y, width, height]
      }
      const snapshot = document.querySelector('.snapshot')
      const phase = document.querySelector('#root > .directory')
        ? 'html'
        : snapshot
          ? snapshot.ariaBusy === 'true'
            ? 'pending'
            : 'error'
          : 'app'
      const boxes = ['.top', '.hero', '.search', '.toolbar', '.cards .card', '.cards .card h3'].map(s =>
        rect(document.querySelector(s)),
      )
      const name = first?.querySelector('h3')?.innerText
      const heading = document.querySelector('h1')?.innerText
      frames.push({ phase, boxes, name, heading, lang: document.documentElement.lang })
    }
    requestAnimationFrame(sample)
  }
  requestAnimationFrame(sample)
}

async function check(width, mode) {
  const lang = mode === 'slow' ? 'ru' : 'en'
  const reduced = mode === 'retry'
  const page = await browser.newPage({
    viewport: { width, height: 844 },
    colorScheme: lang === 'ru' ? 'dark' : 'light',
    reducedMotion: reduced ? 'reduce' : 'no-preference',
  })
  const scripts = Promise.withResolvers(),
    api = Promise.withResolvers()
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  page.setDefaultTimeout(8000)
  await page.addInitScript(observe, lang)
  if (mode !== 'fast') {
    await page.route('**/*.js', async route => {
      await scripts.promise
      await route.continue()
    })
    let attempts = 0
    await page.route('**/api/v1/companies', async route => {
      await api.promise
      if (mode === 'retry' && ++attempts <= 2) return route.fulfill({ status: 503 })
      await route.continue()
    })
  }
  await page.goto(base.href, { waitUntil: 'commit' })
  if (mode !== 'fast') {
    await page.waitForFunction(
      () => performance.getEntriesByName('first-contentful-paint').length && window.catalogFrames.length,
    )
    scripts.resolve()
    await page.waitForFunction(() => window.catalogFrames.some(f => f.phase === 'pending'))
    const grid = page.locator('.snapshot .cards')
    if (!reduced)
      await page.waitForFunction(() =>
        document
          .querySelector('.snapshot .cards')
          ?.getAnimations({ subtree: true })
          .some(a => a.animationName === 'catalog-shimmer' && a.currentTime > 150),
      )
    assert.equal(
      await grid.evaluate(el => getComputedStyle(el, '::after').animationName),
      reduced ? 'none' : 'catalog-shimmer',
    )
    api.resolve()
    if (mode === 'retry') {
      await page.waitForFunction(() => window.catalogFrames.some(f => f.phase === 'error'))
      const retry = page.getByRole('button', { name: 'Try again' })
      assert.ok((await retry.boundingBox()).y < 844)
      await retry.click()
    }
  }
  await page.locator('.card a.stretched').first().waitFor()
  await page.evaluate(() => document.fonts.ready)
  await page.waitForFunction(() => window.catalogFrames.at(-1)?.phase === 'app')
  const frames = await page.evaluate(() => window.catalogFrames)
  const last = frames.at(-1)
  const at = `${width}px ${mode}`
  if (mode !== 'fast') assert.equal(frames[0].phase, 'html', at)
  for (const frame of frames) {
    assert.equal(frame.lang, lang, at)
    assert.equal(frame.heading, last.heading, at)
    assert.equal(frame.name, last.name, at)
    assert.ok(frame.boxes.every(Boolean), `Invisible element: ${at} ${frame.phase}`)
    assert.deepEqual(frame.boxes.slice(0, 5), last.boxes.slice(0, 5), `${at} ${frame.phase}`)
    assert.deepEqual(frame.boxes[5].slice(0, 2), last.boxes[5].slice(0, 2), at)
  }
  assert.deepEqual(errors, [])
  console.log(`${at}: ${frames.length} frames, ${last.name} y=${last.boxes[4][1]}, no gaps or shifts`)
  await page.close()
}

try {
  for (const width of [390, 768, 1440]) {
    for (const mode of ['fast', 'slow', 'retry']) await check(width, mode)
  }
} finally {
  await browser.close()
}
