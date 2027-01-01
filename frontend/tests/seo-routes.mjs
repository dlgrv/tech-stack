import assert from 'node:assert/strict'
import { siteOrigin } from '../src/app/metadata.ts'

// Run against nginx or a deployed release, not the Vite SPA preview.
const base = new URL(process.env.APP_URL || 'http://127.0.0.1:5179/')
async function get(path, status) {
  const response = await fetch(new URL(path, base), { redirect: 'manual' })
  assert.equal(response.status, status, path)
  return response
}
const profile = '/company/openai/'
for (const [from, to] of [['/index.html', '/'], [profile.slice(0, -1), profile], [profile + 'index.html', profile]]) {
  const query = '?ref=directory&lang=en'
  const res = await get(from + query, 301)
  assert.equal(new URL(res.headers.get('location'), base).href, new URL(to + query, base).href)
}
for (const path of ['/', profile]) {
  const res = await get(path, 200)
  assert.match(res.headers.get('content-type'), /^text\/html/)
  assert.ok((await res.text()).includes(`rel="canonical" href="${siteOrigin}${path}"`), path)
}
for (const [path, mime, content] of [
  ['/robots.txt', /^text\/plain/, `Sitemap: ${siteOrigin}/sitemap.xml`],
  ['/sitemap.xml', /^(text|application)\/xml/, `<loc>${siteOrigin}${profile}</loc>`],
  ['/llms.txt', /^text\/plain/, `](${siteOrigin}${profile})`],
]) {
  const res = await get(path, 200)
  assert.match(res.headers.get('content-type'), mime, path)
  assert.ok((await res.text()).includes(content), path)
}
for (const path of ['/login', '/login/']) {
  assert.match(await (await get(path, 200)).text(), /name="robots" content="noindex"/)
}
for (const path of ['/company/does-not-exist-678941/', profile + 'invalid/', '/does-not-exist-678941']) await get(path, 404)
console.log('HTTP routing passed: canonical pages, permanent redirects, login exclusion and real 404s.')
