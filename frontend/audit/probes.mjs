import assert from 'node:assert/strict'
import { existsSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { chromium } from 'playwright-core'
import ts from 'typescript'

const { APP_URL, OUT } = process.env
assert.ok(APP_URL, 'APP_URL must point to the Vite dev server')
const output = OUT && resolve(import.meta.dirname, OUT.endsWith('.json') ? OUT : `${OUT}.json`)
if (output) assert.ok(!existsSync(output), `Refusing to overwrite ${output}`)

const modules = new Map([
  ['/src/app/catalog-cards.tsx', ['CompanyCard', 'TechTile', 'TechPreview']],
  ['/src/app/catalog-page.tsx', ['CatalogPage']],
  ['/src/vendor/liquid-glass/dom-snapshot.ts', ['drawDom']],
])

function instrument(path, body) {
  const source = ts.createSourceFile(path, body, ts.ScriptTarget.Latest, false, ts.ScriptKind.JS)
  const names = modules.get(path)
  const probes = []
  function visit(node) {
    if ((ts.isFunctionDeclaration(node) || ts.isFunctionExpression(node)) && node.name && node.body) {
      const name = node.name.text.replace(/\d+$/, '')
      if (names.includes(name)) probes.push({ name, offset: node.body.getStart(source) + 1 })
    }
    ts.forEachChild(node, visit)
  }
  visit(source)
  for (const { name, offset } of probes.reverse()) {
    body = body.slice(0, offset) + `window.calls.${name}++;` + body.slice(offset)
  }
  return probes.map(({ name }) => `window.calls.${name} ??= 0;`).join('') + body
}

function init() {
  const cards = () => Array.from(document.querySelectorAll('.cards[aria-busy=false] > article.card'))
  let previous = []
  window.calls = { draws: 0 }
  window.reset = () => {
    for (const name of Object.keys(window.calls)) window.calls[name] = 0
    previous = cards()
  }
  window.read = () => {
    const current = cards()
    return {
      ...window.calls,
      cards: current.length,
      tiles: document.querySelectorAll('article.card .icons .tile:not(.more)').length,
      replaced: previous.filter(el => !el.isConnected).length,
      animation: getComputedStyle(current[0]).animationName,
    }
  }
  for (const key of ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced']) {
    const original = WebGL2RenderingContext.prototype[key]
    WebGL2RenderingContext.prototype[key] = function (...args) {
      window.calls.draws++
      return original.apply(this, args)
    }
  }
}

const samples = []
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, locale: 'en-US' })
  page.setDefaultTimeout(10000)
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  await page.addInitScript(init)
  for (const path of modules.keys()) {
    await page.route(
      url => url.pathname === path,
      async route => {
        const response = await route.fetch()
        await route.fulfill({ response, body: instrument(path, await response.text()) })
      },
    )
  }
  await page.goto(APP_URL)
  const openAI = page.locator('.cards[aria-busy=false] article.card > a.stretched[href="/company/openai/"]')
  await openAI.waitFor()
  await page.waitForTimeout(1350)
  const initial = await page.evaluate(() => window.read())
  samples.push({ name: 'load', ...initial })
  assert.ok(
    initial.cards > 0 &&
      initial.CompanyCard >= initial.cards &&
      initial.tiles > 0 &&
      initial.TechTile >= initial.tiles &&
      initial.CatalogPage > 0 &&
      initial.drawDom > 0 &&
      initial.draws > 0,
    'Check Vite dev instrumentation and WebGL2: ' + JSON.stringify(initial),
  )
  const cdp = await page.context().newCDPSession(page)
  await cdp.send('Performance.enable')
  const metric = async () =>
    (await cdp.send('Performance.getMetrics')).metrics.find(m => m.name === 'TaskDuration').value
  const step = async (name, action, delay = 300) => {
    await page.evaluate(() => window.reset())
    const start = await metric()
    await action()
    await page.waitForTimeout(delay)
    const taskMs = Math.round(1000 * ((await metric()) - start))
    const result = await page.evaluate(() => window.read())
    samples.push({ name, ...result, taskMs })
    return result
  }
  const scroll = selector =>
    page.locator(selector).evaluate(async el => {
      if (el.scrollHeight - el.clientHeight < 250) throw Error('Insufficient scroll range: ' + el.className)
      for (let i = 0; i < 48; i++) {
        await new Promise(requestAnimationFrame)
        el.scrollTop = 250 * Math.sin((i * Math.PI) / 47)
      }
    })
  for (let i = 0; i < 2; i++) await step('scroll', () => scroll('html'), 200)
  const preview = page.locator('.tech-preview')
  const hover = await step('hover', async () => {
    await page.getByRole('button', { name: 'PostgreSQL at OpenAI' }).hover()
    await preview.waitFor()
  })
  assert.equal(initial.TechPreview, 0, 'Closed previews must not render')
  assert.ok(hover.TechPreview > 0, 'Expected TechPreview on hover')
  await page.mouse.move(40, 150)
  await preview.waitFor({ state: 'hidden' })
  await page.waitForTimeout(580)
  const results = '.company-profile .profile-results'
  await step(
    'open',
    async () => {
      await openAI.click({ position: { x: 40, y: 35 } })
      await page.locator(results).waitFor()
    },
    850,
  )
  await page.mouse.move(40, 150)
  await page.waitForTimeout(800)
  for (let i = 0; i < 2; i++) await step('sheet', () => scroll(results), 200)
  const dialog = page.getByRole('dialog')
  await page.keyboard.press('Escape')
  await dialog.waitFor({ state: 'hidden' })
  await page.waitForTimeout(460)
  for (const layout of ['List', 'Grid']) {
    await step(layout.toLowerCase(), () => page.getByRole('radio', { name: `${layout} view` }).click(), 560)
    await page.locator(`.cards.${layout.toLowerCase()}[aria-busy=false]`).waitFor()
  }
  await page.getByRole('button', { name: 'Filters', exact: true }).click()
  const find = dialog.getByRole('searchbox', { name: 'Find a technology' })
  await find.click()
  await page.waitForTimeout(550)
  const type = await step('type4', () => find.pressSequentially('Rust', { delay: 85 }))
  assert.equal(await find.inputValue(), 'Rust')
  await dialog.locator('.close').click()
  await dialog.waitFor({ state: 'hidden' })
  await page.waitForTimeout(400)
  const search = await step('search', () => page.locator('.search input').fill('OpenAI'))
  assert.ok(search.CatalogPage > 0 && search.cards < initial.cards && search.replaced > 0)
  assert.deepEqual(errors, [])
  assert.equal(type.CatalogPage, 0, 'Filter typing must stay local to the dialog')
  for (const sample of samples.filter(s => ['open', 'list', 'grid', 'type4'].includes(s.name))) {
    assert.equal(sample.CompanyCard + sample.TechTile + sample.replaced, 0, sample.name)
  }
} finally {
  console.table(samples)
  await browser.close()
}
if (output) writeFileSync(output, JSON.stringify(samples, null, 2) + '\n', { flag: 'wx' })
