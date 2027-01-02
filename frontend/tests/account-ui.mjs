import assert from 'node:assert/strict'

import { chromium } from 'playwright-core'

const base = new URL(process.env.APP_URL || 'http://127.0.0.1:5178/')
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const page = await browser.newPage({
    colorScheme: 'dark',
    viewport: { width: 320, height: 568 },
    reducedMotion: process.env.REDUCED_MOTION === '1' ? 'reduce' : 'no-preference',
  })
  if (process.env.CSS_ONLY === '1')
    await page.addInitScript(() => {
      const original = HTMLCanvasElement.prototype.getContext
      HTMLCanvasElement.prototype.getContext = function (kind, ...args) {
        return kind === 'webgl2' ? null : original.call(this, kind, ...args)
      }
    })
  const errors = [],
    requests = []
  page.on('pageerror', e => errors.push(e.message))
  const settings = new URL('/auth/settings', base)
  await page.route(settings.href, route => route.fulfill({ json: { external: { google: false, github: false } } }))
  page.on('request', r => {
    const url = new URL(r.url())
    if (url.origin !== base.origin || /^\/(api|auth)\//.test(url.pathname)) requests.push(`${r.method()} ${r.url()}`)
  })
  page.setDefaultTimeout(5000)
  const button = name => page.getByRole('button', { name, exact: true })
  const item = name => page.getByRole('menuitem', { name, exact: true })
  const menu = page.getByRole('menu')
  await page.goto(new URL('/login/', base).href)
  await page.getByRole('heading', { name: 'Sign in' }).waitFor()
  assert.equal(await page.evaluate(() => getComputedStyle(document.documentElement).colorScheme), 'dark')
  const providerVariant = name => button(`Continue with ${name}`).getAttribute('data-variant')
  assert.equal(await providerVariant('Google'), await providerVariant('GitHub'))
  for (const provider of ['Google', 'GitHub']) {
    await button(`Continue with ${provider}`).click()
    await page
      .getByRole('status')
      .filter({ hasText: `${provider} sign-in is not configured.` })
      .waitFor()
  }
  await button('EN — Language').click()
  await item('RU Русский').click()
  await page.getByRole('status').filter({ hasText: 'Вход через GitHub не настроен.' }).waitFor()
  await button('Войти через Google').waitFor()
  assert.equal(await page.title(), 'Войти · TechStack')
  assert.equal(await page.locator('meta[name=robots]').getAttribute('content'), 'noindex')
  assert.equal(await page.locator('link[rel=canonical]').count(), 0)
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320)
  await button('RU — Язык').click()
  await item('EN English').click()
  await page.getByRole('status').filter({ hasText: 'GitHub sign-in is not configured.' }).waitFor()
  assert.ok(
    requests.length > 0 && requests.every(request => request === `GET ${settings.href}`),
    'Disabled providers must only fetch auth settings, not the catalog or OAuth endpoints',
  )
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320)
  const delayed = Promise.withResolvers()
  await page.route(
    settings.href,
    async route => {
      await delayed.promise
      await route.fulfill({ json: { external: { google: true } } })
    },
    { times: 1 },
  )
  const started = page.waitForRequest(settings.href)
  const aborted = page.waitForEvent('requestfailed', r => r.url() === settings.href)
  await button('Continue with Google').click()
  await started
  await button('Continue as guest').click()
  await page.waitForURL(base.href)
  delayed.resolve()
  await aborted
  const search = page.locator('.search input')
  const expectCatalogSearch = async () => {
    await page.waitForURL(base.href)
    await page.waitForFunction(() => document.querySelector('.search input')?.value === 'OpenAI')
    await button('Clear search').waitFor()
  }
  await search.click()
  await search.fill('OpenAI')
  await expectCatalogSearch()
  await button('Save OpenAI').click()
  await button('Saved (1)').waitFor()
  await button('Sign in').click()
  await item('Sign in').waitFor()
  await page.keyboard.press('Escape')
  await menu.waitFor({ state: 'hidden' })
  assert.equal(await search.inputValue(), 'OpenAI')
  await button('Sign in').click()
  await item('Sign in').click()
  await page.waitForURL(new URL('/login', base).href)
  await button('Back to catalog').click()
  await expectCatalogSearch()
  await button('Saved (1)').waitFor()
  await page.goForward()
  await button('Continue as guest').click()
  await expectCatalogSearch()

  await page.emulateMedia({ colorScheme: 'light' })
  await page.setViewportSize({ width: 1366, height: 900 })
  await page.goto(new URL('/?preview=account', base).href)
  await button('Saved (1)').waitFor()
  await button('Sign in').click()
  await item('Sign in').waitFor()
  assert.equal(await button('Account').count(), 0)
  assert.equal(await item('Log out').count(), 0)
  assert.equal(await item('Saved stacks').count(), 0)
  assert.deepEqual(errors, [])
  console.log('Disabled providers, guest navigation, local bookmarks and account preview isolation passed.')
} finally {
  await browser.close()
}
