import assert from 'node:assert/strict'
import { after, test } from 'node:test'

import { chromium } from 'playwright-core'

const base = new URL(process.env.APP_URL || 'http://127.0.0.1:5178/')
assert.ok(['127.0.0.1', 'localhost', '[::1]'].includes(base.hostname), 'Bookmark fixtures require a loopback server')
const browser = await chromium.launch({ channel: 'chrome', args: ['--disable-webgl'] })
after(() => browser.close())
const endpoint = '/api/v1/me/bookmarks'
const session = (id, token = id) =>
  JSON.stringify({
    access_token: token,
    refresh_token: 'fixture',
    expires_at: Math.floor(Date.now() / 1000) + 3600,
    user: { id },
  })
const save = (page, name = 'Demo') => page.locator(`button[aria-label="Save ${name}"]:enabled`)
const notice = page => page.locator('[data-glass-toast]').first()

async function switchSession(page, token) {
  await page.evaluate(
    value => {
      localStorage.setItem('techstack.auth', value)
      window.dispatchEvent(new Event('pageshow'))
    },
    session(token === 'bob' ? 'bob' : 'alice', token),
  )
}

async function waitForLock(page, name) {
  const deadline = Date.now() + 5000
  do {
    const waiting = await page.evaluate(async name => {
      const { pending } = await navigator.locks.query()
      return pending.some(lock => lock.name === name)
    }, name)
    if (waiting) return
    await new Promise(resolve => setTimeout(resolve, 20))
  } while (Date.now() < deadline)
  assert.fail(`No waiter for ${name}`)
}

async function fixture(t, { guest = false, local = [], saved = [] } = {}) {
  const ctx = await browser.newContext({
    reducedMotion: 'reduce',
    storageState: {
      cookies: [],
      origins: [
        {
          origin: base.origin,
          localStorage: [
            { name: 'techstack.saved', value: JSON.stringify(local) },
            ...(guest ? [] : [{ name: 'techstack.auth', value: session('alice') }]),
          ],
        },
      ],
    },
  })
  ctx.setDefaultTimeout(5000)
  t.after(() => ctx.close())
  const alice = new Set(saved),
    bob = new Set(),
    writes = []
  const companies = ['Demo', 'Sample'].map(name => ({
    name,
    slug: name.toLowerCase(),
    domain: 'example.test',
    industry: 'Test',
    tech: ['Go'],
    groups: { Backend: ['Go'] },
    sourceCount: 1,
  }))
  const gates = new Map()
  function hold(suffix) {
    const path = suffix === '/me' ? '/api/v1/me' : endpoint + suffix
    const gate = Promise.withResolvers()
    const started = Promise.withResolvers()
    const timeout = setTimeout(() => started.reject(new Error(`No request for ${path}`)), 5000)
    gates.set(path, {
      start: req => {
        clearTimeout(timeout)
        started.resolve(req)
      },
      response: gate.promise,
    })
    return { started: started.promise, release: gate.resolve }
  }
  await ctx.route('**/*', async route => {
    const req = route.request(),
      { origin, pathname } = new URL(req.url())
    if (origin !== base.origin || pathname.startsWith('/auth/')) return route.abort()
    if (pathname === '/api/v1/companies') return route.fulfill({ json: companies })
    const token = req.headers().authorization?.slice('Bearer '.length)
    const gate = gates.get(pathname)
    if (gate) {
      gates.delete(pathname)
      gate.start(req)
      const response = await gate.response
      if (response) return route.fulfill(response)
    }
    if (pathname === '/api/v1/me')
      return route.fulfill({
        json: {
          id: token === 'bob' ? 'bob' : 'alice',
          name: 'Test',
          email: 'test@example.test',
          avatarUrl: '',
        },
      })
    if (!pathname.startsWith(endpoint)) return pathname.startsWith('/api/') ? route.abort() : route.continue()
    const slugs = token === 'bob' ? bob : alice
    if (req.method() !== 'GET') writes.push([req.method(), pathname.slice(endpoint.length + 1), token])
    if (pathname === `${endpoint}/merge`) {
      for (const slug of req.postDataJSON().slugs) slugs.add(slug)
    } else if (pathname !== endpoint) {
      const slug = pathname.slice(endpoint.length + 1)
      if (req.method() === 'PUT') slugs.add(slug)
      else if (req.method() === 'DELETE') slugs.delete(slug)
      else return route.abort()
      return route.fulfill({ status: 204 })
    }
    return route.fulfill({ json: { slugs: [...slugs] } })
  })
  return { page: await ctx.newPage(), slugs: alice, bob, writes, companies, hold }
}

