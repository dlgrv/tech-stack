import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'

const base = new URL(process.env.APP_URL || 'http://127.0.0.1:5178/')
const api = '/api/v1/companies'
const summary = {
  name: 'Example', slug: 'stable-id', industry: 'Testing', domain: 'example.org',
  tech: ['Kubernetes'], groups: { Infrastructure: ['Kubernetes'] }, sourceCount: 1,
}
const profile = { ...summary, sources: [{ title: 'First source', url: 'https://example.org/doc', note: 'Example note', tech: summary.tech }] }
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
  let listRequests = 0, profileRequests = 0, missingRequests = 0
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
  await page.goto(`${base.href}#company/stable-id`)
  await page.getByText('Loading catalog…').waitFor()
  await dialog.getByText('Loading profile…').waitFor()
  assert.equal(await page.getByText('No matches found').count(), 0)
  profileGate.resolve()
  await dialog.getByText('Could not load this profile.').waitFor()
  await dialog.getByRole('button', { name: 'Language' }).click()
  await page.getByRole('menuitem', { name: 'Русский' }).click()
  await dialog.getByRole('alert').filter({ hasText: 'Не удалось загрузить профиль.' }).waitFor()
  await dialog.getByRole('button', { name: 'Повторить' }).waitFor()
  await dialog.getByRole('button', { name: 'Язык' }).click()
  await page.getByRole('menuitem', { name: 'English' }).click()
  assert.equal(profileRequests, 2, 'Switching languages must not retry a failed request')
  await button('Try again').click()
  await dialog.getByText('First source').waitFor()
  await dialog.getByRole('button', { name: 'Saved', exact: true }).waitFor()
  await button('Close').click()
  await page.waitForURL(base.href)
  listGate.resolve()
  await page.getByText('Could not load the catalog.').waitFor()
  assert.equal(listRequests, 2)
  assert.doesNotMatch(await page.locator('body').innerText(), /private server details/)
  await button('Try again').click()
  await button('Saved (1)').waitFor()
  await page.locator('.search input').fill('k8s')
  await button('View Example stack').click()
  await page.waitForURL(`${base.href}#company/stable-id`)
  await dialog.getByText('First source').waitFor()
  assert.equal(profileRequests, 3, 'Reopening a cached profile must not refetch')
  await page.goBack()
  await dialog.waitFor({ state: 'hidden' })
  await page.goto(`${base.href}#company/missing`)
  await dialog.getByText('Company not found').waitFor()
  assert.equal(missingRequests, 1)
  await page.goto(`${base.href}#company/../invalid`)
  await dialog.getByText('Company not found').waitFor()
  assert.equal(missingRequests, 1, 'Invalid slugs must not generate requests')
  await page.route(`**${api}`, route => route.fulfill({ json: [{ ...summary, slug: 'removed' }] }))
  // Change the document URL, not just the hash. Start with a fresh query cache
  // and wait for the replacement fixture before testing keyboard prefetch.
  base.searchParams.set('source', 'removed')
  const replaced = page.waitForResponse(r => new URL(r.url()).pathname === api)
  await page.goto(base.href)
  assert.deepEqual(await (await replaced).json(), [{ ...summary, slug: 'removed' }])
  await button('View Example stack').focus()
  const removed = page.waitForResponse(r => new URL(r.url()).pathname === `${api}/removed`)
  await page.keyboard.down('Space')
  await (await removed).finished()
  await page.keyboard.up('Space')
  await dialog.getByText('Company not found').waitFor()
  await button('Close').click()
  await page.waitForURL(base.href)
  assert.equal(missingRequests, 2, 'Opening must not repeat a just-failed prefetch')
  await page.route(`**${api}`, route => route.fulfill({ status: 204 }))
  await page.route(`**${api}/stable-id`, route => route.fulfill({
    json: { ...profile, sources: [{ ...profile.sources[0], url: 'not a URL' }] },
  }))
  await page.goto(`${base.href}#company/stable-id`)
  await page.reload()
  await page.getByText('Could not load the catalog.').waitFor()
  await dialog.getByText('Could not load this profile.').waitFor()
  await button('Close').click()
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
