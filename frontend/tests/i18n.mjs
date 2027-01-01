import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

import { runnerImport } from 'vite'

const {
  module: { resources, languages, defaultLanguage },
} = await runnerImport('./src/i18n/resources.ts', { configFile: false })

test('The UI and the catalog importer support the same locales', () => {
  const locales = JSON.parse(readFileSync('../research/translations/locales.json', 'utf8'))
  assert.deepEqual([...languages].sort(), locales.sort())
})

function messages(bundle, prefix = '') {
  return Object.entries(bundle).flatMap(([key, value]) => {
    const path = prefix + key
    if (typeof value !== 'string') return messages(value, `${path}.`)
    assert.ok(value.trim(), `Empty message: ${path}`)
    const variables = [...value.matchAll(/{{\s*(\w+)\s*}}/g)].map(match => match[1]).sort()
    return [[path, variables]]
  })
}

const base = messages(resources[defaultLanguage])
for (const language of languages) {
  test(`${language}: namespaces, plural forms and interpolation variables match the base messages`, () => {
    const forms = new Intl.PluralRules(language).resolvedOptions().pluralCategories
    const expected = {}
    for (const [path, variables] of base) {
      if (path.endsWith('_one')) continue
      if (path.endsWith('_other')) {
        for (const form of forms) expected[path.replace(/other$/, form)] = variables
      } else expected[path] = variables
    }
    assert.deepEqual(Object.fromEntries(messages(resources[language])), expected)
  })
}
