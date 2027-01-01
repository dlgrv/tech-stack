import assert from 'node:assert/strict'
import { writeFileSync } from 'node:fs'

import { chromium } from 'playwright-core'
const samples = []
const optimized = process.argv.includes('--optimized')
for (const variant of optimized ? ['optimized'] : ['base', 'test']) {
  const b = await chromium.launch({ channel: 'chrome' })
  try {
    const p = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 })
    p.setDefaultTimeout(4000)
    p.on('pageerror', e => console.error(e.message))
    await p.addInitScript(() => {
      window.reset = () => {
        window.calls = { Card: 0, TechTile: 0, App: 0, drawDom: 0, draws: 0 }
        window.cards = Array.from(document.querySelectorAll('.card'))
      }
      window.reset()
      const draw = WebGL2RenderingContext.prototype.drawArrays
      WebGL2RenderingContext.prototype.drawArrays = function (...args) {
        window.calls.draws++
        return draw.apply(this, args)
      }
    })
    await p.route(
      /\/src\/(app\/main\.tsx|vendor\/liquid-glass\/(dom-snapshot\.ts|glass-layer\.tsx))(\?|$)/,
      async route => {
        const response = await route.fetch()
        let body = await response.text()
        body = body.replace(
          /function (Card|TechTile|App|drawDom)\d*\([^\n]*?\) \{/g,
          (m, name) => m + ' window.calls.' + name + '++;',
        )
        if (variant === 'test')
          body = body
            .replace('section + layout + onlySaved', 'section + onlySaved')
            .replace(
              'const onScroll = (e) => {',
              'const onScroll = (e) => { if(e.target instanceof Element && host.contains(e.target))return;',
            )
        await route.fulfill({ response, body })
      },
    )
    await p.goto('http://127.0.0.1:5178/')
    await p.locator('.card').first().waitFor()
    await p.waitForTimeout(1350)
    const initial = await p.evaluate(() => window.calls)
    assert.ok(
      initial.Card >= 13 && initial.TechTile >= 65 && initial.App > 0 && initial.drawDom > 0,
      'Check instrumentation: ' + JSON.stringify(initial),
    )
    const c = await p.context().newCDPSession(p)
    await c.send('Performance.enable')
    const metric = async () =>
      (await c.send('Performance.getMetrics')).metrics.find(m => m.name === 'TaskDuration').value
    const step = async (name, action, delay = 300) => {
      await p.evaluate(() => window.reset())
      const a = await metric()
      await action()
      await p.waitForTimeout(delay)
      const taskMs = Math.round(1000 * ((await metric()) - a))
      const r = await p.evaluate(() => ({
        ...window.calls,
        replaced: window.cards.filter(el => !el.isConnected).length,
        animation: getComputedStyle(document.querySelector('.card')).animationName,
      }))
      samples.push({ variant, name, ...r, taskMs })
      console.log(samples.at(-1))
    }
    const scroll = sel =>
      p.evaluate(async sel => {
        const el = document.querySelector(sel)
        if (el.scrollHeight - el.clientHeight < 250) throw Error('insufficient range')
        for (let i = 0; i < 48; i++) {
          await new Promise(requestAnimationFrame)
          el.scrollTop = 250 * Math.sin((i * Math.PI) / 47)
        }
      }, sel)
    if (variant === 'test') await p.addStyleTag({ content: '.card {animation:none!important}' })
    await p.waitForTimeout(250)
    for (let i = 0; i < 2; i++) await step('scroll', () => scroll('html'), 200)
    if (variant === 'test')
      await p.evaluate(() =>
        document.querySelectorAll('style').forEach(s => {
          if (s.textContent === '.card {animation:none!important}') s.disabled = true
        }),
      )
    await p.waitForTimeout(580)
    await step(
      'open',
      () =>
        p
          .locator('.stretched')
          .first()
          .click({ position: { x: 40, y: 35 } }),
      850,
    )
    await p.mouse.move(40, 150)
    await p.waitForTimeout(800)
    for (let i = 0; i < 2; i++) await step('sheet', () => scroll('.sheet'), 200)
    await p.keyboard.press('Escape')
    await p.waitForTimeout(460)
    await step('list', () => p.getByLabel('List view', { exact: true }).click(), 560)
    await step('grid', () => p.getByLabel('Grid view', { exact: true }).click(), 560)
    await p.locator('.filterbutton').click()
    await p.locator('input.find').click()
    await p.waitForTimeout(550)
    await step('type4', () => p.keyboard.type('Rust', { delay: 85 }))
    if (optimized) {
      assert.equal(samples.at(-1).App, 0)
      for (const sample of samples.filter(s => ['open', 'list', 'grid', 'type4'].includes(s.name))) {
        assert.equal(sample.Card + sample.TechTile + sample.replaced, 0)
      }
      await p.keyboard.press('Escape')
      await p.waitForTimeout(400)
      await step('search', () => p.locator('.search input').fill('OpenAI'))
      assert.ok(samples.at(-1).Card > 0 && samples.at(-1).App > 0)
    } else assert.ok(samples.at(-1).App > 0)
  } finally {
    await b.close()
  }
}
writeFileSync(
  new URL(optimized ? 'probes-sdk.json' : 'probes.json', import.meta.url),
  JSON.stringify(samples, null, 2) + '\n',
)
