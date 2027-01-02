import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import test from 'node:test'

import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { runnerImport } from 'vite'

test('Technology rows reserve one counter slot in cards and skeletons', async () => {
  const {
    module: { TileRow, visibleTech },
  } = await runnerImport('./src/app/catalog-tiles.tsx', { configFile: false, esbuild: { jsx: 'automatic' } })
  const slots = visibleTech + 1
  const skeleton = renderToStaticMarkup(createElement(TileRow))
  assert.ok(skeleton.includes(`--tile-slots:${slots}`))
  assert.equal(skeleton.match(/class="tile"/g)?.length, slots)
  for (const length of [0, visibleTech - 1, visibleTech, visibleTech + 1, visibleTech + 2]) {
    const extra = Math.max(0, length - visibleTech)
    const tech = Array.from({ length }, (_, i) => `Tech ${i}`)
    const tile = name => createElement('span', { key: name, className: 'tile' }, name)
    const row = renderToStaticMarkup(createElement(TileRow, { tech }, tile))
    assert.ok(row.includes(`--tile-slots:${slots}`))
    assert.deepEqual(
      Array.from(row.matchAll(/class="tile">([^<]+)/g), match => match[1]),
      tech.slice(0, visibleTech),
    )
    assert.equal(row.match(/class="tile more">([^<]+)/)?.[1], extra ? `+${extra}` : undefined)
  }
})

test('Market cap ranks listed companies first and keeps the remaining order', async () => {
  const {
    module: { byMarketCap },
  } = await runnerImport('./src/app/market-cap.ts', { configFile: false })
  const entries = ['unlisted', 'figma', 'anthropic', 'github', 'spacex', 'microsoft', 'stripe', 'google'].map(slug => ({
    slug,
  }))
  assert.deepEqual(
    entries.sort(byMarketCap).map(c => c.slug),
    ['google', 'microsoft', 'spacex', 'anthropic', 'figma', 'unlisted', 'github', 'stripe'],
  )
})

const read = file => JSON.parse(readFileSync(file, 'utf8'))
const records = readdirSync('src/app/data').flatMap(file => read(`src/app/data/${file}`))
const icons = read('src/app/icons.json')

test('Approved stacks exclude implementation dependencies', () => {
  const { categories, featured } = read('../research/catalog.json')
  const approved = read('../research/current.json')
  const dependencies = new Set([
    'asyncio',
    'aiosqlite',
    'GORM',
    'Zustand',
    'Pinia',
    'node-pty',
    'libimobiledevice',
    'DeepEP',
    'CUTLASS',
    'cuBLAS',
    'NCCL',
    'Hugging Face Transformers',
    'Tokio',
    'Ratatui',
    'pandas',
    'Scio',
    'Kotlin Coroutines',
    'PINRemoteImage',
    'DashMap',
    'OpenTelemetry Rust SDK',
    'AWS SDK for Go',
  ])
  const check = names => {
    assert.ok(names.length)
    for (const name of names) assert.ok(!dependencies.has(name), name)
  }
  for (const names of [...Object.values(categories), ...Object.values(featured)]) check(names)
  for (const docs of Object.values(approved)) {
    for (const scopes of Object.values(docs)) for (const names of Object.values(scopes)) check(names)
  }
})

test('Reviewed applications preserve team scope and distinguish citations from the stack', () => {
  const { spacex, zai } = read('../research/current.json')
  const has = (scope, tech) =>
    Object.values(spacex).some(doc =>
      Object.entries(doc).some(([key, names]) => key.startsWith(scope) && names.includes(tech)),
    )
  assert.ok(has('Grok / Grok Voice — ', 'JAX'))
  assert.ok(has('Grok Build (Cursor) / Cursor — ', 'Electron'))
  assert.ok(has('Grok Build (Cursor) / Grok Build — ', 'Xcode'))
  assert.ok(has('Colossus / Colossus II — ', 'NVIDIA GB300'))
  assert.ok(has('xAI — ', 'Apache Kafka'))
  for (const [team, docs, product, expected] of [
    ['zai', zai, 'GLM-OCR', 'FastAPI'],
    ['xai', spacex, 'Grok API', 'Python'],
  ]) {
    const sources = ['ai', 'ai/round-2'].flatMap(dir => read(`../research/${dir}/${team}.json`).sources)
    const quotes = sources.flatMap(({ url, uses }) =>
      uses
        .filter(u => u.product === product && u.evidence.includes('asyncio'))
        .map(u => docs[url][[u.product, u.component, u.platform].filter(Boolean).join(' / ')]),
    )
    assert.deepEqual(quotes, [[expected]], product)
  }
})

