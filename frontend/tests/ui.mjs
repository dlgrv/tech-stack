import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

import { chromium } from 'playwright-core'

const research = name => JSON.parse(readFileSync(new URL(`../../research/${name}.json`, import.meta.url), 'utf8'))
const current = research('current')
const { categories } = research('catalog')
const sources = Object.values(current).flatMap(company => Object.values(company))
const stacks = Object.values(current).map(
  company => new Set(Object.values(company).flatMap(source => Object.values(source).flat())),
)
const usersOf = (...names) => stacks.filter(stack => names.every(name => stack.has(name))).length
const usersMatching = text => stacks.filter(stack => [...stack].some(name => name.includes(text))).length
const technologies = Object.values(categories).flat().sort()
const ai = categories['AI & ML'].slice().sort()

const smoke = process.argv.includes('--webgl-smoke')
const fallback = process.env.CSS_ONLY === '1'
const reducedMotion = process.env.REDUCED_MOTION === '1' ? 'reduce' : 'no-preference'
if (smoke) assert.ok(!fallback && reducedMotion === 'no-preference', 'WebGL smoke requires WebGL and motion')

const browser = await chromium.launch({
  channel: 'chrome',
  args: smoke ? ['--use-gl=angle', '--use-angle=swiftshader', '--disable-gpu-compositing'] : [],
})
try {
  await run()
} finally {
  await browser.close()
}

