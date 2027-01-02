import assert from 'node:assert/strict'

import { chromium } from 'playwright-core'

const base = process.env.APP_URL || 'http://127.0.0.1:5178/'
const long = 'LongTechnologyNameWithoutBreaks'.repeat(2)
const tech = [long, 'Rust', ...Array.from({ length: 128 }, (_, i) => `Tool ${i}`)]
const summary = {
  slug: 'example',
  name: 'Example',
  industry: 'Testing',
  domain: 'example.org',
  sourceCount: 30,
  tech,
  groups: { Backend: tech.slice(0, 55), 'Media & graphics': tech.slice(55) },
}
const sources = Array.from({ length: 30 }, (_, i) => ({
  url: `https://example.org/source/${i}`,
  title: `Source ${i}`,
  note: 'Component description',
  translations: { ru: { note: 'Описание компонента' } },
  tech: tech.filter((_, j) => j % 30 === i),
}))
const applications = sources.slice(0, -1).flatMap((s, i) =>
  [0, 1].map(n => ({
    product: i === 1 ? undefined : `Product ${i % 17}`,
    component: `Module ${n}`,
    platform: 'Android, iOS',
    purpose: `Task ${i}.${n}`,
    translations: { ru: { component: `Модуль ${n}`, purpose: `Задача ${i}.${n}` } },
    historical: false,
    url: s.url,
    tech: i === 1 ? s.tech.slice(0, 3) : s.tech,
    date: n ? '2025-01-02' : '2025',
    evidence: `Evidence ${i}.${n}`,
  })),
)
applications[0].translations.ru.component = { invalid: true }
applications[1].translations.ru.purpose = '   '
applications[3].translations = { ru: { component: '', purpose: ['invalid'] } }
sources[0].translations.ru.note = { invalid: true }
sources[1].title = '개인정보 처리방침'
sources[1].translations.en = { note: 'Do not override the base copy' }
sources[2].translations.ru.note = '   '
sources[3].translations = { ru: null }
sources[4].translations = []
delete sources[5].translations
const context = 'Wire format'
sources[0].tech.push(context)
applications.push(
  { ...applications[0], product: 'Hidden product', historical: true },
  { ...applications[0], product: 'Hidden product', tech: [context] },
)
const browser = await chromium.launch({
  channel: 'chrome',
  args: process.env.CSS_ONLY === '1' ? ['--disable-webgl'] : [],
})
try {
  const page = await browser.newPage({ reducedMotion: 'reduce' })
  page.setDefaultTimeout(6000)
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  await page.route('**/api/v1/companies**', route =>
    route.fulfill({
      json: route.request().url().endsWith('/example') ? { ...summary, sources, applications } : [summary],
    }),
  )
  const dialog = page.getByRole('dialog')
  const button = name => dialog.getByRole('button', { name, exact: true })
  const tab = name => dialog.getByRole('radio', { name, exact: true })
  const search = dialog.getByRole('searchbox', { name: 'Find a technology' })
  const noOverflow = async () =>
    assert.deepEqual(
      await dialog
        .locator('.sheet, .profile-results, .stack-groups, .ui-chip')
        .evaluateAll(els => els.filter(el => el.scrollWidth > el.clientWidth + 1).map(el => el.className)),
      [],
    )

  await page.goto(new URL('/company/example/', base).href)
  await tab('Applications (58)').waitFor()
  const checkFocusWrap = async () => {
    const last = dialog.locator('.additional-sources a').last()
    await button('Close').press('Shift+Tab')
    await last.and(page.locator(':focus-visible')).waitFor()
    assert.ok(
      await last.evaluate(el => {
        const rect = el.getBoundingClientRect()
        return el.contains(document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2))
      }),
      'Reverse tabbing from Close must reveal the last source',
    )
    await page.keyboard.press('Tab')
    await button('Close').and(page.locator(':focus')).waitFor()
  }
  await checkFocusWrap()
  const frame = await dialog.boundingBox()
  assert.equal(frame.width, 1060)
  const backdrop = page.locator('[data-slot=dialog-backdrop]')
  assert.equal(await backdrop.evaluate(el => getComputedStyle(el).backdropFilter), 'blur(10px)')
  const columns = await dialog.locator('.profile-evidence').boundingBox()
  const tabLayout = () =>
    dialog.getByRole('radio').evaluateAll(tabs => tabs.map(tab => [tab.offsetLeft, tab.offsetWidth, tab.offsetHeight]))
  const fullTabs = await tabLayout()
  assert.equal(await dialog.locator('.stack-group button').count(), 130)
  assert.equal(await dialog.locator('.product-group').count(), 18)
  assert.equal(await dialog.locator('.additional-sources a').getAttribute('href'), sources[29].url)
  assert.equal(await dialog.locator('.application p[lang=en]').count(), 58)
  const checkSpacing = async (selector, gap) => {
    const spacing = await dialog
      .locator(`${selector} + ${selector}`)
      .first()
      .evaluate(row => {
        const prev = row.previousElementSibling
        const before = getComputedStyle(prev)
        const after = getComputedStyle(row)
        return [
          before.borderBottomWidth,
          after.borderTopWidth,
          row.getBoundingClientRect().top -
            prev.getBoundingClientRect().bottom +
            parseFloat(before.paddingBottom) +
            parseFloat(after.paddingTop),
        ]
      })
    assert.deepEqual(spacing, ['0px', '0px', gap], selector)
  }
  await checkSpacing('.product-group', 32)
  await checkSpacing('.application', 24)
  const first = dialog.locator('.application').first()
  assert.doesNotMatch(await dialog.innerText(), /Historical|Implementation details|Hidden product|Wire format/)
  await first.getByText('Android, iOS').waitFor()
  assert.equal(await first.locator('time').getAttribute('datetime'), '2025')
  await first.getByRole('button', { name: 'Quote' }).click()
  await first.getByText('Evidence 0.0').waitFor()
  assert.equal(await first.locator('blockquote').evaluate(el => getComputedStyle(el).borderLeftStyle), 'solid')
  const citation = first.getByRole('link', { name: 'example.org — Source 0', exact: true })
  assert.equal(await citation.getAttribute('href'), sources[0].url)
  const lastQuote = dialog.locator('.citation button').last()
  const list = dialog.locator('.profile-results')
  await list.evaluate(el => {
    el.scrollTop = el.scrollHeight
  })
  await lastQuote.click()
  assert.ok(
    await list.evaluate(el => {
      const quote = el.querySelector('.application:last-child blockquote')
      return (
        quote.getBoundingClientRect().top + parseFloat(getComputedStyle(quote).lineHeight) <=
        el.getBoundingClientRect().bottom
      )
    }),
    'Opening the final quote must reveal the first line',
  )
  await list.evaluate(el => {
    el.scrollTop = el.scrollHeight
  })
  const quoteBox = await lastQuote.boundingBox()
  await lastQuote.click()
  assert.equal(await lastQuote.getAttribute('aria-expanded'), 'false')
  assert.equal(await list.locator('.application').last().locator('blockquote').count(), 0)
  assert.deepEqual(await lastQuote.boundingBox(), quoteBox, 'Collapsing the final quote must not move its button')
  const viewport = page.viewportSize()
  await page.setViewportSize({ ...viewport, height: viewport.height - 60 })
  await page.waitForFunction(() => !document.querySelector('.profile-results').style.getPropertyValue('--quote-space'))
  await page.setViewportSize({ width: 841, height: 620 })
  await lastQuote.focus()
  for (let i = 0; i < 12; i++) {
    await page.keyboard.press('Shift+Tab')
    assert.ok(
      await page.evaluate(() => {
        const target = document.activeElement
        const rect = target.getBoundingClientRect()
        return (
          target.closest('.citation') &&
          target.contains(document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2))
        )
      }),
      `Sticky product heading must not hide keyboard focus at step ${i}`,
    )
  }
  await page.setViewportSize(viewport)
  await button('Tool 127').scrollIntoViewIfNeeded()
  await noOverflow()
  await button('Product not specified').click()
  await tab('Applications (2)').waitFor()
  assert.deepEqual(await tabLayout(), fullTabs, 'Filtering must not move the tabs')
  assert.equal(await dialog.locator('.stack-groups button').count(), 3)
  assert.equal(await dialog.locator('.stack-group').count(), 0)
  assert.equal(await search.count(), 0)
  assert.deepEqual(await dialog.boundingBox(), frame, 'A short stack must keep the full profile frame')
  const chips = await dialog.locator('.stack-groups').boundingBox()
  const evidence = await dialog.locator('.profile-evidence').boundingBox()
  assert.deepEqual(evidence, columns, 'Changing products must not move the results column')
  assert.ok(evidence.x >= chips.x + chips.width)
  await noOverflow()
  const chooseLanguage = async (name, option, lang) => {
    await button(name).click()
    await page.getByRole('menuitem', { name: option, exact: true }).click()
    await page.locator(`html[lang=${lang}]`).waitFor()
    await page.getByRole('menu').waitFor({ state: 'hidden' })
  }
  await button('Rust').click()
  await first.getByRole('button', { name: 'Quote' }).click()
  await first.getByText('Evidence 1.0').waitFor()
  await chooseLanguage('EN — Language', 'RU Русский', 'ru')
  assert.equal(await button('Продукт не указан').getAttribute('aria-pressed'), 'true')
  assert.equal(await button('Rust').getAttribute('aria-pressed'), 'true')
  assert.equal(await first.locator('h4[lang=ru]').innerText(), 'Модуль 0')
  assert.equal(await first.locator('p[lang=ru]').innerText(), 'Задача 1.0')
  const source = first.getByRole('link', { name: `example.org — ${sources[1].title}`, exact: true })
  assert.equal(await source.innerText(), 'example.org')
  assert.equal(await source.getAttribute('lang'), null)
  assert.equal(await first.locator('blockquote[lang=en]').innerText(), 'Evidence 1.0')
  const second = dialog.locator('.application').nth(1)
  assert.equal(await second.locator('h4[lang=en]').innerText(), 'Module 1')
  assert.equal(await second.locator('p[lang=en]').innerText(), 'Task 1.1')
  await tab('Источники (1)').click()
  assert.equal(await dialog.locator('.source p[lang=ru]').innerText(), 'Описание компонента')
  await chooseLanguage('RU — Язык', 'EN English', 'en')
  assert.equal(await dialog.locator('.source p').innerText(), 'Component description')
  await tab('Sources (1)').click()
  assert.equal(await dialog.locator('.source').getAttribute('href'), sources[1].url)
  await button('All products').click()
  await tab('Sources (30)').waitFor()
  await checkSpacing('.source', 24)
  await dialog.locator('.source').last().scrollIntoViewIfNeeded()
  await button('Rust').click()
  await search.fill('Tool 27')
  assert.equal(await dialog.locator('.profile-selection').count(), 0, 'Search must not leave a hidden selection active')
  assert.equal(await dialog.locator('.profile-technologies small').innerText(), '1 / 130')
  await search.press('Escape')
  assert.equal(await search.inputValue(), '')
  await tab('Sources (30)').waitFor()
  await search.fill('Tool 27')
  const searchStatus = await dialog.locator('.stack-groups').getByRole('status').elementHandle()
  assert.equal(await searchStatus.textContent(), '1 technology')
  await search.fill('missing-tool')
  assert.equal(await searchStatus.textContent(), 'No technology found')
  assert.ok(await search.evaluate(el => el.matches(':focus')))
  await chooseLanguage('EN — Language', 'RU Русский', 'ru')
  await tab('Источники (30)').waitFor()
  const ruSearch = dialog.getByRole('searchbox', { name: 'Найти технологию' })
  assert.equal(await ruSearch.inputValue(), 'missing-tool')
  assert.equal(await searchStatus.textContent(), 'Технологии не найдены')
  await ruSearch.fill('Tool 27')
  assert.equal(await searchStatus.textContent(), '1 технология')
  assert.ok(await ruSearch.evaluate(el => el.matches(':focus')))
  await searchStatus.dispose()
  assert.deepEqual(await dialog.locator('.source p[lang=en]').allTextContents(), Array(5).fill('Component description'))
  await tab('Применение (58)').click()
  assert.equal(await first.locator('h4[lang=en]').innerText(), 'Module 0')
  assert.equal(await first.locator('p[lang=ru]').innerText(), 'Задача 0.0')
  assert.equal(await second.locator('h4[lang=ru]').innerText(), 'Модуль 1')
  assert.equal(await second.locator('p[lang=en]').innerText(), 'Task 0.1')
  await chooseLanguage('RU — Язык', 'EN English', 'en')
  await tab('Applications (58)').click()
  assert.equal(await search.inputValue(), 'Tool 27')
  await search.press('Enter')
  await button('View sources').press('Enter')
  assert.equal(await dialog.locator('.source').getAttribute('href'), sources[29].url)
  assert.ok(
    await tab('Sources (1)').evaluate(el => el === document.activeElement),
    'View sources must focus the selected tab',
  )
  await page.keyboard.press('Tab')
  assert.ok(await button('Clear Tool 27 selection').evaluate(el => el === document.activeElement))
  await page.keyboard.press('Enter')
  assert.ok(await button('Tool 27').evaluate(el => el === document.activeElement))
  await tab('Applications (58)').click()

  await page.setViewportSize({ width: 320, height: 640 })
  await page.emulateMedia({ colorScheme: 'dark' })
  const mobileFrame = await dialog.boundingBox()
  const bar = dialog.locator('.product-filters')
  const close = await dialog.locator('.close').boundingBox()
  assert.ok(
    close.y + close.height <= (await dialog.locator('.sheet').boundingBox()).y,
    'The close button must never cover the scrolling profile',
  )
  const sheet = dialog.locator('.sheet')
  await checkFocusWrap()
  const mobileQuote = list.locator('.application').last().locator('blockquote')
  await lastQuote.click()
  await mobileQuote.waitFor()
  await sheet.evaluate(el => {
    el.scrollTop = el.scrollHeight
  })
  const mobileQuoteBox = await lastQuote.boundingBox()
  await lastQuote.click()
  assert.equal(await lastQuote.getAttribute('aria-expanded'), 'false')
  assert.equal(await mobileQuote.count(), 0)
  assert.deepEqual(
    await lastQuote.boundingBox(),
    mobileQuoteBox,
    'Collapsing the final quote must not move its button on mobile',
  )
  await button('All products').focus()
  for (let i = 0; i < 4; i++) {
    await page.keyboard.press('Tab')
    assert.ok(
      await bar.evaluate(el => {
        const rect = document.activeElement.getBoundingClientRect(),
          bounds = el.getBoundingClientRect()
        return el.contains(document.activeElement) && rect.left >= bounds.left - 1 && rect.right <= bounds.right + 1
      }),
      'The focused product should be fully visible',
    )
  }
  await button('Product not specified').click()
  assert.deepEqual(await dialog.boundingBox(), mobileFrame)
  await button('Product not specified').click()
  assert.equal(await bar.evaluate(el => el.scrollLeft), 0)
  assert.equal(await button('All products').getAttribute('aria-pressed'), 'true')
  await search.fill('longtechnology')
  await button(long).click()
  await tab('Applications (2)').waitFor()
  await noOverflow()
  await button(`All companies using ${long}`).click()
  await dialog.waitFor({ state: 'hidden' })
  await page.getByRole('button', { name: `Remove ${long} filter` }).waitFor()
  await page.setViewportSize({ width: 1280, height: 720 })
  await page.getByRole('button', { name: 'Filters (1)', exact: true }).click()
  await dialog.locator('.choices').waitFor()
  assert.equal((await dialog.boundingBox()).width, 590, 'Only company profiles should be wide')

  await page.goto(new URL('/', base).href)
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 844 })
    for (const method of ['button', 'escape', 'outside']) {
      await page.locator('.card a.stretched').click()
      await tab('Applications (58)').waitFor()
      await page.waitForFunction(() =>
        ['[role=dialog]', '[data-slot=dialog-backdrop]'].every(selector => {
          const node = document.querySelector(selector)
          return (
            node &&
            !node.hasAttribute('data-starting-style') &&
            getComputedStyle(node).opacity === '1' &&
            node.getAnimations().every(a => a.playState === 'finished')
          )
        }),
      )
      await dialog.evaluate((el, method) => {
        const bg = document.querySelector('[data-slot=dialog-backdrop]')
        if (method === 'button') bg.style.transitionDuration = '300ms'
        if (method === 'escape') el.style.transitionDuration = '300ms'
        const frames = []
        window.exitFrames = null
        function sample() {
          if (!el.isConnected && !bg.isConnected) {
            window.exitFrames = frames
            return
          }
          if (frames.length || el.hasAttribute('data-closed')) {
            frames.push([el, bg].map(node => (node.checkVisibility() ? Number(getComputedStyle(node).opacity) : 0)))
          }
          requestAnimationFrame(sample)
        }
        sample()
      }, method)
      if (method === 'button') await dialog.locator('.close').click()
      else if (method === 'escape') await page.keyboard.press('Escape')
      else await page.mouse.click(4, 4)
      await page.waitForURL(new URL('/', base).href)
      const frames = await (await page.waitForFunction(() => window.exitFrames)).jsonValue()
      await page.locator('.card a.stretched:focus').waitFor()
      const at = `${width}px ${method}: ${JSON.stringify(frames)}`
      assert.ok(frames.length, at)
      if (method === 'button')
        assert.ok(
          frames.some(([dialog, bg]) => dialog === 0 && bg > 0),
          at,
        )
      if (method === 'escape')
        assert.ok(
          frames.some(([dialog, bg]) => bg === 0 && dialog > 0),
          at,
        )
      for (const [i, frame] of frames.entries()) {
        if (i)
          assert.ok(
            frame.every((value, j) => value <= frames[i - 1][j]),
            at,
          )
      }
    }
  }
  let now = Date.now()
  const refresh = async (items, groups = summary.groups) => {
    await page.route(
      '**/api/v1/companies/example',
      route =>
        route.fulfill({
          json: { ...summary, groups, sources, applications: items },
        }),
      { times: 1 },
    )
    const refreshed = page.waitForResponse('**/api/v1/companies/example')
    now += 6 * 60_000
    await page.clock.setFixedTime(new Date(now))
    await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange', { bubbles: true })))
    assert.equal((await refreshed).status(), 200)
  }
  await page.locator('.card a.stretched').click()
  await first.getByRole('button', { name: 'Quote' }).click()
  await first.getByText('Evidence 0.0').waitFor()
  await refresh([applications[1], applications[0], ...applications.slice(2)])
  await first.getByText('Task 0.1').waitFor()
  assert.equal(await first.locator('.citation button').getAttribute('aria-expanded'), 'false')
  await second.getByText('Evidence 0.0').waitFor()
  await refresh(applications)
  await first.getByText('Evidence 0.0').waitFor()
  await search.fill('Rust')
  await button('Rust').click()
  await tab('Sources (1)').click()
  await refresh([])
  await dialog.locator('.profile-evidence').waitFor({ state: 'detached' })
  assert.equal(await search.count(), 0)
  assert.equal(await button('Rust').getAttribute('aria-pressed'), 'true')
  assert.ok(await button('Rust').evaluate(el => el === document.activeElement))
  assert.equal(await dialog.locator('.source').getAttribute('href'), sources[1].url)
  await dialog.locator('.source').focus()
  await refresh(applications)
  await tab('Sources (1)').waitFor()
  assert.ok(await button('Rust').evaluate(el => el === document.activeElement))
  assert.equal(await tab('Sources (1)').getAttribute('aria-checked'), 'true')
  assert.equal(await search.inputValue(), '')
  await tab('Applications (2)').click()
  await first.getByText('Task 1.0').waitFor()
  await button('Product 0').click()
  await search.fill('Tool 28')
  await button('Tool 28').click()
  await refresh([applications[0]])
  await bar.waitFor({ state: 'detached' })
  assert.equal(await search.inputValue(), 'Tool 28')
  assert.equal(await button('Tool 28').getAttribute('aria-pressed'), 'true')
  await refresh(applications)
  await bar.waitFor()
  assert.equal(await button('All products').getAttribute('aria-pressed'), 'true')
  await button('Product not specified').click()
  await button('Rust').click()
  await refresh([applications[0]])
  await tab('Applications (1)').waitFor()
  await first.getByText('Task 0.0').waitFor()
  assert.equal(await dialog.locator('.product-filters, .profile-selection').count(), 0)
  await dialog.locator('.close').focus()
  await refresh([])
  await dialog.locator('.profile-evidence').waitFor({ state: 'detached' })
  assert.ok(await dialog.locator('.close').evaluate(el => el === document.activeElement))
  await dialog.locator('.source').first().focus()
  const repeated = { ...summary.groups, Frontend: [long, 'Rust'] }
  await refresh(applications, repeated)
  await tab('Applications (58)').waitFor()
  const rust = button('Rust')
  assert.equal(await rust.count(), 2)
  assert.ok(
    await button(long)
      .first()
      .evaluate(el => el === document.activeElement),
  )
  await rust.last().click()
  await button('Clear Rust selection').press('Enter')
  assert.ok(await rust.first().evaluate(el => el === document.activeElement))
  await rust.last().click()
  await tab('Sources (1)').click()
  await refresh([], repeated)
  await dialog.locator('.profile-evidence').waitFor({ state: 'detached' })
  assert.ok(await rust.first().evaluate(el => el === document.activeElement))
  assert.deepEqual(errors, [])
  console.log('Company profile layout, product/technology filters, sources, evidence and mobile navigation passed.')
} finally {
  await browser.close()
}