test('Company records are distinct and backed by sources', () => {
  assert.equal(new Set(records.map(c => c.name.toLowerCase())).size, records.length)
  for (const c of records) {
    assert.ok(c.name && c.domain && c.industry && c.sources.length)
    assert.ok(icons[c.name])
    assert.equal(new Set(c.sources.map(s => s.url)).size, c.sources.length)
    for (const s of c.sources) {
      assert.equal(new URL(s.url).protocol, 'https:')
      assert.ok(s.title && s.note && s.tech.length)
      assert.ok(s.tech.every(t => t && t === t.trim()))
    }
  }
})

test('Roles cover exactly the documented technologies for every company', () => {
  const roles = read('src/app/roles.json')
  assert.deepEqual(Object.keys(roles).sort(), records.map(c => c.name).sort())
  for (const company of records) {
    const groups = Object.values(roles[company.name])
    assert.ok(groups.every(group => group.length && group.length === new Set(group).size))
    assert.deepEqual(new Set(groups.flat()), new Set(company.sources.flatMap(s => s.tech)), company.name)
  }
})

test('Common and featured technologies use local marks, not initials', () => {
  const { companies, featured } = read('../research/catalog.json')
  for (const name of [...Object.keys(companies), ...Object.values(featured).flat()]) assert.ok(icons[name], name)
  assert.equal(icons.ClickHouse, '/icons/devicon-clickhouse.svg')
  assert.equal(icons.SpaceX, '/icons/simple-icons-spacex.svg')
  assert.equal(icons.UIKit, '/icons/logos-apple.svg')
  for (const name of [
    'Vue.js',
    'FastAPI',
    'Terraform',
    'OpenTelemetry',
    'Apache Beam',
    'Debian',
    'DSPy',
    'vLLM',
    'JAX',
    'KVM',
    'Visual Studio Code',
    'OpenCV',
    'PINRemoteImage',
  ]) {
    assert.ok(Object.hasOwn(icons, name), name)
  }
})

test('External artwork has a source and exactly one checked-in local file per entry', () => {
  const projects = read('scripts/project-icons.json')
  const files = []
  for (const [name, [file, source]] of Object.entries(projects)) {
    assert.match(file, /^[a-z0-9-]+\.(svg|png)$/)
    assert.equal(new URL(source).protocol, 'https:', name)
    assert.equal(icons[name], `/icons/projects/${file}`, name)
    files.push(file)
  }
  assert.deepEqual(files.sort(), readdirSync('public/icons/projects').sort())
})

test('Mapped logos are local, self-contained SVGs or PNGs', () => {
  for (const file of new Set(Object.values(icons))) {
    assert.match(file, /^\/icons\/(projects\/)?[a-z0-9-]+\.(svg|png)$/)
    assert.ok(existsSync(`public${file}`), file)
    const data = readFileSync(`public${file}`)
    if (file.endsWith('.png')) {
      assert.equal(data.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', file)
    } else {
      const svg = data.toString('utf8')
      assert.match(svg, /^<svg\b[^>]*\bviewBox=/, file)
      assert.doesNotMatch(
        svg,
        /<(?:script|foreignObject|image|iframe|animate|set)\b|@import|\son\w+\s*=|href\s*=\s*["'](?!#)|url\((?!#)/i,
        file,
      )
    }
  }
})
