import assert from 'node:assert/strict'
import { createHash, randomBytes, randomUUID } from 'node:crypto'

import { chromium } from 'playwright-core'

const base = new URL(process.env.APP_URL)
const auth = process.env.AUTH_ADDRESS
assert.match(auth, /^127\.0\.0\.1:\d+$/)
assert.notEqual(auth, '127.0.0.1:9999')
assert.match(base.href, /^http:\/\/127\.0\.0\.1:\d+\/$/)
assert.notEqual(base.port, '5178')
const settings = await fetch(`http://${auth}/settings`).then(r => r.json())
assert.ok(settings.external.email && !settings.disable_signup && !settings.external.github && !settings.external.google)

async function issue(path, body) {
  const response = await fetch(`http://${auth}/${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    redirect: 'error',
  })
  assert.equal(response.status, 200, path)
  return response.json()
}

async function register(name) {
  const credentials = { email: `${name.toLowerCase()}@example.test`, password: randomBytes(24).toString('hex') }
  await issue('signup', {
    ...credentials,
    data: { full_name: name, avatar_url: 'https://avatars.githubusercontent.com/u/1234' },
  })
  return () => issue('token?grant_type=password', credentials)
}

const alice = await register('Alice')
const bob = await register('Bob')
const browser = await chromium.launch({ channel: 'chrome', args: ['--disable-webgl'] })
const errors = []
const button = (page, name) => page.getByRole('button', { name, exact: true })
const item = (page, name) => page.getByRole('menuitem', { name, exact: true })
const bookmarks = '/api/v1/me/bookmarks'
const sessionKey = 'techstack.auth'
const login = new URL('/login', base).href

async function device() {
  const context = await browser.newContext({ reducedMotion: 'reduce' })
  context.setDefaultTimeout(8000)
  context.on('weberror', e => errors.push(e.error().name))
  context.on('request', request => {
    if (new URL(request.url()).pathname.startsWith('/api/v1/companies') && request.headers().authorization)
      errors.push('Public bearer')
  })
  await context.route('https://avatars.githubusercontent.com/**', route => route.abort())
  await context.route('**/auth/settings', route =>
    route.fulfill({ json: { external: { google: true, github: true } } }),
  )
  return context.newPage()
}

async function signIn(page, name, session) {
  const code = randomUUID()
  let challenge,
    exchanged = false
  await page.route(
    '**/auth/authorize?*',
    route => {
      const params = new URL(route.request().url()).searchParams
      assert.equal(params.get('provider'), name.toLowerCase())
      assert.equal(params.get('redirect_to'), login)
      assert.equal(params.get('code_challenge_method').toLowerCase(), 's256')
      challenge = params.get('code_challenge')
      return route.fulfill({ status: 302, headers: { location: `${login}?code=${code}` } })
    },
    { times: 1 },
  )
  await page.route(
    '**/auth/token?grant_type=pkce',
    route => {
      const body = route.request().postDataJSON()
      assert.ok(
        body.auth_code === code && challenge === createHash('sha256').update(body.code_verifier).digest('base64url'),
      )
      exchanged = true
      return route.fulfill({
        json: { ...session, provider_token: 'not-for-storage', provider_refresh_token: 'not-for-storage' },
      })
    },
    { times: 1 },
  )
  await button(page, 'Sign in').click()
  await item(page, 'Sign in').click()
  await button(page, `Continue with ${name}`).click()
  await page.waitForURL(base.href)
  await button(page, 'Account').waitFor()
  assert.ok(exchanged)
  assert.ok(
    await page.evaluate(key => {
      const saved = JSON.parse(localStorage.getItem(key))
      return !!saved?.access_token && !saved.provider_token && !saved.provider_refresh_token
    }, sessionKey),
  )
}

async function signOut(page) {
  await button(page, 'Account').click()
  const revoked = page.waitForResponse(r => r.url().includes('/auth/logout?scope=local'))
  await item(page, 'Log out').click()
  await button(page, 'Sign in').waitFor()
  assert.equal((await revoked).status(), 204)
  assert.equal(await page.evaluate(key => localStorage.getItem(key) === null, sessionKey), true)
  await button(page, 'Saved').waitFor()
}

async function saved(page, name, value) {
  await page.locator(`button[aria-label="Save ${name}"][aria-pressed="${value}"]:enabled`).waitFor()
}

try {
  const page = await device()
  await page.goto(`${login}?error=access_denied&error_description=hidden`)
  await page.getByText(/cancelled or denied/).waitFor()
  assert.equal(page.url(), login)
  await button(page, 'Continue as guest').click()
  await button(page, 'Save Stripe').click()
  await button(page, 'Saved (1)').waitFor()
  const original = await alice()
  await page.route(`**${bookmarks}/merge`, route => route.fulfill({ status: 503, json: {} }), { times: 1 })
  await signIn(page, 'GitHub', original)
  await page.getByText('Could not sync your bookmarks.').waitFor()
  await button(page, 'Try again').click()
  await saved(page, 'Stripe', true)
  await button(page, 'Account').click()
  await page.getByText('Alice', { exact: true }).waitFor()
  await page.locator('.account-heading span').filter({ hasText: 'A' }).waitFor()
  await item(page, 'Saved stacks').click()
  await page.getByRole('heading', { name: 'Saved stacks' }).waitFor()
  await button(page, 'Saved (1)').click()
  await button(page, 'Save GitHub').click()
  await button(page, 'Saved (2)').waitFor()
  await page.route(`**${bookmarks}/stripe`, route => route.fulfill({ status: 503, json: {} }), { times: 1 })
  await button(page, 'Save Stripe').click()
  await page.getByText('Could not update bookmarks. Please try again.').first().waitFor()
  await saved(page, 'Stripe', true)
  await page.getByRole('link', { name: 'Stripe stripe.com — View stack', exact: true }).click()
  const dialog = page.getByRole('dialog', { name: 'Stripe tech stack' })
  await button(dialog, 'Saved — Remove from bookmarks').click()
  await button(dialog, 'Save').waitFor()
  await button(dialog, 'Close').click()
  await saved(page, 'Stripe', false)
  await page.evaluate(key => {
    const session = JSON.parse(localStorage.getItem(key))
    session.expires_at = Math.floor(Date.now() / 1000) + 5
    localStorage.setItem(key, JSON.stringify(session))
  }, sessionKey)
  const refresh = page.waitForResponse(r => r.url().endsWith('/auth/token?grant_type=refresh_token'))
  await page.reload()
  assert.equal((await refresh).status(), 200)
  await saved(page, 'GitHub', true)
  assert.ok(
    await page.evaluate(
      ([key, old]) => JSON.parse(localStorage.getItem(key)).refresh_token !== old,
      [sessionKey, original.refresh_token],
    ),
  )
  const rotated = await alice()
  await page.route(
    `**${bookmarks}/stripe`,
    async route => {
      await page.evaluate(([key, value]) => localStorage.setItem(key, JSON.stringify(value)), [sessionKey, rotated])
      await route.fulfill({ status: 401, json: {} })
    },
    { times: 1 },
  )
  const verified = page.waitForResponse(r => r.url().endsWith('/api/v1/me') && r.status() === 200)
  await button(page, 'Save Stripe').click()
  await verified
  await saved(page, 'Stripe', false)

  const other = await device()
  const [catalog] = await Promise.all([
    other.waitForResponse(new URL('/api/v1/companies', base).href, { timeout: 20000 }),
    other.goto(base.href, { timeout: 20000 }),
  ])
  assert.equal(catalog.status(), 200)
  assert.ok((await catalog.json()).some(company => company.slug === 'openai'))
  await other.locator('.search input').fill('OpenAI')
  await button(other, 'Save OpenAI').click()
  await saved(other, 'OpenAI', true)
  await button(other, 'Clear search').click()
  await signIn(other, 'Google', await alice())
  await button(other, 'Saved (2)').waitFor()
  await saved(other, 'GitHub', true)
  await saved(other, 'OpenAI', true)
  await page.reload()
  await button(page, 'Saved (2)').waitFor()
  const tab = await page.context().newPage()
  tab.setDefaultTimeout(8000)
  await tab.goto(base.href)
  await saved(tab, 'GitHub', true)
  await signOut(page)
  await button(tab, 'Sign in').waitFor()
  await saved(tab, 'GitHub', false)
  await tab.close()
  await button(page, 'Save Netflix').click()
  await saved(page, 'Netflix', true)
  await page.route(`**${bookmarks}/merge`, route => route.fulfill({ json: { slugs: [] } }), { times: 1 })
  await signIn(page, 'GitHub', await alice())
  await page.getByText('Could not sync your bookmarks.').waitFor()
  await signOut(page)
  await saved(page, 'Netflix', false)
  await signIn(page, 'Google', await bob())
  await saved(page, 'Netflix', false)
  await saved(page, 'GitHub', false)
  await saved(page, 'OpenAI', false)
  await button(page, 'Save Stripe').click()
  await saved(page, 'Stripe', true)
  await page.route('**/api/v1/me', route => route.fulfill({ status: 503, json: {} }), { times: 1 })
  await page.reload()
  await button(page, 'Try again').click()
  await saved(page, 'Stripe', true)
  await signOut(page)
  await other.reload()
  await button(other, 'Saved (2)').waitFor()
  await saved(other, 'Stripe', false)
  await signOut(other)
  await signIn(page, 'GitHub', await alice())
  await saved(page, 'Netflix', true)
  await button(page, 'Saved (3)').waitFor()
  await saved(page, 'Stripe', false)
  await signOut(page)
  assert.deepEqual(errors, [])
  console.log(
    'PKCE handoff, verified profiles, refresh, logout, guest merge/retry, mutations and account isolation passed.',
  )
} finally {
  await browser.close()
}
