import assert from 'node:assert/strict'

import { chromium } from 'playwright-core'

import { byMarketCap } from '../src/app/market-cap.ts'
import { companyPath, siteOrigin } from '../src/app/metadata.ts'
const base = new URL(process.env.APP_URL || 'http://127.0.0.1:5178/')
async function read(path, type) {
  const response = await fetch(new URL(path, base), { redirect: 'error' })
  assert.equal(response.status, 200, path)
  assert.match(response.headers.get('content-type') ?? '', type, path)
  return response.text()
}
const robots = await read('/robots.txt', /^text\/plain/)
assert.deepEqual(
  robots
    .split(/\r?\n/)
    .map(line => line.trim())
    .filter(Boolean),
  ['User-agent: *', 'Allow: /', 'Disallow: /auth/', 'Disallow: /api/v1/me', `Sitemap: ${siteOrigin}/sitemap.xml`],
)
const image = await fetch(new URL('/techstack.png', base), { redirect: 'error' })
assert.equal(image.status, 200)
assert.match(image.headers.get('content-type') ?? '', /^image\/png/)
assert.equal(
  Buffer.from(await image.arrayBuffer())
    .subarray(0, 8)
    .toString('hex'),
  '89504e470d0a1a0a',
)
const guide = await read('/llms.txt', /^text\/plain/)
const sitemap = await read('/sitemap.xml', /^(text|application)\/xml/)
const companies = JSON.parse(await read('/api/v1/companies', /application\/json/))
assert.ok(companies.length)
const paths = companies.map(c => companyPath(c.slug))
const order = companies.toSorted(byMarketCap)
const directoryPaths = order.map(c => companyPath(c.slug))
const browser = await chromium.launch({ channel: 'chrome', args: ['--disable-webgl'] })
try {
  const app = await browser.newPage({ locale: 'en-US', reducedMotion: 'reduce' })
  app.setDefaultTimeout(6000)
  const page = await browser.newPage({ javaScriptEnabled: false })
  page.setDefaultTimeout(5000)
  const urls = await page.evaluate(xml => {
    const doc = new DOMParser().parseFromString(xml, 'application/xml')
    return [...doc.querySelectorAll('urlset > url > loc')].map(node => node.textContent)
  }, sitemap)
  assert.deepEqual(urls.sort(), ['/', ...paths].map(path => siteOrigin + path).sort())
  const titles = new Set(),
    descriptions = new Set()
  let sources = 0,
    applications = 0
  for (const path of ['/', ...paths]) {
    const url = siteOrigin + path
    assert.ok(guide.includes(`](${url})`), path)
    const response = await page.goto(new URL(path, base).href)
    assert.equal(response.status(), 200, path)
    assert.equal(response.request().redirectedFrom(), null, path)
    assert.match(response.headers()['content-type'], /^text\/html/)
    assert.doesNotMatch(response.headers()['x-robots-tag'] ?? '', /\b(noindex|none)\b/i)
    const directives = await page
      .locator('meta[name=robots i], meta[name$=bot i]')
      .evaluateAll(tags => tags.map(t => t.content))
    for (const value of directives) assert.doesNotMatch(value, /\b(noindex|none)\b/i)
    assert.equal(await page.locator('meta[property="og:image"]').getAttribute('content'), siteOrigin + '/techstack.png')
    assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'), url)
    assert.equal(await page.locator('meta[property="og:url"]').getAttribute('content'), url)
    const schema = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent())
    assert.equal(schema.url, url)
    assert.equal(schema.name, await page.title())
    assert.equal(schema.description, await page.locator('meta[name=description]').getAttribute('content'))
    titles.add(schema.name)
    descriptions.add(schema.description)
    assert.equal(await page.locator('h1').count(), 1)
    await app.goto(new URL(path, base).href)
    await app
      .locator(path === '/' ? '.cards[aria-busy=false] > article.card > a.stretched' : '.profile-heading h1')
      .first()
      .waitFor()
    assert.equal(await app.locator('h1').count(), 1, path)
    assert.equal(await app.locator('link[rel=canonical]').getAttribute('href'), url)
    assert.equal(await app.title(), schema.name)
    assert.deepEqual(JSON.parse(await app.locator('script[type="application/ld+json"]').textContent()), schema)
    if (path === '/') {
      for (const view of [page, app]) {
        const cards = view.locator('.cards .card:not(.skeleton)')
        const loading = await cards.evaluateAll(nodes =>
          nodes.map(card => [...card.querySelectorAll('img')].map(img => img.loading)),
        )
        assert.equal(loading.length, order.length)
        loading.forEach((images, i) => {
          const lazy = i >= 3
          assert.ok(images.length && images.every(mode => (mode === 'lazy') === lazy), order[i].slug)
        })
        await cards.last().scrollIntoViewIfNeeded()
        await cards.last().evaluate(card => Promise.all([...card.querySelectorAll('img')].map(img => img.decode())))
        await view.evaluate(() => window.scrollTo(0, 0))
      }
      const technologies = await page
        .locator('.cards .icons')
        .evaluateAll(rows => rows.map(row => [...row.querySelectorAll('.tile[title]')].map(tile => tile.title)))
      assert.equal(technologies.length, order.length)
      technologies.forEach((items, i) => {
        assert.deepEqual(items, order[i].tech.slice(0, items.length))
        assert.ok(guide.includes(`](${siteOrigin}${directoryPaths[i]}): ${items.join(', ')}.\n`), directoryPaths[i])
      })
      const palette = node => {
        const style = getComputedStyle(node)
        return [
          style.colorScheme,
          style.backgroundColor,
          style.color,
          ...['--panel', '--line', '--muted', '--secondary', '--accent'].map(name => style.getPropertyValue(name)),
        ]
      }
      const cardColors = node => {
        const style = getComputedStyle(node)
        return [style.backgroundColor, style.borderColor, style.color]
      }
      const backgrounds = new Map()
      for (const colorScheme of ['light', 'dark']) {
        await page.emulateMedia({ colorScheme })
        await app.emulateMedia({ colorScheme })
        const fallback = await page.locator('html').evaluate(palette)
        assert.equal(fallback[0], colorScheme)
        const root = app.locator(colorScheme === 'dark' ? 'html.dark' : 'html:not(.dark)')
        assert.deepEqual(fallback, await root.evaluate(palette))
        for (const selector of ['.tile:not(.more)', '.tile.more', '.toolbar small']) {
          const colors = await page.locator(selector).first().evaluate(cardColors)
          assert.deepEqual(colors, await app.locator(selector).first().evaluate(cardColors), selector)
          assert.notEqual(colors[0], backgrounds.get(selector), selector)
          backgrounds.set(selector, colors[0])
        }
      }
      const controls = page.locator('button, input, select, textarea, [role=button], [role=radio], [role=searchbox]')
      assert.ok(await controls.evaluateAll(nodes => nodes.length > 0 && nodes.every(node => node.closest('[inert]'))))
      const home = page.locator('header a[href="/"]')
      assert.equal(await home.count(), 1)
      assert.ok(
        await home
          .or(page.locator('main a'))
          .evaluateAll(links =>
            links.every(link => !link.closest('[inert]') && link.checkVisibility({ visibilityProperty: true })),
          ),
      )
      assert.deepEqual(
        schema.mainEntity.itemListElement,
        order.map(({ name, slug }, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          name,
          url: siteOrigin + companyPath(slug),
        })),
      )
      for (const links of [page.locator('main a'), app.locator('.card a.stretched')]) {
        const cards = await links.evaluateAll(nodes => nodes.map(a => [a.getAttribute('href'), a.innerText]))
        assert.deepEqual(
          cards.map(([href]) => href),
          directoryPaths,
        )
        cards.forEach(([, text], i) => assert.ok(text.includes(order[i].name)))
      }
      continue
    }
    const profile = JSON.parse(await read('/api/v1/companies/' + path.split('/')[2], /application\/json/))
    assert.equal(await page.locator('h1').innerText(), `${profile.name} tech stack`)
    assert.equal(await app.locator('h1').innerText(), `${profile.name} tech stack`)
    assert.deepEqual(
      schema.mentions.map(item => item.name),
      profile.tech,
    )
    assert.deepEqual(
      schema.citation.map(item => item.url),
      profile.sources.map(s => s.url),
    )
    const rendered = await app
      .locator('.company-profile a:visible')
      .evaluateAll(nodes => nodes.map(a => a.getAttribute('href')))
    const records = await page.locator('main li').evaluateAll(nodes =>
      nodes.map(li => ({
        url: li.querySelector('a').getAttribute('href'),
        text: li.querySelector('.evidence').innerText,
        uses: [...li.querySelectorAll('.usage')].map(p => p.innerText),
      })),
    )
    assert.equal(records.length, profile.sources.length)
    sources += records.length
    for (const [i, source] of profile.sources.entries()) {
      assert.ok(rendered.includes(source.url), `${path}: missing link after JS: ${source.url}`)
      assert.equal(records[i].url, source.url)
      assert.equal(records[i].text, `Technologies: ${source.tech.join(', ')}`)
      const uses = (profile.applications ?? []).filter(a => !a.historical && a.url === source.url)
      applications += uses.length
      assert.deepEqual(
        records[i].uses,
        uses.map(a => {
          const scope = [a.product, a.component, a.platform].filter(Boolean).join(' / ')
          return `${scope} · ${a.tech.join(', ')}\n${a.purpose}`
        }),
        source.url,
      )
    }
  }
  assert.equal(titles.size, urls.length)
  assert.equal(descriptions.size, urls.length)
  for (const path of ['/login', '/login/']) {
    const response = await page.goto(new URL(path, base).href)
    assert.equal(response.status(), 200)
    assert.equal(await page.locator('meta[name=robots]').getAttribute('content'), 'noindex')
    assert.equal(await page.locator('link[rel=canonical]').count(), 0)
  }
  console.log(
    `${urls.length} canonical pages with and without JS, ${sources} source links and ${applications} documented uses match the API.`,
  )
  await app.route('**/api/v1/companies**', route => route.fulfill({ status: 503 }))
  for (const path of ['/', paths[0]]) {
    await app.goto(new URL(path, base).href)
    await app.locator(path === '/' ? 'main [role=alert]' : '.company-profile [role=alert]').waitFor()
    assert.equal(await app.locator('h1').count(), 1)
    assert.equal(await app.locator('meta[name=robots]').count(), 0)
    assert.equal(await app.locator('link[rel=canonical]').getAttribute('href'), siteOrigin + path)
    const schema = JSON.parse(await app.locator('script[type="application/ld+json"]').textContent())
    const links = await app
      .locator('.snapshot li a:visible')
      .evaluateAll(nodes => nodes.map(a => a.getAttribute('href')))
    if (path === '/') {
      assert.deepEqual(links, directoryPaths)
      assert.equal(schema.mainEntity.itemListElement.length, companies.length)
    } else {
      assert.equal(links.length, companies[0].sourceCount)
      assert.deepEqual(
        links,
        schema.citation.map(s => s.url),
      )
    }
  }
  const other = paths[1]
  const gate = Promise.withResolvers()
  await app.route('**/api/v1/companies/*', async route => {
    await gate.promise
    await route.fulfill({ status: 404 })
  })
  await app.evaluate(path => history.pushState(null, '', path), other)
  await app.locator(`link[rel=canonical][href="${siteOrigin}${other}"]`).waitFor({ state: 'attached' })
  assert.equal(await app.locator('.snapshot, script[type="application/ld+json"], meta[name=robots]').count(), 0)
  await app.goBack()
  await app.locator('.snapshot h1').waitFor()
  await app.getByRole('dialog').getByRole('button', { name: 'Language' }).click()
  await app.getByRole('menuitem', { name: 'Русский' }).click()
  await app.locator('html[lang=ru]').waitFor()
  assert.equal(await app.locator('.snapshot[lang=en] h1').innerText(), `${companies[0].name} tech stack`)
  assert.equal(await app.locator('link[rel=canonical]').getAttribute('href'), siteOrigin + paths[0])
  const restored = JSON.parse(await app.locator('script[type="application/ld+json"]').textContent())
  assert.equal(restored.url, siteOrigin + paths[0])
  assert.equal(restored.name, await app.title())
  gate.resolve()
  await app.reload()
  await app.locator('meta[name=robots][content=noindex]').waitFor({ state: 'attached' })
  assert.equal(await app.locator('.snapshot, link[rel=canonical], script[type="application/ld+json"]').count(), 0)
  console.log('Direct pages survive API 503; a removed profile drops the snapshot and gets noindex.')
} finally {
  await browser.close()
}