for (const initiallySaved of [true, false]) {
  test(`A background refresh cannot reverse ${initiallySaved ? 'Remove' : 'Save'}`, async t => {
    const { page, slugs, writes, hold } = await fixture(t, { saved: initiallySaved ? ['demo'] : [] })
    await page.goto(base.href)
    assert.equal(await save(page).getAttribute('aria-pressed'), String(initiallySaved))
    const sync = hold('')
    await page.evaluate(() => window.dispatchEvent(new Event('focus')))
    await sync.started
    if (initiallySaved) slugs.delete('demo')
    else slugs.add('demo')
    await save(page).click()
    sync.release()
    await notice(page).waitFor()
    assert.deepEqual(writes, [[initiallySaved ? 'DELETE' : 'PUT', 'demo', 'alice']])
    assert.equal(slugs.has('demo'), !initiallySaved, JSON.stringify(writes))
    assert.equal(await save(page).getAttribute('aria-pressed'), String(!initiallySaved))
  })
}

test('Removing a bookmark keeps keyboard focus until the next card is ready', async t => {
  const { page, hold, writes } = await fixture(t, { saved: ['demo', 'sample'] })
  await page.goto(base.href)
  await page.getByRole('button', { name: 'Saved (2)' }).press('Enter')
  const pending = hold('/demo')
  await save(page).press('Enter')
  await pending.started
  await page.locator('.save[aria-disabled=true]:focus-visible').waitFor()
  await page.keyboard.press('Enter')
  pending.release()
  await save(page, 'Sample').and(page.locator(':focus-visible')).waitFor()
  assert.deepEqual(writes, [['DELETE', 'demo', 'alice']])
})

test('Two tabs migrate the same legacy guest entry only once', async t => {
  const { page, writes, slugs, hold } = await fixture(t, { local: ['Demo'] })
  const first = hold('/merge')
  await page.goto(base.href)
  await first.started
  const tab = await page.context().newPage()
  await tab.goto(base.href)
  await waitForLock(tab, 'techstack.saved:merge:alice')
  first.release()
  await save(page).waitFor()
  assert.equal(await save(tab).getAttribute('aria-pressed'), 'true')
  await save(tab).click()
  await notice(tab).waitFor()
  assert.deepEqual(
    writes.map(([method]) => method),
    ['POST', 'DELETE'],
  )
  assert.equal(slugs.size, 0)
})

test('Guest bookmarks survive company renames', async t => {
  const { page, companies } = await fixture(t, { guest: true })
  await page.goto(base.href)
  await save(page).click()
  await notice(page).waitFor()
  companies[0].name = 'Renamed'
  await page.reload()
  assert.equal(await save(page, 'Renamed').getAttribute('aria-pressed'), 'true')
})

test('Blocked guest storage does not report a durable save', async t => {
  const { page } = await fixture(t, { guest: true })
  await page.addInitScript(() => {
    const set = Storage.prototype.setItem
    Storage.prototype.setItem = function (key, value) {
      if (key === 'techstack.saved') throw new DOMException('Full', 'QuotaExceededError')
      set.call(this, key, value)
    }
  })
  await page.goto(base.href)
  await save(page).click()
  assert.match(await notice(page).innerText(), /until you reload/i)
  assert.equal(await save(page).getAttribute('aria-pressed'), 'true')
  await page.reload()
  assert.equal(await save(page).getAttribute('aria-pressed'), 'false')
})

