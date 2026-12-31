import test from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync, existsSync } from 'node:fs'

const read = file => JSON.parse(readFileSync(file, 'utf8'))
const records = readdirSync('src/app/data').flatMap(file => read(`src/app/data/${file}`))
const icons = read('src/app/icons.json')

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

test('All mapped logos are bundled locally', () => {
  for (const file of Object.values(icons)) assert.ok(existsSync(`public${file}`), file)
})
