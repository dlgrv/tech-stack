import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readdirSync, readFileSync } from 'node:fs'
import test from 'node:test'

import { ESLint } from 'eslint'
import { parse } from 'parse5'
import stylelint from 'stylelint'

const eslint = new ESLint()

test('Lint rejects comments even inside declarations and with inline suppression', async () => {
  const [js] = await eslint.lintText(
    '/* eslint-disable */ const url = "https://example.org"; // note\nexport { url }',
    { filePath: 'sample.mjs' },
  )
  assert.equal(js.messages.filter(message => message.ruleId === 'project/no-comments').length, 2)
  const css = await stylelint.lint({
    code: '/* stylelint-disable */ a { color: /* note */ red; content: "/*literal*/"; }',
    ignoreDisables: true,
  })
  assert.equal(css.results[0].warnings.filter(warning => warning.rule === 'project/no-comments').length, 2)
})

test('Every tracked frontend file has a source check or a known asset format', () => {
  assert.deepEqual(readdirSync('src/lib/api/generated'), ['catalog.ts'])
  const files = execFileSync('git', ['ls-files', '-z', '--', '.'], { encoding: 'utf8' }).split('\0').filter(Boolean)
  assert.ok(files.includes('index.html'))
  for (const path of files) {
    if (path.endsWith('.json')) {
      JSON.parse(readFileSync(path, 'utf8'))
      continue
    }
    if (/\.(?:png|svg|md)$/.test(path) || path === 'public/icons/NOTICES.txt') continue
    if (['src/vendor/liquid-glass/LICENSE', 'index.html', 'nginx-public.conf', 'tests/nginx.conf'].includes(path))
      continue
    if (/^patches\/liquid-glass\/[\w-]+\.tsx?\.patch$/.test(path)) continue
    if (/^src\/(?:app|ui)\/.+\.css$/.test(path)) continue
    assert.match(
      path,
      /^(?:(?:src|tests|audit|scripts\/seo)\/.+|scripts\/icons|[\w-]+\.config)\.(?:[mc]?[jt]s|[jt]sx)$/,
      `Missing frontend check: ${path}`,
    )
  }
})

test('HTML, inline scripts and styles, and nginx configuration contain no comments', async () => {
  const document = parse(readFileSync('index.html', 'utf8'), { onParseError: error => assert.fail(error.code) })
  const nodes = [document]
  for (const node of nodes) {
    assert.notEqual(node.nodeName, '#comment')
    nodes.push(...(node.childNodes ?? []))
    if (node.content) nodes.push(node.content)
    const text = node.childNodes?.map(child => child.value).join('')
    if (node.tagName === 'script' && text) {
      const [script] = await eslint.lintText(text, { filePath: 'inline.js' })
      assert.deepEqual(script.messages, [])
    }
    const styles = node.tagName === 'style' ? [text] : []
    const css = node.attrs?.find(attr => attr.name === 'style')
    if (css) styles.push(`a { ${css.value} }`)
    for (const code of styles) {
      const result = await stylelint.lint({ code, ignoreDisables: true })
      assert.deepEqual(result.results[0].warnings, [])
    }
    for (const attr of node.attrs ?? []) assert.doesNotMatch(attr.name, /^on/i)
  }
  for (const path of ['nginx-public.conf', 'tests/nginx.conf']) {
    assert.doesNotMatch(readFileSync(path, 'utf8'), /(?:^|\s)#/m, path)
  }
})