test('Guest slugs do not match another company’s legacy name', async t => {
  const { page, companies, slugs } = await fixture(t, { guest: true })
  companies[0].name = 'Demo Holdings'
  companies[1].name = 'demo'
  await page.goto(base.href)
  await save(page, 'Demo Holdings').click()
  await notice(page).waitFor()
  await page.reload()
  assert.equal(await save(page, 'demo').getAttribute('aria-pressed'), 'false')
  const merged = page.waitForResponse(new URL(`${endpoint}/merge`, base).href)
  await switchSession(page, 'alice')
  await merged
  assert.deepEqual([...slugs], ['demo'])
})

test('Legacy names in pending do not match another company’s slug', async t => {
  const local = { guest: [], pending: { alice: ['demo'] } }
  const { page, companies, slugs } = await fixture(t, { local })
  companies[1].name = 'demo'
  const merged = page.waitForResponse(new URL(`${endpoint}/merge`, base).href)
  await page.goto(base.href)
  await merged
  await save(page, 'demo').waitFor()
  assert.deepEqual([...slugs], ['sample'])
})

test('Blocked storage and denied locks still allow temporary guest saves', async t => {
  const { page } = await fixture(t, { guest: true })
  await page.addInitScript(() => {
    const denied = () => {
      throw new DOMException('Blocked', 'SecurityError')
    }
    Object.defineProperty(window, 'localStorage', { get: denied })
    navigator.locks.request = async () => denied()
  })
  await page.goto(base.href)
  await save(page).click()
  assert.match(await notice(page).innerText(), /until you reload/i)
  assert.equal(await save(page).getAttribute('aria-pressed'), 'true')
})

test('Temporary guest edits survive tab updates but never block or enter account sync', async t => {
  const { page, writes } = await fixture(t, { guest: true, saved: ['sample'] })
  await page.addInitScript(() => {
    navigator.locks.request = async () => {
      throw new DOMException('Blocked', 'SecurityError')
    }
  })
  await page.goto(base.href)
  await save(page).click()
  assert.match(await notice(page).innerText(), /until you reload/i)
  const other = await page.context().newPage()
  await other.goto(base.href)
  await other.evaluate(() => localStorage.setItem('techstack.saved', '["Sample"]'))
  await page.locator('button[aria-label="Save Sample"]:enabled[aria-pressed=true]').waitFor()
  assert.equal(await save(page).getAttribute('aria-pressed'), 'true')
  await other.evaluate(() => localStorage.removeItem('techstack.saved'))
  await page.locator('button[aria-label="Save Sample"]:enabled[aria-pressed=false]').waitFor()
  await other.close()
  await page.bringToFront()
  await switchSession(page, 'alice')
  await page.locator('button[aria-label="Save Sample"]:enabled[aria-pressed=true]').waitFor()
  assert.equal(await save(page).getAttribute('aria-pressed'), 'false')
  assert.deepEqual(writes, [])
})

test('An outstanding storage lock cannot reserve guest entries for the previous account', async t => {
  const { page, writes, bob, slugs, hold } = await fixture(t, { local: ['Demo'] })
  await page.addInitScript(() => {
    const gate = Promise.withResolvers()
    window.releaseStorage = gate.resolve
    navigator.locks.request('techstack.saved', () => gate.promise)
  })
  await page.goto(base.href)
  await waitForLock(page, 'techstack.saved')
  const verification = hold('/me')
  await switchSession(page, 'bob')
  await verification.started
  const local = await page.evaluate(async () => {
    window.releaseStorage()
    return navigator.locks.request('techstack.saved', () => JSON.parse(localStorage.getItem('techstack.saved')))
  })
  verification.release()
  assert.deepEqual(local, ['Demo'])
  assert.equal(await save(page).getAttribute('aria-pressed'), 'true')
  assert.deepEqual(writes, [['POST', 'merge', 'bob']])
  assert.deepEqual([...bob], ['demo'])
  assert.equal(slugs.size, 0)
})

