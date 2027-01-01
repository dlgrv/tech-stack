import assert from 'node:assert/strict'
import { writeFileSync } from 'node:fs'

import { chromium } from 'playwright-core'
import { preview } from 'vite'

const server = await preview({
  build: { outDir: process.env.BENCH_DIST || 'dist' },
  preview: { host: '127.0.0.1', port: 0, open: false },
})
const prod = server.resolvedUrls.local[0]
const dev = 'http://127.0.0.1:5178/'
const browser = await chromium.launch({ channel: 'chrome' })
const modes = process.argv.slice(2)
if (!modes.length) modes.push('prod', 'dev', 'prod-css', 'dev-css')
const reps = Number(process.env.REPS || 3)
const data = []
const chrome = browser.version()
const persist = () =>
  writeFileSync(
    new URL(`./${process.env.OUT || 'results'}.json`, import.meta.url),
    JSON.stringify({ chrome, data }, null, 2) + '\n',
  )
const round = n => Math.round(n * 10) / 10
const median = values => values.sort((a, b) => a - b)[Math.floor(values.length / 2)]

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
  const events = [],
    tasks = [],
    frames = []
  new PerformanceObserver(list => {
    for (const e of list.getEntries()) if (e.interactionId) events.push([e.startTime, e.name, e.duration])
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
      .map((t, i) => (frames[i] >= start ? t - frames[i] : 0))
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

async function run(mode, rep) {
  const isDev = mode.startsWith('dev')
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: mode.includes('1x') ? 1 : 2,
  })
  page.setDefaultTimeout(4500)
  let current = 'load'
  page.on('pageerror', e => console.error(mode, current, e.message))
  page.on('crash', () => console.error(mode, current, 'page crashed'))
  try {
    await page.addInitScript(probe, mode.includes('css'))
    if (mode.includes('panel'))
      await page.addInitScript(() => {
        const get = HTMLCanvasElement.prototype.getContext
        HTMLCanvasElement.prototype.getContext = function (kind, ...args) {
          if (kind === '2d' && this.parentElement?.matches('.glass-window')) return null
          return get.call(this, kind, ...args)
        }
      })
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
      results.steps[name] = r
      persist()
    }
    await page.goto(isDev ? dev : prod, { waitUntil: 'load' })
    await page.locator('.card').first().waitFor()
    await wait(1100)
    results.load = await page.evaluate(() => {
      const r = performance.getEntriesByType('resource')
      return {
        fcp: performance.getEntriesByName('first-contentful-paint')[0]?.startTime,
        requests: r.length,
        bytes: r.reduce((n, e) => n + e.decodedBodySize, 0),
        nodes: document.querySelectorAll('*').length,
        ready: document.querySelectorAll('[data-glass-ready]').length,
        ...window.read(),
      }
    })
    assert.equal(results.load.ready === 0, mode.includes('css'))
    if (mode.includes('noenter')) {
      await page.addStyleTag({ content: '.card {animation:none!important}' })
      await wait(200)
    }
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
    await step('hover', () => page.getByLabel('PostgreSQL at OpenAI').hover(), 520)
    assert.equal(await page.locator('.tech-preview').count(), 1)
    await page.mouse.move(50, 100)
    await wait(350)
    const open = async () => {
      await page
        .locator('.stretched')
        .first()
        .click({ position: { x: 40, y: 35 } })
      await page.locator('.glass-window').waitFor()
    }
    await step('open', open)
    results.panelReady = await page.locator('.glass-window').evaluate(el => el.hasAttribute('data-glass-ready'))
    if (mode.includes('panel')) {
      assert.equal(results.panelReady, false)
      assert.ok(results.steps.hover.draws > 0)
    }
    await step(
      'pointer',
      async () => {
        for (let i = 0; i < 32; i++) {
          await page.mouse.move(55 + i * 8, 155 + i * 10)
        }
      },
      180,
    )
    await step('inDialog', () => scroll('.sheet'), 180)
    await step('close', () => page.keyboard.press('Escape'), 390)
    await page.locator('.glass-window').waitFor({ state: 'hidden' })
    await step('reopen', open)
    await page.keyboard.press('Escape')
    await wait(350)
    await step('sort', () => page.locator('.sortbutton').click(), 560)
    await page.keyboard.press('Escape')
    await wait(420)
    await step(
      'search',
      async () => {
        await page.locator('.search input').click()
        await page.keyboard.type('Rust', { delay: 85 })
        await wait(140)
        for (let i = 0; i < 4; i++) await page.keyboard.press('Backspace', { delay: 65 })
      },
      350,
    )
    assert.equal(await page.locator('.card').count(), 13)
    await wait(150)
    await step('list', () => page.getByLabel('List view', { exact: true }).click(), 520)
    await page.locator('.cards.list').waitFor()
    await step('grid', () => page.getByLabel('Grid view', { exact: true }).click(), 520)
    await page.locator('.cards.grid').waitFor()
    await page.locator('.filterbutton').click()
    await wait(480)
    await page.locator('input.find').click()
    await step(
      'filterInput',
      async () => {
        await page.keyboard.type('Rust', { delay: 85 })
        await wait(140)
        for (let i = 0; i < 4; i++) await page.keyboard.press('Backspace', { delay: 65 })
      },
      350,
    )
    await page.keyboard.press('Escape')
    await page.locator('.glass-window').waitFor({ state: 'hidden' })
    await wait(400)
    await step('save', () => page.locator('.card .save').first().click())
    results.complete = true
    persist()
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
try {
  for (let rep = 1; rep <= reps; rep++) for (const mode of rep % 2 ? modes : [...modes].reverse()) await run(mode, rep)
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
      row.event = median(items.map(x => Math.max(0, ...x.events.map(e => e[1]))))
      return row
    })
    console.log(mode)
    console.table(rows)
  }
} finally {
  persist()
  await browser.close()
  await server.close()
}
