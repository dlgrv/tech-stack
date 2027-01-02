import assert from 'node:assert/strict'

import { chromium } from 'playwright-core'

const base = process.env.APP_URL || 'http://127.0.0.1:5178/'
const browser = await chromium.launch({
  channel: 'chrome',
  args: process.env.CSS_ONLY === '1' ? ['--disable-webgl'] : [],
})
try {
  for (const lang of ['en', 'ru']) {
    const page = await browser.newPage({ reducedMotion: 'reduce', colorScheme: lang === 'ru' ? 'dark' : 'light' })
    page.setDefaultTimeout(5000)
    await page.addInitScript(lang => localStorage.setItem('techstack.language', lang), lang)
    const boxes = selector =>
      page
        .locator(selector)
        .evaluateAll(nodes => nodes.map(node => [node.offsetLeft, node.offsetTop, node.offsetWidth, node.offsetHeight]))
    const toolbar = () => boxes('.toolbar small, .filterbutton, .sortbutton, .layouttabs')
    const catalog = Promise.withResolvers()
    await page.route(
      '**/api/v1/companies',
      async route => {
        await catalog.promise
        await route.continue()
      },
      { times: 1 },
    )
    await page.setViewportSize({ width: 921, height: 800 })
    await page.goto(base)
    await page.locator(`html[lang=${lang}] .filterbutton`).waitFor()
    await page.evaluate(() => document.fonts.ready)
    const header = () => boxes('.navtabs, .saved, .filterbutton, .sortbutton')
    const loading = await header()
    const widths = [320, 390, 741, 921, 1440]
    const cardRects = selector =>
      page.locator(selector).evaluateAll(cards =>
        cards.map(card => {
          const { x, y, width, height } = card.getBoundingClientRect()
          return [x, y, width, height]
        }),
      )
    const firstCards = count => cardRects(`.cards > .card:nth-child(-n+${count})`)
    const placeholders = new Map()
    await page.locator('.sortbutton').click()
    await page.locator('[role=menuitem][aria-current=false]').first().click()
    await page.getByRole('menu').waitFor({ state: 'hidden' })
    await page.mouse.move(0, 0)
    await page.locator('.cards[data-loading=shimmer] .skeleton').first().waitFor()
    assert.doesNotMatch(await page.locator('main').innerText(), /Loading catalog|Загрузка каталога/)
    for (const width of widths) {
      await page.setViewportSize({ width, height: 800 })
      const cards = await cardRects('.cards > .skeleton:visible')
      assert.equal(new Set(cards.map(([, top]) => top)).size, 5, `Skeleton rows: ${lang} ${width}px`)
      placeholders.set(width, cards)
    }
    await page.setViewportSize({ width: 921, height: 800 })
    const animate = lang === 'en'
    if (animate) await page.emulateMedia({ reducedMotion: 'no-preference' })
    const grid = page.locator('.cards[role=group]')
    assert.equal(
      await grid.evaluate(el => getComputedStyle(el, '::after').animationName),
      animate ? 'catalog-shimmer' : 'none',
    )
    await page.evaluate(() => {
      window.catalogAnimations = []
      const grid = document.querySelector('.cards[role=group]')
      for (const type of ['animationstart', 'animationend', 'animationcancel']) {
        grid.addEventListener(type, event => window.catalogAnimations.push(`${type}:${event.animationName}`))
      }
    })
    catalog.resolve()
    await page.locator('.cards[aria-busy=false] .card a.stretched').first().waitFor()
    await page.locator('.skeleton').first().waitFor({ state: 'detached' })
    const effects = await page.evaluate(() => window.catalogAnimations)
    for (const effect of ['placeholder-out', 'content-in', 'logo-in']) {
      const starts = effects.filter(event => event === `animationstart:${effect}`).length
      assert.equal(starts > 0, animate, effect)
      assert.equal(effects.filter(event => event === `animationend:${effect}`).length, starts, effect)
      assert.ok(!effects.includes(`animationcancel:${effect}`), effect)
    }
    const entrances = await page
      .locator('.cards > .card')
      .evaluateAll(cards => cards.map(card => getComputedStyle(card).animationName).filter(name => name !== 'none'))
    assert.deepEqual(entrances, [], `Cards must replace skeletons without animating: ${lang}`)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    assert.deepEqual(await header(), loading, `Loading catalog: ${lang}`)
    for (const width of widths) {
      await page.setViewportSize({ width, height: 800 })
      const expected = placeholders.get(width)
      assert.deepEqual(await firstCards(expected.length), expected, `Skeleton geometry: ${lang} ${width}px`)
    }
    for (const width of widths) {
      const at = `${lang} ${width}px`
      await page.setViewportSize({ width, height: 800 })
      const tools = await boxes('.tools > *')
      const saved = page.locator('.saved')
      await saved.click()
      assert.deepEqual(await boxes('.tools > *'), tools, `Toggling saved: ${at}`)
      await saved.click()
      const before = await toolbar()
      await page.locator('.sortbutton').click()
      await page.locator('[role=menuitem][aria-current=false]').first().click()
      await page.getByRole('menu').waitFor({ state: 'hidden' })
      assert.deepEqual(await toolbar(), before, `Changing sort: ${at}`)
      await page.locator('.filterbutton').click()
      const apply = await boxes('.apply button')
      const chip = page.locator('.choices button').first()
      await chip.click()
      assert.deepEqual(await boxes('.apply button'), apply, `Changing result count: ${at}`)
      await page.locator('.apply button').last().click()
      await page.locator('.choices').waitFor({ state: 'hidden' })
      assert.deepEqual(await toolbar(), before, `Applying filter: ${at}`)
      await page.locator('.chips .ui-chip').click()
      await page.getByRole('link', { name: /^OpenAI openai\.com — / }).click({ position: { x: 30, y: 30 } })
      await page.locator('.profile-evidence').waitFor()
      const actions = await boxes('.actions button')
      const emptyLabel = await saved.getAttribute('aria-label')
      const bookmark = page.locator('.actions button').nth(1)
      await bookmark.click()
      await page.locator('.saved[aria-label$="(1)"]').waitFor()
      assert.deepEqual(await boxes('.actions button'), actions, `Saving profile: ${at}`)
      assert.deepEqual(await boxes('.tools > *'), tools, `Adding bookmark: ${at}`)
      const count = await boxes('.profile-technologies small')
      await page.locator('.profile-technologies input').fill('gola')
      assert.deepEqual(await boxes('.profile-technologies small'), count, `Searching technologies: ${at}`)
      await bookmark.click()
      await page.waitForFunction(
        label => document.querySelector('.saved')?.getAttribute('aria-label') === label,
        emptyLabel,
      )
      assert.deepEqual(await boxes('.actions button'), actions, `Removing bookmark: ${at}`)
      await page.locator('.close').click()
      await page.locator('.company-profile').waitFor({ state: 'hidden' })
    }
    await page.close()
  }
  console.log('Control geometry passed in English and Russian.')
} finally {
  await browser.close()
}