for (const status of [401, 200]) {
  test(`Token rotation re-reads bookmarks after the previous GET returns ${status}`, async t => {
    const { page, slugs, hold } = await fixture(t)
    const old = hold('')
    await page.goto(base.href)
    await old.started
    slugs.add('demo')
    const refreshed = hold('')
    const verified = page.waitForResponse(new URL('/api/v1/me', base).href)
    await switchSession(page, 'refreshed')
    await verified
    old.release({ status, json: { slugs: [] } })
    const request = await refreshed.started
    assert.equal(request.headers().authorization, 'Bearer refreshed')
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))))
    assert.equal(await save(page).count(), 0, 'A stale response must not enable bookmark actions')
    refreshed.release()
    await page.locator('button[aria-label="Save Demo"]:enabled[aria-pressed=true]').waitFor()
  })
}

test('An existing bookmark notice closes while the next account is being verified', async t => {
  const { page, hold } = await fixture(t)
  await page.goto(base.href)
  await save(page).click()
  await notice(page).waitFor()
  const verification = hold('/me')
  await switchSession(page, 'bob')
  await verification.started
  await notice(page).waitFor({ state: 'hidden', timeout: 1000 })
  verification.release()
  await save(page).waitFor()
})

test('Switching accounts preserves a link notice that replaced a bookmark notice', async t => {
  const { page, companies } = await fixture(t)
  const source = { url: 'https://example.test/go', title: 'Go', note: 'Demo', tech: ['Go'] }
  await page.route('**/api/v1/companies/demo', route => route.fulfill({ json: { ...companies[0], sources: [source] } }))
  await page.addInitScript(() => {
    navigator.clipboard.writeText = async () => {}
  })
  await page.goto(new URL('/company/demo/', base).href)
  const dialog = page.getByRole('dialog')
  const action = name => dialog.getByRole('button', { name, exact: true })
  await action('Save').click()
  await notice(page).getByText('Demo saved').waitFor()
  await action('Saved — Remove from bookmarks').waitFor()
  await action('Copy link').click()
  await notice(page).getByText('Link copied').waitFor()
  const bookmarks = page.waitForResponse(
    r => r.url() === base.origin + endpoint && r.request().headers().authorization === 'Bearer bob',
  )
  await switchSession(page, 'bob')
  assert.equal((await bookmarks).status(), 200)
  await action('Save').and(dialog.locator('button:enabled')).waitFor()
  assert.match(await page.locator('[data-glass-toast]:not([data-ending-style])').innerText(), /Link copied/)
})

for (const token of ['refreshed', 'bob']) {
  test(`A failed click is reported only to its owner after switching to ${token}`, async t => {
    const { page, hold } = await fixture(t)
    await page.goto(base.href)
    const put = hold('/demo')
    await save(page).click()
    await put.started
    const verification = hold('/me')
    await switchSession(page, token)
    await verification.started
    const failed = page.waitForResponse(r => r.url().endsWith(`${endpoint}/demo`) && r.status() === 401)
    put.release({ status: 401, json: {} })
    await failed
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))))
    assert.equal(await notice(page).count(), 0)
    verification.release()
    await save(page).waitFor()
    if (token === 'bob') assert.equal(await notice(page).count(), 0)
    else assert.match(await notice(page).innerText(), /Could not update bookmarks/)
  })

  test(`Queued clicks belong to the verified account after switching to ${token}`, async t => {
    const { page, writes, hold, bob } = await fixture(t)
    await page.goto(base.href)
    await save(page).waitFor()
    const put = hold('/demo')
    await save(page).click()
    await put.started
    await save(page, 'Sample').click()
    const verification = hold('/me')
    await switchSession(page, token)
    await verification.started
    const finished = page.waitForEvent('requestfinished', req => req.url().endsWith(`${endpoint}/demo`))
    put.release()
    await finished
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))))
    assert.deepEqual(writes, [['PUT', 'demo', 'alice']])
    assert.equal(await notice(page).count(), 0)
    verification.release()
    await save(page, 'Sample').waitFor()
    if (token === 'bob') {
      assert.equal(await notice(page).count(), 0)
      assert.equal(await save(page).getAttribute('aria-pressed'), 'false')
      assert.equal(bob.size, 0)
    } else {
      await page.locator('[data-glass-toast]').filter({ hasText: 'Sample' }).waitFor()
    }
    assert.deepEqual(
      writes.filter(([, slug]) => slug === 'sample'),
      token === 'bob' ? [] : [['PUT', 'sample', token]],
    )
  })
}