async function run() {
  const context = await browser.newContext({ colorScheme: 'dark', reducedMotion, locale: 'en-US' })
  const page = await context.newPage()
  if (fallback)
    await page.addInitScript(() => {
      const context = HTMLCanvasElement.prototype.getContext
      HTMLCanvasElement.prototype.getContext = function (kind, ...args) {
        return kind === 'webgl2' ? null : context.call(this, kind, ...args)
      }
    })
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  const requests = []
  const fonts = []
  page.on('request', request => {
    const path = new URL(request.url()).pathname
    if (request.resourceType() === 'font') fonts.push(path)
    if (path.startsWith('/api/')) requests.push(path)
  })
  page.setDefaultTimeout(smoke ? 45000 : 4500)
  const button = name => page.getByRole('button', { name, exact: true })
  const link = name => page.getByRole('link', { name, exact: true })
  const radio = name => page.getByRole('radio', { name, exact: true })
  const search = page.locator('.search').getByRole('searchbox')
  const count = async n => assert.equal(await page.locator('.card').count(), n)
  const dialog = page.locator('.glass-window[role=dialog]')
  const readyActions = async () => {
    const actions = dialog.locator('.actions button[data-glass-ready]')
    await actions.nth(2).waitFor()
    await dialog.evaluate(el => Promise.all(el.getAnimations().map(a => a.finished)))
    return actions
  }
  const checkFreeze = !fallback && reducedMotion === 'no-preference'
  const glassFilter = page.locator('.filterbutton[data-glass-ready]')
  const pointerSweep = async () => {
    const box = await glassFilter.boundingBox()
    if (smoke) assert.ok(box.y >= 0 && box.y + box.height <= page.viewportSize().height, 'Filter must stay on screen')
    await page.mouse.move(box.x, box.y)
    await page.evaluate(() => {
      window.filterCopies = 0
    })
    await page.mouse.move(box.x + box.width, box.y + 20, { steps: 20 })
  }
  const expectFrozen = async () => {
    await glassFilter
      .locator('canvas')
      .first()
      .evaluate(canvas => {
        const ctx = canvas.getContext('2d')
        const draw = ctx.drawImage.bind(ctx)
        ctx.drawImage = (...args) => {
          window.filterCopies++
          window.filterSource = args[0]
          return draw(...args)
        }
      })
    await pointerSweep()
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))))
    assert.equal(await page.evaluate(() => window.filterCopies), 0, 'Filters should not redraw under a modal')
  }
  const expectResumed = async () => {
    await pointerSweep()
    await page.waitForFunction(() => window.filterCopies > 0)
  }
  await page.goto(process.env.APP_URL || 'http://127.0.0.1:5178/', { waitUntil: 'networkidle' })
  if (fallback) assert.equal(await page.locator('[data-glass-ready]').count(), 0)
  else await glassFilter.waitFor()
  if (smoke) {
    const loaded = await page.evaluate(async () => {
      await document.fonts.ready
      return [...document.fonts].some(face => face.family === 'Inter Variable' && face.status === 'loaded')
    })
    assert.ok(loaded, 'Inter must load for the English catalog')
    assert.ok(fonts.some(url => url.includes('inter-latin-wght')))
    assert.ok(!fonts.some(url => url.includes('inter-latin-ext-')))
    await page.locator('.card > a.stretched').first().press('Enter')
    await readyActions()
    await expectFrozen()
    await page.keyboard.press('Escape')
    await dialog.waitFor({ state: 'hidden' })
    await expectResumed()
    const renderer = await page.evaluate(() => {
      const gl = window.filterSource.getContext('webgl2')
      return gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)
    })
    assert.match(renderer, /SwiftShader/i)
    assert.deepEqual(errors, [])
    console.log(`WebGL glass ready, frozen and resumed: ${renderer}`)
    return
  }
  assert.deepEqual(requests, ['/api/v1/companies'], 'The catalog must not fetch profiles up front')
  assert.equal(
    await page.locator('footer > span').textContent(),
    `${stacks.length} companies · ${technologies.length} technologies · ${sources.length} sources`,
  )
  const featured = page.locator('.icons .tile:not(.more)')
  const slots = await featured.first().evaluate(el => Number(getComputedStyle(el).getPropertyValue('--tile-slots')))
  assert.ok(Number.isInteger(slots) && slots > 1)
  assert.equal(
    await featured.count(),
    stacks.reduce((total, stack) => total + Math.min(slots - 1, stack.size), 0),
  )
  assert.deepEqual(
    await featured.evaluateAll(tiles =>
      tiles.filter(tile => !tile.querySelector('img[data-logo]')).map(tile => tile.ariaLabel),
    ),
    [],
    'Every featured technology should have a logo',
  )
  const checkTheme = async (mode, scheme) => {
    await page.waitForFunction(
      ([mode, scheme]) =>
        document.documentElement.dataset.preference === mode &&
        getComputedStyle(document.documentElement).colorScheme === scheme,
      [mode, scheme],
    )
    const contrast = await page.evaluate(() => {
      const luminance = rgb => {
        const [r, g, b] = rgb
          .match(/\d+/g)
          .map(n => Number(n) / 255)
          .map(v => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
        return 0.2126 * r + 0.7152 * g + 0.0722 * b
      }
      const ratio = (a, b) => {
        const fg = luminance(a),
          bg = luminance(b)
        return (Math.max(fg, bg) + 0.05) / (Math.min(fg, bg) + 0.05)
      }
      const counter = getComputedStyle(document.querySelector('.toolbar small'))
      const track = document.querySelector('.navtabs')
      const highlight = track.querySelector('[data-glass-highlight]')
      return {
        counter: ratio(counter.color, counter.backgroundColor),
        tab: ratio(getComputedStyle(highlight).backgroundColor, getComputedStyle(track).backgroundColor),
      }
    })
    assert.ok(contrast.counter >= 4.5, `${scheme} counter contrast: ${contrast.counter}`)
    if (scheme === 'dark') assert.ok(contrast.tab >= 3, `Active tab contrast: ${contrast.tab}`)
  }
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
      el.addEventListener(
        'click',
        () => {
          window.themeFrame = new Promise(resolve =>
            requestAnimationFrame(() => {
              const root = document.documentElement
              const preference = root.dataset.preference
              const scheme = getComputedStyle(root).colorScheme
              requestAnimationFrame(() => {
                const canvas = el.querySelector('canvas')
                const box = canvas?.getBoundingClientRect()
                let pixel = null
                if (box?.width && box.height) {
                  const rect = el.getBoundingClientRect()
                  const x = ((rect.left + rect.width / 2 - box.left) * canvas.width) / box.width
                  const y = ((rect.top + rect.height / 2 - box.top) * canvas.height) / box.height
                  pixel = [...canvas.getContext('2d').getImageData(x, y, 1, 1).data]
                }
                resolve({ preference, scheme, pixel })
              })
            }),
          )
        },
        { once: true, capture: true },
      )
    })
    await page.getByRole('menuitem', { name: label, exact: true }).click()
    const frame = await page.evaluate(() => window.themeFrame)
    assert.equal(frame.preference, label.toLowerCase())
    assert.equal(frame.scheme, label === 'System' ? 'dark' : label.toLowerCase())
    if (frame.pixel?.[3]) assert.equal(frame.pixel[0] > 160, frame.scheme === 'light', `Stale menu: ${frame.pixel}`)
    await expectClosed()
  }
  await checkTheme('system', 'dark')
  const singleRing = async control =>
    assert.ok(
      await control.evaluate(el => {
        const style = getComputedStyle(el)
        return el.matches(':focus-visible') && style.outlineStyle === 'solid' && style.boxShadow === 'none'
      }),
      'Expected one keyboard focus outline, without a second shadow ring',
    )
  await page.locator('.wordmark').focus()
  await page.keyboard.press('Tab')
  await singleRing(radio('Companies'))
  await page.keyboard.press('Tab')
  await singleRing(button('Saved'))
  const checkSearchFocus = async () =>
    assert.ok(
      await search.evaluate(el => {
        const host = el.closest('.ui-search')
        const icon = getComputedStyle(host.querySelector('.lucide-search'))
        return (
          document.activeElement === el &&
          getComputedStyle(host).outlineStyle === 'none' &&
          icon.color === getComputedStyle(el).caretColor &&
          icon.color !== getComputedStyle(host).color
        )
      }),
      'Focus should accent the search icon, not surround the clear button',
    )
  await page.keyboard.press('Control+k')
  await checkSearchFocus()
  await search.click()
  await page.keyboard.type('goo')
  await checkSearchFocus()
  await page.keyboard.press('Tab')
  await singleRing(button('Clear search'))
  await page.keyboard.press('Shift+Tab')
  await page.emulateMedia({ colorScheme: 'light' })
  await checkTheme('system', 'light')
  await checkSearchFocus()
  await page.keyboard.press('Escape')
  await choose('Dark')
  await checkTheme('dark', 'dark')
  await page.reload({ waitUntil: 'networkidle' })
  await checkTheme('dark', 'dark')
  await page.setViewportSize({ width: 320, height: 400 })
  const about = button('About the data')
  await about.press('Enter')
  const panel = page.locator('.glass-window')
  await panel.waitFor()
  assert.equal(await panel.evaluate(el => getComputedStyle(el).backgroundColor), 'rgb(27, 27, 27)')
  const reading = panel.getByRole('region', { name: 'About the data' })
  await reading.and(page.locator(':focus-visible')).waitFor()
  const background = await page.evaluate(() => scrollY)
  const scrollReading = async key => {
    await reading.evaluate(el => {
      el.addEventListener('scrollend', () => el.toggleAttribute('data-scrolled', true), { once: true })
      el.removeAttribute('data-scrolled')
    })
    await page.keyboard.press(key)
    await panel.locator('.sheet[data-scrolled]').waitFor()
    return reading.evaluate(el => el.scrollTop)
  }
  const bottom = await reading.evaluate(el => el.scrollHeight - el.clientHeight)
  const partial = await scrollReading('PageDown')
  assert.ok(partial > 0 && partial < bottom)
  assert.ok(Math.abs((await scrollReading('End')) - bottom) <= 1)
  assert.equal(await scrollReading('Home'), 0)
  assert.equal(await page.evaluate(() => scrollY), background)
  await page.keyboard.press('Tab')
  await panel.locator('.close:focus').waitFor()
  await page.keyboard.press('Shift+Tab')
  await reading.and(page.locator(':focus')).waitFor()
  await page.keyboard.press('Escape')
  await panel.waitFor({ state: 'hidden' })
  await about.and(page.locator(':focus')).waitFor()
  await choose('Light')
  await page.emulateMedia({ colorScheme: 'dark' })
  await checkTheme('light', 'light')
  await page.setViewportSize({ width: 320, height: 800 })
  await choose('System')
  await checkTheme('system', 'dark')
  await page.reload({ waitUntil: 'networkidle' })
  await checkTheme('system', 'dark')
  assert.ok(await button('Saved').isVisible())
  assert.equal(
    await button('Saved')
      .locator('.ui-label')
      .evaluate(el => getComputedStyle(el).display),
    'none',
  )
  await page.emulateMedia({ colorScheme: 'light' })
  await checkTheme('system', 'light')
  const checkTiles = async () => {
    const tiles = await page.locator('.icons .tile').evaluateAll(nodes =>
      nodes.map(node => {
        const box = node.getBoundingClientRect()
        const logo = node.querySelector('img')?.getBoundingClientRect()
        const centered =
          !logo ||
          (Math.abs(logo.left + logo.right - box.left - box.right) < 1 &&
            Math.abs(logo.top + logo.bottom - box.top - box.bottom) < 1)
        return {
          label: node.ariaLabel || node.textContent,
          width: node.offsetWidth,
          height: node.offsetHeight,
          centered,
        }
      }),
    )
    assert.ok(tiles.length && tiles[0].width > 0)
    for (const { label, width, height, centered } of tiles) {
      assert.ok(centered, `${label}: logo not centered in tile`)
      assert.equal(width, height, `${label}: expected a square tile`)
      assert.ok(Math.abs(width - tiles[0].width) <= 1, `${label}: inconsistent tile size`)
    }
  }
  const repo = page.getByRole('link', { name: 'GitHub repository' })
  assert.equal(await repo.getAttribute('href'), 'https://github.com/dlgrv/tech-stack')
  assert.equal(await repo.getAttribute('target'), '_blank')
  assert.equal(await repo.getAttribute('rel'), 'noopener noreferrer')
  for (const width of [320, 390, 425, 768, 1024, 1366]) {
    await page.setViewportSize({ width, height: 900 })
    await page.waitForTimeout(450)
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width)
    const mark = await page.locator('.wordmark').boundingBox()
    const saved = await page.locator('.tools .saved').boundingBox()
    const github = await repo.boundingBox()
    assert.ok(saved.x >= mark.x + mark.width, `Saved button at ${width}px`)
    assert.ok(github.width === github.height && github.x >= saved.x + saved.width, `GitHub after Saved at ${width}px`)
    await checkTiles()
    const footers = await page.locator('.cardfoot').evaluateAll(nodes => nodes.map(node => node.offsetTop))
    assert.ok(Math.max(...footers) - Math.min(...footers) <= 1, `Misaligned card footers at ${width}px`)
    if ([390, 1366].includes(width)) await page.screenshot({ path: `node_modules/preview${width}.png` })
  }
  await count(stacks.length)
  const profileLinks = page.locator('.card > a.stretched[href]')
  const hrefs = () => profileLinks.evaluateAll(nodes => nodes.map(a => a.getAttribute('href')).sort())
  assert.deepEqual(
    await hrefs(),
    Object.keys(current)
      .map(slug => `/company/${slug}/`)
      .sort(),
  )
  const openAI = link('OpenAI openai.com — View stack')
  assert.equal(await openAI.getAttribute('href'), '/company/openai/')
  assert.equal(await openAI.textContent(), 'OpenAI openai.com')
  const openAIUrl = new URL('/company/openai/', page.url()).href
  const catalogUrl = page.url()
  const [tab] = await Promise.all([
    context.waitForEvent('page', { timeout: 6000 }),
    openAI.click({ modifiers: ['ControlOrMeta'], position: { x: 38, y: 38 } }),
  ])
  tab.setDefaultTimeout(6000)
  await tab.waitForURL(openAIUrl)
  await tab.getByRole('dialog', { name: 'OpenAI tech stack' }).waitFor()
  await tab.close()
  assert.equal(page.url(), catalogUrl, 'A modified click must not open the profile in the original tab')
  assert.equal(await page.locator('button button, button a, a button, .card canvas').count(), 0)
  assert.equal(await page.locator('.toolbar small .sr-only').textContent(), String(stacks.length))
  if (reducedMotion === 'reduce') {
    assert.equal(
      await page
        .locator('.card')
        .first()
        .evaluate(el => getComputedStyle(el).animationName),
      'none',
    )
  }
  await page.keyboard.press('Control+k')
  assert.ok(await search.evaluate(el => el === document.activeElement))
  for (const [product, slug] of [
    ['GLM-OCR', 'zai'],
    ['Cursor', 'spacex'],
    ['Grok', 'spacex'],
    ['Claude Cowork', 'anthropic'],
    ['DeepSeek Recipe', 'deepseek'],
    ['Kimi Code Desktop', 'moonshot'],
    ['MiniMax Agent', 'minimax'],
    ['Qwen Code', 'alibaba'],
    ['Coze Loop', 'bytedance'],
    ['Perplexity Hydra', 'perplexity'],
  ]) {
    await search.fill(product)
    assert.deepEqual(await hrefs(), [`/company/${slug}/`], product)
  }
  for (const removed of [
    'asyncio',
    'aiosqlite',
    'WebSockets',
    'JSONL',
    'Rockset',
    'Scalding',
    'codex-app-server-client',
  ]) {
    await search.fill(removed)
    await count(0)
  }
  const resetEmpty = async target => {
    await button('Clear search & filters').press('Enter')
    await target.and(page.locator(':focus-visible')).waitFor()
    assert.equal(await search.inputValue(), '')
  }
  await resetEmpty(profileLinks.first())
  await search.fill('Go')
  await link('Google google.com — View stack').waitFor()
  assert.ok((await page.locator('.card').count()) > usersOf('Go'))
  for (const [expected, queries] of [
    [usersOf('Go'), ['gol', 'gola', 'golan', 'golang', '  GoLa  ']],
    [usersOf('Kubernetes'), ['k8', 'k8s']],
    [usersMatching('PostgreSQL'), ['postgrés', 'postgres', 'postgresq', 'postgresql']],
    [usersOf('Node.js'), ['nodej', 'nodejs']],
    [usersOf('React'), ['reactj', 'reactjs', 'react.js']],
  ]) {
    for (const query of queries) {
      await search.fill(query)
      await count(expected)
    }
  }
  await search.fill('PyTorch')
  await count(usersMatching('PyTorch'))
  assert.equal(await page.locator('.toolbar small .sr-only').textContent(), String(usersMatching('PyTorch')))
  await button('Clear search').click()
  await count(stacks.length)
  const bookmark = button('Save OpenAI')
  await bookmark.press('Enter')
  await page.locator('[data-glass-toast]').filter({ hasText: 'OpenAI saved' }).waitFor()
  await bookmark.and(page.locator(':focus-visible')).waitFor()
  await button('Saved (1)').press('Enter')
  await count(1)
  await bookmark.press('Enter')
  const browse = button('Browse companies')
  await browse.and(page.locator(':focus-visible')).waitFor()
  await page.keyboard.press('Enter')
  await profileLinks.first().and(page.locator(':focus-visible')).waitFor()
  await bookmark.click()
  await button('Saved (1)').waitFor()
  await page.reload({ waitUntil: 'networkidle' })
  await button('Saved (1)').click()
  await count(1)
  await radio('Companies').click()
  await count(stacks.length)
  assert.equal(await page.locator('.tile canvas, .tile[data-glass-host]').count(), 0)
  await button('PostgreSQL at OpenAI').hover()
  const preview = page.locator('.tech-preview')
  await preview.waitFor()
  assert.match(await preview.textContent(), /DB & storage/)
  const explore = preview.getByRole('button', { name: 'Explore technology' })
  assert.equal(await explore.getAttribute('data-glass-host'), '')
  assert.equal(await preview.locator('button').count(), 1)
  if (!fallback) await explore.locator('canvas').first().waitFor()
  const previewOverflow = await preview.locator('.ui-popover-scroll').evaluate(async el => {
    await Promise.all(el.parentElement.getAnimations().map(animation => animation.finished))
    return [el.scrollWidth - el.clientWidth, el.scrollHeight - el.clientHeight]
  })
  assert.deepEqual(previewOverflow, [0, 0], 'Hover preview must fit without scrollbars')
  await explore.click()
  await preview.waitFor({ state: 'hidden' })
  await count(usersOf('PostgreSQL'))
  await page.locator('.filterbutton:focus').waitFor()
  const showResults = async () => {
    await dialog.locator('.apply button').last().click()
    await dialog.waitFor({ state: 'hidden' })
  }
  const removeWithKeyboard = async name => {
    const viewport = page.viewportSize()
    await page.setViewportSize({ width: 390, height: 568 })
    const control = button(name)
    await control.focus()
    await control.evaluate(el => el.scrollIntoView({ block: 'start' }))
    assert.ok(await button('Filters (1)').evaluate(el => el.getBoundingClientRect().bottom < 0))
    await page.keyboard.press('Enter')
    const filters = button('Filters')
    await singleRing(filters)
    const box = await filters.boundingBox()
    assert.ok(
      box.y >= 0 && box.y + box.height <= page.viewportSize().height,
      `${name}: Filters focus off screen at ${box.y}`,
    )
    await page.setViewportSize(viewport)
  }
  await removeWithKeyboard('Remove PostgreSQL filter')
  await count(stacks.length)
  await page.keyboard.press('Enter')
  await button('PostgreSQL').click()
  await showResults()
  await removeWithKeyboard('Clear all')
  await count(stacks.length)
  if (!fallback)
    await page.evaluate(() => {
      const probe = document.createElement('div')
      probe.id = 'backdrop-probe'
      probe.style.cssText = 'position:fixed;inset:0;background:#ff0080;pointer-events:none'
      document.body.append(probe)
    })
  await openAI.press('Enter')
  const checkFilterScroll = async () => {
    const sheet = dialog.locator('.sheet:has(.choices)')
    const overflow = await sheet.evaluate(async el => {
      const frame = () => new Promise(resolve => requestAnimationFrame(resolve))
      let max = 0
      do {
        await frame()
        max = Math.max(max, el.scrollHeight - el.clientHeight, el.scrollWidth - el.clientWidth)
      } while (el.parentElement.getAnimations().some(a => a.playState === 'running'))
      return max
    })
    assert.equal(overflow, 0, 'Opening filters must not flash an outer scrollbar')
    if (!fallback) await sheet.locator('.apply [data-glass-ready]').waitFor()
    assert.ok(
      await sheet.evaluate(el => {
        const list = el.querySelector('.choices')
        list.scrollTop = list.scrollHeight
        const scrolled = list.scrollTop > 0
        list.scrollTop = 0
        return scrolled && el.scrollHeight === el.clientHeight && el.scrollWidth === el.clientWidth
      }),
      'Only the technology list should scroll',
    )
  }
  await page.getByRole('dialog', { name: 'OpenAI tech stack' }).waitFor()
  assert.equal(page.url(), openAIUrl)
  const canonical = page.locator('link[rel=canonical]')
  assert.equal(await canonical.getAttribute('href'), 'https://techstack.dlgrv.com/company/openai/')
  assert.equal(await page.title(), 'OpenAI tech stack | TechStack')
  const schema = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent())
  assert.equal(schema.url, await canonical.getAttribute('href'))
  assert.equal(schema.about.name, 'OpenAI')
  if (!fallback) {
    const actions = await readyActions()
    const pixels = await actions.evaluateAll(buttons =>
      buttons.map(button => {
        const canvas = button.querySelector('canvas')
        const rect = canvas.getBoundingClientRect(),
          host = button.getBoundingClientRect()
        const x = ((host.x + host.width / 2 - rect.x) * canvas.width) / rect.width
        const y = ((host.y + host.height / 2 - rect.y) * canvas.height) / rect.height
        return [...canvas.getContext('2d').getImageData(x, y, 1, 1).data]
      }),
    )
    assert.equal(pixels.length, 3, 'Language, Save and Copy link should all use glass surfaces')
    for (const [r, g, b, a] of pixels) {
      assert.ok(a > 0 && Math.min(r, g, b) > 220, `Page visible through dialog action: ${r},${g},${b},${a}`)
    }
    await page.locator('#backdrop-probe').evaluate(el => el.remove())
  }
  await page.goBack()
  await dialog.waitFor({ state: 'hidden' })
  await button('Filters').click()
  await checkFilterScroll()
  await page.goForward()
  await page.getByRole('dialog', { name: 'OpenAI tech stack' }).waitFor()
  assert.equal(await dialog.count(), 1, 'Forward must replace the filters, not stack dialogs')
  assert.deepEqual(
    requests.filter(path => path.startsWith('/api/v1/companies/')),
    ['/api/v1/companies/openai'],
    'Prefetch, opening and Forward share a single profile request',
  )
  assert.equal(await page.locator('.choices').count(), 0)
  await page.waitForTimeout(750)
  assert.equal(await dialog.evaluate(el => getComputedStyle(el).backgroundColor), 'rgb(255, 255, 255)')
  assert.equal(await dialog.locator(':scope > canvas').count(), 0)
  await page.screenshot({ path: 'node_modules/profile.png' })
  if (checkFreeze) await expectFrozen()
  const removeBookmark = button('Saved — Remove from bookmarks')
  assert.equal(await removeBookmark.innerText(), 'Saved')
  await removeBookmark.press('Enter')
  await button('Save').and(page.locator(':focus-visible')).waitFor()
  await page.locator('[data-glass-toast]').filter({ hasText: 'OpenAI removed from saved' }).waitFor()
  assert.doesNotMatch(
    await dialog.innerText(),
    /Historical|Implementation details|первая версия клиентской библиотеки Habitat/i,
  )
  const profileSearch = dialog.getByRole('searchbox')
  await profileSearch.fill('gola')
  assert.deepEqual(await dialog.locator('.stack-groups .tech-name').allTextContents(), ['Go'])
  await profileSearch.press('Escape')
  const profileFrame = await dialog.boundingBox()
  for (const name of ['ChatGPT', 'gpt-oss', 'All products', 'Codex']) {
    await dialog.locator('.product-filters').getByRole('button', { name, exact: true }).click()
    assert.deepEqual(await dialog.boundingBox(), profileFrame, `${name} should keep the profile size and position`)
  }
  const codex = Object.values(current.openai).flatMap(source =>
    Object.entries(source)
      .filter(([scope]) => scope.startsWith('Codex / '))
      .map(([, names]) => names),
  )
  const codexStack = [...new Set(codex.flat())].sort()
  assert.ok(['Rust', 'TypeScript'].every(name => codexStack.includes(name)))
  assert.ok(!codexStack.includes('Ratatui'))
  assert.deepEqual((await dialog.locator('.stack-groups .tech-name').allTextContents()).sort(), codexStack)
  assert.equal(await dialog.locator('.application').count(), codex.length)
  assert.doesNotMatch(
    await dialog.innerText(),
    /Historical|Implementation details|JSONL|JSON-RPC|Server-Sent Events|HTTP|codex-app-server-client/i,
  )
  const applied = (await dialog.locator('.application-tech').allTextContents()).flatMap(text => text.split(' · '))
  assert.deepEqual([...new Set(applied)].sort(), codexStack)
  await button('Rust').click()
  await button('All companies using Rust').click()
  await dialog.waitFor({ state: 'hidden' })
  await count(usersOf('Rust'))
  await page.locator('.filterbutton:focus').waitFor()
  await page.keyboard.press('Tab')
  assert.ok(await button('Market cap — Sort results').evaluate(el => el === document.activeElement))
  if (checkFreeze) await expectResumed()
  await button('Filters (1)').click()
  const chipLayout = () =>
    dialog
      .locator('.choices button')
      .evaluateAll(chips => chips.map(chip => [chip.offsetLeft, chip.offsetTop, chip.offsetWidth, chip.offsetHeight]))
  const unselected = await chipLayout()
  const chip = dialog.locator('.choices button').first()
  await chip.click()
  assert.deepEqual(await chipLayout(), unselected, 'Selecting a filter must not reflow any row')
  await chip.click()
  assert.deepEqual(await chipLayout(), unselected)
  const filterSearch = page.getByRole('searchbox', { name: 'Find a technology' })
  await filterSearch.focus()
  await page.keyboard.press('Control+k')
  assert.ok(await filterSearch.evaluate(el => el === document.activeElement))
  const checkFilterStatus = async (input, empty, single) => {
    const status = await dialog.locator('.choices').getByRole('status').elementHandle()
    assert.equal(await status.textContent(), '')
    await input.fill('no-such-tech-xyz')
    assert.equal(await status.textContent(), empty)
    assert.ok(await input.evaluate(el => el.matches(':focus')))
    await input.fill('k8')
    assert.equal(await status.textContent(), single)
    await page.keyboard.press('Escape')
    assert.equal(await status.textContent(), '')
    assert.ok(await input.evaluate(el => el.matches(':focus')))
    await status.dispose()
  }
  await checkFilterStatus(filterSearch, 'No technology found', '1 technology')
  await filterSearch.fill('go')
  await button('Go').waitFor()
  await button('Google Cloud').waitFor()
  await filterSearch.fill('java')
  await button('Java').waitFor()
  await button('JavaScript').waitFor()
  await filterSearch.fill('k8')
  assert.deepEqual(await dialog.locator('.choices button').allTextContents(), ['Kubernetes'])
  await filterSearch.fill('PostgreSQL')
  assert.deepEqual(await dialog.locator('.choices button').allTextContents(), ['AlloyDB for PostgreSQL', 'PostgreSQL'])
  await button('PostgreSQL').click()
  assert.equal(await button('PostgreSQL').getAttribute('aria-pressed'), 'true')
  assert.equal(await dialog.locator('.choices canvas').count(), 0)
  const matches = usersOf('Rust', 'PostgreSQL')
  assert.ok(matches > 0)
  await button(`Show ${matches} ${matches === 1 ? 'company' : 'companies'}`).click()
  await count(matches)
  await button('Filters (2)').waitFor()
  const firstCard = await page.locator('.card').first().elementHandle()
  await radio('List view').press('Space')
  await page.locator('.cards.list').waitFor()
  assert.ok(await firstCard.evaluate(el => el === document.querySelector('.cards.list .card')))
  const wide = page.viewportSize()
  await page.setViewportSize({ width: 390, height: 844 })
  await page.locator('.cards.grid .icons').first().waitFor()
  await page.locator('.sortbutton:focus-visible').waitFor()
  await page.setViewportSize(wide)
  await page.locator('.cards.list').waitFor()
  await firstCard.dispose()
  await button('Clear all').click()
  await checkTiles()
  await openMenu('Market cap — Sort results')
  await page.keyboard.press('Escape')
  await expectClosed()
  assert.ok(await button('Market cap — Sort results').evaluate(el => el === document.activeElement))
  await openMenu('Market cap — Sort results')
  await page.getByRole('menuitem', { name: 'Name A–Z' }).click()
  await expectClosed()
  await button('Name A–Z — Sort results').waitFor()
  assert.equal(await page.locator('.card h3').first().textContent(), 'Airbnb')
  await radio('Technologies').click()
  const checkDirectory = async expected =>
    assert.deepEqual((await page.locator('.techcard strong').allTextContents()).sort(), expected)
  await checkDirectory(technologies)
  await button('AI & ML').press('Space')
  await checkDirectory(ai)
  await button('AI & ML').press('Enter')
  assert.equal(await button('All').getAttribute('aria-pressed'), 'true')
  await checkDirectory(technologies)
  await button('AI & ML').click()
  await checkDirectory(ai)
  await button('DSPy 1 company').click()
  await count(1)
  assert.equal(await page.locator('.card h3').textContent(), 'Dropbox')
  await button('Clear all').click()
  await count(stacks.length)
  await radio('Technologies').click()
  await button('Developer tools').click()
  await page.setViewportSize({ width: 390, height: 800 })
  await page.waitForFunction(() => {
    const bar = document.querySelector('.category-bar')
    const item = bar.querySelector('[aria-pressed=true]').getBoundingClientRect()
    return item.left >= bar.getBoundingClientRect().left - 1 && item.right <= bar.getBoundingClientRect().right + 1
  })
  await button('Developer tools').press('Space')
  assert.equal(await button('All').getAttribute('aria-pressed'), 'true')
  assert.ok(
    await button('All').evaluate(el => el === document.activeElement),
    'Clearing a category must keep keyboard focus visible',
  )
  await page.setViewportSize({ width: 320, height: 568 })
  const categoryButtons = page.locator('.category-bar button')
  const lastCategory = (await categoryButtons.count()) - 1
  for (const direction of [1, -1]) {
    if (direction === -1) {
      await page.setViewportSize(wide)
      await page.waitForFunction(() => document.querySelector('.category-bar').scrollLeft === 0)
      await page.setViewportSize({ width: 320, height: 568 })
      await page.waitForFunction(() => {
        const bar = document.querySelector('.category-bar')
        const focused = bar.querySelector('button:last-child:focus-visible')
        return focused && focused.getBoundingClientRect().right <= bar.getBoundingClientRect().right - 4
      })
    }
    let i = direction === 1 ? 0 : lastCategory
    while (i + direction >= 0 && i + direction <= lastCategory) {
      i += direction
      await page.keyboard.press(direction === 1 ? 'Tab' : 'Shift+Tab')
      assert.ok(
        await categoryButtons.nth(i).evaluate(el => {
          const item = el.getBoundingClientRect()
          const bar = el.parentElement.getBoundingClientRect()
          const style = getComputedStyle(el)
          const inset = parseFloat(style.outlineWidth) + parseFloat(style.outlineOffset) - 1
          return (
            el.matches(':focus-visible') &&
            style.outlineStyle === 'solid' &&
            parseFloat(style.outlineWidth) > 0 &&
            item.left >= bar.left + inset &&
            item.right <= bar.right - inset
          )
        }),
        `Category ${i} must have visible keyboard focus`,
      )
    }
  }
  assert.equal(await button('All').getAttribute('aria-pressed'), 'true')
  await button('Developer tools').press('Space')
  await page.setViewportSize(wide)
  await page.locator('.techcard').filter({ hasText: 'TypeScript' }).click()
  const scoped = await hrefs()
  assert.equal(await button('Remove TypeScript · Developer tools filter').innerText(), 'TypeScript · Developer tools')
  assert.ok(scoped.length && scoped.length < usersOf('TypeScript'))
  const typeScript = button('TypeScript')
  await button('Filters (1)').click()
  await filterSearch.fill('TypeScript')
  await typeScript.click()
  await typeScript.click()
  await showResults()
  assert.deepEqual(await hrefs(), scoped)
  await button('Filters (1)').click()
  assert.equal(await filterSearch.inputValue(), '')
  assert.equal(await typeScript.getAttribute('aria-pressed'), 'true')
  await filterSearch.fill('TypeScript')
  await dialog.getByRole('button', { name: 'Clear all' }).click()
  assert.equal(await filterSearch.inputValue(), 'TypeScript')
  await typeScript.click()
  await showResults()
  await count(usersOf('TypeScript'))
  await button('Clear all').click()
  await count(stacks.length)
  await radio('Technologies').click()
  await search.fill('no-such-tech-xyz')
  await resetEmpty(page.locator('.techcard').first())
  await button('DB & storage').click()
  await search.fill('Apache Pinot')
  await count(1)
  await page.locator('.techcard').click()
  await count(1)
  await page.setViewportSize({ width: 390, height: 800 })
  await link('Stripe stripe.com — View stack').click({ position: { x: 38, y: 38 } })
  await dialog.waitFor()
  await page.keyboard.press('Escape')
  await dialog.waitFor({ state: 'hidden' })
  await button('Filters (1)').click()
  await checkFilterScroll()
  await page.keyboard.press('Escape')
  await dialog.waitFor({ state: 'hidden' })
  await button('Clear all').click()
  await count(stacks.length)
  await radio('Technologies').click()
  await page.locator('.techcard').filter({ hasText: 'Swift' }).first().click()
  await page.waitForFunction(() => {
    const first = document.querySelector('.cards .card:not(.techcard)')?.getBoundingClientRect()
    return (
      first &&
      document.querySelector('.toolbar').getBoundingClientRect().top >= 0 &&
      first.top >= 0 &&
      first.bottom <= innerHeight
    )
  })
  await button('Clear all').click()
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
  await checkTheme('system', 'light')
  await button('Saved').waitFor()

  await radio('Technologies').click()
  await button('AI & ML').click()
  await other.evaluate(() => localStorage.setItem('techstack.language', 'ru'))
  const selected = button('ИИ и машинное обучение')
  await selected.waitFor()
  assert.equal(await selected.getAttribute('aria-pressed'), 'true')
  assert.ok(
    await selected.evaluate(el => {
      const bar = el.closest('.category-bar').getBoundingClientRect(),
        item = el.getBoundingClientRect()
      return item.left >= bar.left - 1 && item.right <= bar.right + 1
    }),
    'The selected category must remain visible',
  )
  await checkDirectory(ai)
  await other.evaluate(() => localStorage.removeItem('techstack.language'))
  await radio('Companies').click()
  await other.close()

  await search.fill('OpenAI')
  await button('EN — Language').press('ArrowDown')
  const english = page.getByRole('menuitem', { name: 'EN English', exact: true })
  const russian = page.getByRole('menuitem', { name: 'RU Русский', exact: true })
  assert.equal(await russian.getAttribute('lang'), 'ru')
  const focus = page.locator(':focus')
  await english.and(focus).dispatchEvent('keydown', { key: 'р', code: 'KeyH', bubbles: true, cancelable: true })
  await russian.and(focus).waitFor()
  await page.keyboard.press('Enter')
  await page.locator('html[lang=ru]').waitFor()
  await page.setViewportSize({ width: 320, height: 568 })
  await page.locator('.filterbutton').click()
  await checkFilterScroll()
  await checkFilterStatus(
    dialog.getByRole('searchbox', { name: 'Найти технологию' }),
    'Технологии не найдены',
    '1 технология',
  )
  await page.keyboard.press('Escape')
  await dialog.waitFor({ state: 'hidden' })
  await page.setViewportSize({ width: 390, height: 800 })
  assert.equal(await search.inputValue(), 'OpenAI')
  assert.equal(await search.getAttribute('placeholder'), `${await search.getAttribute('aria-label')}…`)
  await count(1 + usersMatching('OpenAI'))
  await button('Сохранить OpenAI').click()
  const toastRu = page.locator('[data-glass-toast]').filter({ hasText: 'OpenAI: добавлено в закладки' })
  await toastRu.getByRole('button', { name: 'Закрыть', exact: true }).waitFor()
  await page.reload({ waitUntil: 'networkidle' })
  await link('OpenAI openai.com — Посмотреть стек').click({ position: { x: 38, y: 38 } })
  await dialog.locator('.application p[lang=ru]').first().waitFor()
  assert.match(await dialog.locator('.application p').first().innerText(), /[а-яё]/i)
  assert.equal(await page.title(), 'Стек OpenAI | TechStack')
  assert.equal(await button('Сохранено — Убрать из закладок').innerText(), 'Сохранено')
  await dialog.getByRole('button', { name: 'Закрыть', exact: true }).click()
  await dialog.waitFor({ state: 'hidden' })
  await openMenu('RU — Язык')
  await english.click()
  await page.locator('html[lang=en]').waitFor()

  const returnUrl = page.url()
  const bottomCard = page.locator('.card > a.stretched').last()
  await bottomCard.focus()
  assert.ok(await page.evaluate(() => scrollY > innerHeight))
  await page.keyboard.press('Enter')
  await dialog.locator('.close:focus').waitFor()
  await page.reload({ waitUntil: 'networkidle' })
  await dialog.locator('.close:focus').waitFor()
  await page.keyboard.press('Escape')
  await page.waitForURL(returnUrl)
  await page.waitForFunction(() => {
    const link = document.querySelector('.wordmark:focus-visible')
    if (!link) return false
    const rect = link.getBoundingClientRect()
    const style = getComputedStyle(link)
    const inset = parseFloat(style.outlineWidth) + parseFloat(style.outlineOffset)
    return rect.top >= inset && rect.bottom <= innerHeight - inset
  })

  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new DOMException('Blocked', 'SecurityError')
      },
    })
    Object.defineProperty(navigator, 'clipboard', { value: undefined })
  })
  await page.goto(`${base.href}#company/openai`, { waitUntil: 'networkidle' })
  await dialog.waitFor()
  const unavailable = page
    .getByRole('status')
    .filter({ hasText: 'Couldn’t copy the link. Copy it from the next field.' })
  await button('Copy link').press('Enter')
  await unavailable.waitFor()
  await page.keyboard.press('Enter')
  await unavailable.waitFor({ state: 'hidden' })
  await unavailable.waitFor()
  const manual = page.getByLabel('Copy this link', { exact: true })
  assert.equal(await manual.inputValue(), openAIUrl)
  await button('Copy link').and(focus).waitFor()
  await page.keyboard.press('Tab')
  await manual.and(focus).waitFor()
  assert.ok(await manual.evaluate(el => el.readOnly && el.selectionStart === 0 && el.selectionEnd === el.value.length))
  await page.keyboard.press('Meta+.')
  await dialog.waitFor({ state: 'hidden' })
  await page.waitForURL(base.href)
  assert.equal(await canonical.getAttribute('href'), 'https://techstack.dlgrv.com/')
  await button('Save OpenAI').press('Space')
  await button('Saved (1)').waitFor()
  await choose('Dark')
  await checkTheme('dark', 'dark')
  for (const active of [false, true]) {
    if (active) await page.reload({ waitUntil: 'networkidle' })
    await radio('Technologies').click()
    await button('Developer tools').click()
    await page.locator('.techcard').filter({ hasText: 'TypeScript' }).click()
    await button('Filters (1)').click()
    await filterSearch.fill('TypeScript')
    if (!active) await typeScript.click()
    await page.route(
      '**/api/v1/companies',
      async route => {
        const companies = await (await route.fetch()).json()
        await route.fulfill({ json: companies.filter(c => !c.groups['Developer tools']?.includes('TypeScript')) })
      },
      { times: 1 },
    )
    await page.clock.setFixedTime(new Date((await page.evaluate(() => Date.now())) + 6 * 60_000))
    await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange', { bubbles: true })))
    await page.waitForFunction(
      n => document.querySelectorAll('.card').length === n,
      active ? 0 : stacks.length - scoped.length,
    )
    if (active) {
      assert.equal(await typeScript.getAttribute('aria-description'), 'Developer tools')
      await typeScript.click()
    }
    assert.equal(await typeScript.getAttribute('aria-description'), null)
    await typeScript.click()
    await showResults()
    await count(usersOf('TypeScript') - scoped.length)
  }
  assert.deepEqual(errors, [])
  console.log(
    'Responsive layout, search, bookmarks, profiles, multi-select filters, sorting and technology navigation passed.',
  )
}
