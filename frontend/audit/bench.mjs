import assert from 'node:assert/strict'
import { existsSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { chromium } from 'playwright-core'
import { preview } from 'vite'

const { APP_URL, BENCH_DIST, OUT } = process.env
const modes = process.argv.slice(2)
if (!modes.length) modes.push('prod', 'prod-css')
assert.ok(!APP_URL || !BENCH_DIST, 'Choose APP_URL or BENCH_DIST')
assert.ok(
  modes.every(mode => /^(dev|prod)(-css)?(-1x)?$/.test(mode)),
  'Invalid benchmark mode',
)
if (modes.some(mode => mode.startsWith('dev'))) {
  assert.ok(APP_URL, 'Dev modes require APP_URL')
  assert.ok(
    modes.every(mode => mode.startsWith('dev')),
    'Use separate URLs for dev and prod',
  )
}
const reps = Number(process.env.REPS || 3)
assert.ok(Number.isInteger(reps) && reps > 0, 'REPS must be a positive integer')
const output = OUT && resolve(import.meta.dirname, OUT.endsWith('.json') ? OUT : `${OUT}.json`)
if (output) assert.ok(!existsSync(output), `Refusing to overwrite ${output}`)
const browser = await chromium.launch({ channel: 'chrome' })
const data = []
const chrome = browser.version()
const round = n => Math.round(n * 10) / 10
const median = values => {
  values.sort((a, b) => a - b)
  const mid = Math.floor(values.length / 2)
  return values.length % 2 ? values[mid] : (values[mid - 1] + values[mid]) / 2
}

function probe(css) {
  if (css) {
    const context = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (kind, ...args) {
      return kind === 'webgl2' ? null : context.call(this, kind, ...args)
    }
  }
  let draws = 0
  for (const key of ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced']) {
    const original = WebGL2RenderingContext.prototype[key]
    WebGL2RenderingContext.prototype[key] = function (...args) {
      draws++
      return original.apply(this, args)
    }
  }
  performance.setResourceTimingBufferSize(2000)
  const paints = [],
    shifts = []
  const observe = (type, entries) => {
    const observer = new PerformanceObserver(list => entries.push(...list.getEntries()))
    observer.observe({ type, buffered: true })
    return () => {
      entries.push(...observer.takeRecords())
      observer.disconnect()
    }
  }
  const stopPaints = observe('largest-contentful-paint', paints)
  const stopShifts = observe('layout-shift', shifts)
  let catalogReady
  const catalog = new MutationObserver(() => {
    if (!document.querySelector('.cards[aria-busy=false] > .card > a.stretched')) return
    catalogReady = performance.now()
    catalog.disconnect()
  })
  catalog.observe(document, { childList: true, subtree: true, attributes: true, attributeFilter: ['aria-busy'] })
  window.readLoad = () => {
    stopPaints()
    stopShifts()
    let cls = 0,
      score = 0,
      first = 0,
      previous = 0
    for (const { startTime, value, hadRecentInput } of shifts) {
      if (hadRecentInput) continue
      if (!score || startTime - previous >= 1000 || startTime - first >= 5000) {
        first = startTime
        score = 0
      }
      previous = startTime
      score += value
      cls = Math.max(cls, score)
    }
    const entries = [...performance.getEntriesByType('navigation'), ...performance.getEntriesByType('resource')]
    return {
      catalogReady,
      fcp: performance.getEntriesByName('first-contentful-paint')[0]?.startTime ?? null,
      lcp: paints.at(-1)?.startTime ?? null,
      cls,
      requests: entries.length,
      icons: entries.filter(e => new URL(e.name).pathname.startsWith('/icons/')).length,
      fonts: entries.filter(e => e.name.endsWith('.woff2')).map(e => new URL(e.name).pathname),
      encodedBytes: entries.reduce((n, e) => n + e.encodedBodySize, 0),
      decodedBytes: entries.reduce((n, e) => n + e.decodedBodySize, 0),
      nodes: document.querySelectorAll('*').length,
      ready: document.querySelectorAll('[data-glass-ready]').length,
      ...window.read(),
    }
  }
  const events = [],
    tasks = [],
    frames = []
  new PerformanceObserver(list => {
    for (const e of list.getEntries())
      if (e.interactionId) events.push([e.startTime, e.name, e.duration, e.interactionId])
  }).observe({ type: 'event', durationThreshold: 16 })
  new PerformanceObserver(list => {
    for (const e of list.getEntries()) tasks.push([e.startTime, e.duration])
  }).observe({ type: 'longtask' })
  function tick(t) {
    frames.push(t)
    requestAnimationFrame(tick)
  }
  requestAnimationFrame(tick)
  let start = 0,
    startDraws = 0
  window.mark = () => {
    start = performance.now()
    startDraws = draws
  }
  window.read = () => {
    const dt = frames
      .slice(1)
      .map((t, i) => (t >= start ? t - frames[i] : 0))
      .filter(t => t > 0)
    return {
      frames: dt.length,
      gaps: dt.filter(t => t > 25).length,
      maxGap: Math.max(0, ...dt),
      draws: draws - startDraws,
      tasks: tasks.filter(t => t[0] >= start).map(t => t[1]),
      events: events.filter(t => t[0] >= start).map(t => t.slice(1)),
      ms: performance.now() - start,
    }
  }
}

async function run(mode, rep, url) {
  const page = await browser.newPage({
    locale: 'en-US',
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: mode.includes('1x') ? 1 : 2,
  })
  page.setDefaultTimeout(4500)
  let current = 'load'
  const errors = []
  page.on('pageerror', error => errors.push(`${current}: ${error.message}`))
  page.on('crash', () => errors.push(`${current}: page crashed`))
  try {
    await page.addInitScript(probe, mode.includes('css'))
    const c = await page.context().newCDPSession(page)
    await c.send('Performance.enable')
    const metrics = async () =>
      Object.fromEntries((await c.send('Performance.getMetrics')).metrics.map(m => [m.name, m.value]))
    const wait = ms => page.waitForTimeout(ms)
    const results = { mode, rep, steps: {} }
    data.push(results)
    const step = async (name, action, ms = 480) => {
      current = name
      const a = await metrics()
      await page.evaluate(() => window.mark())
      await action()
      await wait(ms)
      const r = await page.evaluate(() => window.read())
      const b = await metrics()
      for (const key of ['TaskDuration', 'ScriptDuration', 'LayoutDuration', 'RecalcStyleDuration'])
        r[key] = round((b[key] - a[key]) * 1000)
      assert.deepEqual(errors, [])
      results.steps[name] = r
    }
    const [response] = await Promise.all([
      page.waitForResponse(r => new URL(r.url()).pathname === '/api/v1/companies'),
      page.goto(url, { waitUntil: 'load' }),
    ])
    assert.ok(response.ok(), `Catalog HTTP ${response.status()}`)
    const catalogUrl = page.url()
    const cards = page.locator('.cards[aria-busy=false]:not([data-loading]) > .card')
    const link = cards.locator('a.stretched[href^="/company/"]').first()
    await link.waitFor()
    const count = await cards.count()
    assert.equal(count, (await response.json()).length)
    await page.evaluate(() => document.fonts.ready)
    await wait(1100)
    results.load = await page.evaluate(() => window.readLoad())
    assert.ok(results.load.catalogReady > 0)
    assert.equal(results.load.ready === 0, mode.includes('css'))
    const scroll = selector =>
      page.evaluate(async sel => {
        const el = document.querySelector(sel)
        const range = Math.min(640, el.scrollHeight - el.clientHeight)
        if (range <= 0) throw Error('No scroll range: ' + sel)
        for (let i = 0; i < 48; i++) {
          await new Promise(requestAnimationFrame)
          el.scrollTop = range * Math.sin((i * Math.PI) / 47)
        }
      }, selector)
    await step('idle', async () => {}, 700)
    await step('scroll', () => scroll('html'), 200)
    const tile = cards.first().locator('button.tile:visible').first()
    const popover = page.locator('.tech-preview')
    await step('hover', () => tile.hover(), 520)
    await popover.waitFor()
    await page.mouse.move(50, 100)
    await wait(350)
    await popover.waitFor({ state: 'hidden' })
    const dialog = page.locator('.glass-window[role=dialog]')
    const profileUrl = new URL('/company/openai/', catalogUrl).href
    const profileLink = cards.locator('a.stretched[href="/company/openai/"]')
    await profileLink.scrollIntoViewIfNeeded()
    await wait(350)
    const open = async () => {
      await profileLink.click({ position: { x: 40, y: 35 } })
      await dialog.locator('.profile-results .application').first().waitFor()
      assert.equal(page.url(), profileUrl)
    }
    const expectCatalog = async () => {
      await dialog.waitFor({ state: 'hidden' })
      await page.waitForURL(catalogUrl)
      await link.waitFor()
    }
    await step('open', open)
    results.panelReady = await dialog.evaluate(el => el.hasAttribute('data-glass-ready'))
    await step(
      'pointer',
      async () => {
        for (let i = 0; i < 32; i++) {
          await page.mouse.move(55 + i * 8, 155 + i * 10)
        }
      },
      180,
    )
    await step('inDialog', () => scroll('.profile-results'), 180)
    await step('close', () => page.keyboard.press('Escape'), 390)
    await expectCatalog()
    await step('reopen', open)
    await page.keyboard.press('Escape')
    await wait(350)
    await expectCatalog()
    await page.evaluate(() => window.scrollTo(0, 0))
    await wait(350)
    await step('sort', () => page.locator('.sortbutton').click(), 560)
    await page.getByRole('menu').waitFor()
    await page.keyboard.press('Escape')
    await wait(420)
    await step(
      'search',
      async () => {
        await page.locator('.search input').click()
        await page.keyboard.type('Rust', { delay: 85 })
        await wait(140)
        const matches = await cards.count()
        assert.ok(matches > 0 && matches < count)
        for (let i = 0; i < 4; i++) await page.keyboard.press('Backspace', { delay: 65 })
      },
      350,
    )
    assert.equal(await cards.count(), count)
    await wait(150)
    await step('list', () => page.getByRole('radio', { name: 'List view' }).click(), 520)
    await page.locator('.cards.list').waitFor()
    await step('grid', () => page.getByRole('radio', { name: 'Grid view' }).click(), 520)
    await page.locator('.cards.grid').waitFor()
    await page.locator('.filterbutton').click()
    await wait(480)
    await dialog.getByRole('searchbox').click()
    const choices = dialog.locator('.choices button')
    const total = await choices.count()
    await step(
      'filterInput',
      async () => {
        await page.keyboard.type('Rust', { delay: 85 })
        await wait(140)
        const matches = await choices.count()
        assert.ok(matches > 0 && matches < total)
        for (let i = 0; i < 4; i++) await page.keyboard.press('Backspace', { delay: 65 })
      },
      350,
    )
    assert.equal(await choices.count(), total)
    await page.keyboard.press('Escape')
    await dialog.waitFor({ state: 'hidden' })
    await wait(400)
    const save = cards.locator('button.save').first()
    await step('save', () => save.click())
    assert.equal(await save.getAttribute('aria-pressed'), 'true')
    assert.deepEqual(errors, [])
    results.complete = true
    console.log(
      mode,
      rep,
      'fcp',
      results.load.fcp,
      'ready',
      results.load.ready,
      'task-ms / worst-rAF-ms / draws',
      Object.entries(results.steps)
        .map(([k, r]) => `${k} ${Math.round(r.TaskDuration)}/${Math.round(r.maxGap)}/${r.draws}`)
        .join(' '),
    )
  } catch (e) {
    console.error('FAILED', mode, rep, current, String(e))
    throw e
  } finally {
    await page.close().catch(() => {})
  }
}
let server
try {
  if (!APP_URL)
    server = await preview({
      build: { outDir: BENCH_DIST || 'dist' },
      preview: { host: '127.0.0.1', port: 0, open: false },
    })
  const url = APP_URL || server.resolvedUrls.local[0]
  for (let rep = 1; rep <= reps; rep++) {
    for (const mode of rep % 2 ? modes : [...modes].reverse()) await run(mode, rep, url)
  }
  if (output) writeFileSync(output, JSON.stringify({ chrome, data }, null, 2) + '\n', { flag: 'wx' })
  for (const mode of modes) {
    const subset = data.filter(d => d.mode === mode)
    const rows = Object.keys(subset[0].steps).map(step => {
      const items = subset.map(d => d.steps[step])
      const row = { step }
      for (const key of [
        'TaskDuration',
        'ScriptDuration',
        'LayoutDuration',
        'RecalcStyleDuration',
        'draws',
        'frames',
        'gaps',
        'maxGap',
      ])
        row[key] = round(median(items.map(x => x[key])))
      row.long = items.flatMap(x => x.tasks).length
      const maxima = items.filter(x => x.events.length).map(x => Math.max(...x.events.map(e => e[1])))
      row.event = maxima.length ? median(maxima) : null
      return row
    })
    console.log(mode)
    console.table(rows)
  }
} finally {
  await browser.close()
  await server?.close()
}
