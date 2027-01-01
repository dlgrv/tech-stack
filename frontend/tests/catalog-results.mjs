import assert from 'node:assert/strict'
import test from 'node:test'

import { runnerImport } from 'vite'

const {
  module: { indexCatalog },
} = await runnerImport('./src/app/catalog.ts', { configFile: false })
const {
  module: { companyResults, technologyResults, toggleTechFilter },
} = await runnerImport('./src/app/catalog-results.ts', { configFile: false })

const companies = Object.freeze([
  {
    name: 'Delta',
    slug: 'delta',
    domain: 'd.test',
    industry: 'Travel',
    sourceCount: 1,
    tech: ['React'],
    groups: { Frontend: ['React'] },
  },
  {
    name: 'Beta',
    slug: 'beta',
    domain: 'b.test',
    industry: 'Design',
    sourceCount: 1,
    tech: ['React', 'Go', 'Rust'],
    groups: { Frontend: ['React'], Backend: ['Go', 'Rust'] },
  },
  {
    name: 'Google',
    slug: 'google',
    domain: 'g.test',
    industry: 'Software',
    sourceCount: 1,
    tech: ['Go', 'React'],
    groups: { Backend: ['Go', 'React'] },
  },
])
const index = indexCatalog(companies)
const names = entries => entries.map(entry => entry.name)
const findCompanies = options =>
  names(
    companyResults(companies, {
      query: '',
      filters: [],
      sort: 'featured',
      onlySaved: false,
      isSaved: company => company.slug === 'google',
      companyProducts: new Map([['google', ['Gmail']]]),
      ...options,
    }),
  )
const findTech = options => technologyResults(index, { category: null, query: '', sort: 'name', ...options })

test('A role restricts only its own filter and disappears when that filter is removed', () => {
  const scoped = [{ tech: 'React', category: 'Frontend' }]
  const both = toggleTechFilter(scoped, { tech: 'Go' })
  assert.deepEqual(findCompanies({ filters: scoped }), ['Delta', 'Beta'])
  assert.deepEqual(findCompanies({ filters: both }), ['Beta'])
  assert.deepEqual(toggleTechFilter(both, { tech: 'Go' }), scoped)
  const remaining = toggleTechFilter(both, scoped[0])
  assert.deepEqual(findCompanies({ filters: toggleTechFilter(remaining, scoped[0]) }), ['Beta'])
  assert.deepEqual(remaining, [{ tech: 'Go' }])
  assert.deepEqual(findCompanies({ filters: toggleTechFilter(remaining, { tech: 'React' }) }), ['Beta', 'Google'])
})

test('Company search combines bookmarks, aliases, products, domains and localized industries', () => {
  assert.deepEqual(findCompanies({ query: 'golang' }), ['Beta', 'Google'])
  assert.deepEqual(findCompanies({ query: 'golang', onlySaved: true }), ['Google'])
  assert.deepEqual(findCompanies({ query: 'Beta', onlySaved: true }), [])
  assert.deepEqual(findCompanies({ query: 'Gmail' }), ['Google'])
  assert.deepEqual(findCompanies({ query: 'b.test' }), ['Beta'])
  assert.deepEqual(findCompanies({ query: 'Путешествия' }), ['Delta'])
})

test('Company sorting preserves catalog order for ties and featured results', () => {
  assert.deepEqual(findCompanies({ sort: 'cap' }), ['Google', 'Delta', 'Beta'])
  assert.deepEqual(findCompanies({ sort: 'technologies' }), ['Beta', 'Google', 'Delta'])
  assert.deepEqual(findCompanies({ sort: 'name' }), ['Beta', 'Delta', 'Google'])
  assert.deepEqual(findCompanies({ sort: 'featured' }), ['Delta', 'Beta', 'Google'])
})

test('Technology search and popularity use only companies in the selected role', () => {
  assert.deepEqual(names(findTech({ sort: 'companies' })), ['React', 'Go', 'Rust'])
  assert.deepEqual(names(findTech({ sort: 'name' })), ['Go', 'React', 'Rust'])
  assert.deepEqual(names(findTech({ category: 'Backend', sort: 'companies' })), ['Go', 'React', 'Rust'])
  const results = findTech({ category: 'Backend', query: 'Beta' })
  assert.deepEqual(names(results), ['Go', 'Rust'])
  assert.deepEqual(names(results[0].users), ['Beta', 'Google'])
  assert.deepEqual(names(findTech({ category: 'Frontend' })), ['React'])
  assert.deepEqual(names(findTech({ query: 'golang' })), ['Go'])
})
