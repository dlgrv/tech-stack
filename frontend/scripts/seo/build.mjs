import { execFileSync } from 'node:child_process'
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createInstance } from 'i18next'
import catalog from '../../src/i18n/locales/en/catalog.json' with { type: 'json' }
import { companyPath, pageMetadata, siteOrigin } from '../../src/app/metadata.ts'
import { byMarketCap } from '../../src/app/market-cap.ts'
import { runnerImport } from 'vite'
import { companyContent } from './content.mjs'
import { escapeHTML } from './html.mjs'

// Build from the same review rules as the database import, not from an API or a running server.
const companies = JSON.parse(execFileSync('go', ['run', './cmd/export-catalog'], {
  cwd: '../backend', encoding: 'utf8', maxBuffer: 16 * 1024 * 1024,
}))
if (!companies.length) throw new Error('Refusing to publish an empty catalog')
const t = await createInstance().init({
  lng: 'en', resources: { en: { catalog } }, defaultNS: 'catalog', interpolation: { escapeValue: false },
})
const template = readFileSync('dist/index.html', 'utf8')
const title = /<title>[^<]*<\/title>/
const root = '<div id="root"></div>'
if (!title.test(template) || !template.includes(root)) throw new Error('Unexpected Vite HTML template')

function render(head, content) {
  return template.replace(root, () => `<div id="root">${content}</div>`).replace(title, () => head)
}

function tags(attribute, values) {
  return Object.entries(values).map(([key, value]) =>
    `<meta data-seo ${attribute}="${key}" content="${escapeHTML(value)}">`).join('\n    ')
}

function publish(data, content) {
  const page = pageMetadata(t, 'en', data)
  const head = `<title>${escapeHTML(page.title)}</title>
    <link data-seo rel="canonical" href="${escapeHTML(page.url)}">
    ${tags('name', page.names)}
    ${tags('property', page.properties)}
    <script data-seo type="application/ld+json">${JSON.stringify(page.schema).replaceAll('<', '\\u003c')}</script>`
  const directory = 'dist' + new URL(page.url).pathname
  mkdirSync(directory, { recursive: true })
  writeFileSync(directory + 'index.html', render(head, content))
  return page.url
}

copyFileSync('../docs/images/techstack-light.png', 'dist/techstack.png')
const { module: { homeContent } } = await runnerImport('./scripts/seo/home.tsx', { configFile: false, esbuild: { jsx: 'automatic' } })
const directory = companies.toSorted(byMarketCap)
const home = publish(directory, homeContent(directory))
const profiles = companies.map(company => publish(company, companyContent(company)))
const login = render('<title>Sign in · TechStack</title>\n    <meta data-seo name="robots" content="noindex">', '')
mkdirSync('dist/login', { recursive: true })
writeFileSync('dist/login/index.html', login)
writeFileSync('dist/login.html', login)

writeFileSync('dist/robots.txt', `User-agent: *
Allow: /
Disallow: /auth/
Disallow: /api/v1/me

Sitemap: ${siteOrigin}/sitemap.xml
`)
writeFileSync('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[home, ...profiles].map(url => `  <url><loc>${escapeHTML(url)}</loc></url>`).join('\n')}
</urlset>
`)
writeFileSync('dist/llms.txt', `# TechStack

> A directory of company tech stacks based on public sources, including engineering posts, documentation, code and vendor reports.

Profiles pair technologies with sources. A use may apply to one product or component, not the entire company. Dates refer to source publication or update. The directory is not a live inventory.

## Directory

- [Company tech stacks](${home}): Browse companies and compare technologies.

## Company profiles

${companies.map(c => `- [${c.name} tech stack](${siteOrigin}${companyPath(c.slug)}): ${c.tech.slice(0, 5).join(', ')}.`).join('\n')}
`)
console.log(`Published the catalog and ${profiles.length} profiles with sources, sitemap and crawler files.`)
