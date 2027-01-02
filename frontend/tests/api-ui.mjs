import assert from 'node:assert/strict'

import { chromium } from 'playwright-core'

const base = new URL(process.env.APP_URL || 'http://127.0.0.1:5178/')
const api = '/api/v1/companies'
const summary = {
  name: 'Example',
  slug: 'stable-id',
  industry: 'Testing',
  domain: 'example.org',
  tech: ['Kubernetes'],
  groups: { Infrastructure: ['Kubernetes'] },
  sourceCount: 1,
}
const profile = {
  ...summary,
  sources: [{ title: 'First source', url: 'https://example.org/doc', note: 'Example note', tech: summary.tech }],
}
const browser = await chromium.launch({
  channel: 'chrome',
  args: process.env.CSS_ONLY === '1' ? ['--disable-webgl'] : [],
})
try {
  const page = await browser.newPage()
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  page.setDefaultTimeout(6000)
  const button = name => page.getByRole('button', { name, exact: true })
  const dialog = page.getByRole('dialog')
  const listGate = Promise.withResolvers()
  const profileGate = Promise.withResolvers()
  let listRequests = 0,
    profileRequests = 0,
    missingRequests = 0
  const unavailable = { status: 503, json: { message: 'private server details' } }
  await page.route(`**${api}**`, async route => {
    switch (new URL(route.request().url()).pathname) {
      case api:
        ++listRequests
        await listGate.promise
        return route.fulfill(listRequests <= 2 ? unavailable : { json: [summary] })
      case `${api}/stable-id`:
        ++profileRequests
        await profileGate.promise
        return route.fulfill(profileRequests <= 2 ? unavailable : { json: profile })
      default:
        ++missingRequests
        return route.fulfill({ status: 404, json: { message: 'Not found' } })
    }
  })
  await page.addInitScript(() => localStorage.setItem('techstack.saved', '["Example", "obsolete"]'))
  base.searchParams.set('source', 'test')
  const profileUrl = new URL('/company/stable-id/', base).href
  await page.goto(profileUrl + base.search)
  await page.locator('.cards[aria-busy=true] .skeleton[aria-hidden=true]').first().waitFor()
  assert.doesNotMatch(await page.locator('main').innerText(), /Loading catalog/)
  await dialog.getByText('Loading profile…').waitFor()
  assert.equal(await page.getByText('No matches found').count(), 0)
  profileGate.resolve()
  await dialog.getByText('Could not load this profile.').waitFor()
  assert.equal(
    await page.locator('link[rel=canonical]').getAttribute('href'),
    'https://techstack.dlgrv.com/company/stable-id/',
  )
  assert.equal(await page.locator('script[type="application/ld+json"], meta[name=robots], .snapshot').count(), 0)
  await dialog.getByRole('button', { name: 'Language' }).click()
  await page.getByRole('menuitem', { name: 'Русский' }).click()
  await dialog.getByRole('alert').filter({ hasText: 'Не удалось загрузить профиль.' }).waitFor()
  await dialog.getByRole('button', { name: 'Повторить' }).waitFor()
  await dialog.getByRole('button', { name: 'Язык' }).click()
  await page.getByRole('menuitem', { name: 'English' }).click()
  assert.equal(profileRequests, 2, 'Switching languages must not retry a failed request')
  await button('Try again').press('Enter')
  await dialog.getByText('First source').waitFor()
  await dialog.locator('.close:focus-visible').waitFor()
  await dialog.getByRole('button', { name: 'Saved — Remove from bookmarks', exact: true }).waitFor()
  await page.evaluate(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: async url => {
          window.copiedUrl = url
        },
      },
    })
  })
  await button('Copy link').click()
  assert.equal(await page.evaluate(() => window.copiedUrl), profileUrl)
  await dialog.getByRole('button', { name: 'Close', exact: true }).click()
  await page.waitForURL(base.href)
  await page.locator('.wordmark:focus').waitFor()
  listGate.resolve()
  await page.getByText('Could not load the catalog.').waitFor()
  assert.equal(await page.locator('.cards[aria-busy=true], .skeleton').count(), 0)
  assert.equal(listRequests, 2)
  assert.doesNotMatch(await page.locator('body').innerText(), /private server details/)
  await button('Try again').press('Enter')
  await button('Saved (1)').waitFor()
  await page.locator('.controls button:focus-visible').waitFor()
  await page.locator('.search input').fill('k8s')
  const card = page.getByRole('link', { name: 'Example example.org — View stack', exact: true })
  await card.click()
  await page.waitForURL(profileUrl)
  await dialog.getByText('First source').waitFor()
  assert.equal(profileRequests, 3, 'Reopening a cached profile must not refetch')
  await page.goBack()
  await dialog.waitFor({ state: 'hidden' })
  assert.equal(page.url(), base.href)
  await card.and(page.locator(':focus')).waitFor()
  assert.equal(await page.locator('.search input').inputValue(), 'k8s')
  await card.press('Enter')
  await dialog.getByText('First source').waitFor()
  await page.reload()
  await dialog.locator('.close:focus').waitFor()
  await page.keyboard.press('Escape')
  await page.waitForURL(base.href)
  await page.locator('.wordmark:focus-visible').waitFor()
  const delayed = Promise.withResolvers()
  await page.route(
    `**${api}`,
    async route => {
      await delayed.promise
      await route.fulfill({ json: [summary] })
    },
    { times: 1 },
  )
  await page.goto(profileUrl)
  await button('Kubernetes').press('Enter')
  await button('All companies using Kubernetes').press('Enter')
  const disabledFilter = page.locator('.filterbutton:focus-visible[aria-disabled=true]')
  await disabledFilter.waitFor()
  assert.deepEqual(
    await disabledFilter.evaluate(async el => {
      await Promise.all(el.getAnimations({ subtree: true }).map(animation => animation.finished))
      return [el, ...el.querySelectorAll(':scope > :is(svg, span)')].map(node => getComputedStyle(node).opacity)
    }),
    ['1', '0.4', '0.4'],
  )
  await button('Remove Kubernetes filter').press('Enter')
  await button('Filters').and(page.locator(':focus-visible')).waitFor()
  delayed.resolve()
  await card.waitFor()
  await button('Filters').and(page.locator(':focus-visible')).waitFor()
  await page.goto(new URL('/company/missing/', base).href)
  await dialog.getByText('Company not found').waitFor()
  assert.equal(missingRequests, 1)
  assert.equal(await page.locator('meta[name=robots]').getAttribute('content'), 'noindex')
  assert.equal(await page.locator('link[rel=canonical]').count(), 0)
  await page.goto(`${base.href}#company/../invalid`)
  await dialog.getByText('Company not found').waitFor()
  assert.equal(missingRequests, 1, 'Invalid slugs must not generate requests')
  await page.route(`**${api}`, route => route.fulfill({ json: [{ ...summary, slug: 'removed' }] }))
  base.searchParams.set('source', 'removed')
  const replaced = page.waitForResponse(r => new URL(r.url()).pathname === api)
  await page.goto(base.href)
  assert.deepEqual(await (await replaced).json(), [{ ...summary, slug: 'removed' }])
  await card.hover({ position: { x: 38, y: 38 } })
  const removed = page.waitForResponse(r => new URL(r.url()).pathname === `${api}/removed`)
  await page.mouse.down()
  await (await removed).finished()
  await page.mouse.up()
  await dialog.getByText('Company not found').waitFor()
  await dialog.getByRole('button', { name: 'Close', exact: true }).click()
  await page.waitForURL(base.href)
  assert.equal(missingRequests, 2, 'Opening must not repeat a just-failed prefetch')
  await page.route(`**${api}`, route => route.fulfill({ status: 204 }))
  await page.route(`**${api}/stable-id`, route =>
    route.fulfill({
      json: { ...profile, sources: [{ ...profile.sources[0], url: 'not a URL' }] },
    }),
  )
  await page.goto(`${base.href}#company/stable-id`)
  await page.reload()
  await page.getByText('Could not load the catalog.').waitFor()
  await dialog.getByText('Could not load this profile.').waitFor()
  await dialog.getByRole('button', { name: 'Close', exact: true }).click()
  await page.waitForURL(base.href)
  await page.route(`**${api}`, route => route.fulfill({ json: [] }))
  await button('Try again').click()
  await page.getByText('No companies published yet.').waitFor()
  assert.equal(await page.locator('.card').count(), 0)
  assert.deepEqual(errors, [])
  console.log('Independent deep links, bookmarks, loading, retry, caching, 404 and empty list passed.')
} finally {
  await browser.close()
}
