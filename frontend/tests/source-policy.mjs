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

test('Stylelint keeps palette, motion, sizes and typography in the token file', async () => {
  const lint = async (code, codeFilename = 'src/app/sample.css') => {
    const { results } = await stylelint.lint({ code, codeFilename, ignoreDisables: true })
    return results[0].warnings.map(warning => warning.rule)
  }
  const literals =
    'a { --local: #abcdef; color: rgb(1 2 3); transition: scale .15s; padding: calc(1rem + 4px); font-weight: 550 }'
  assert.deepEqual(await lint(literals), Array(6).fill('project/design-tokens'))
  assert.deepEqual(await lint(literals, 'src/ui/tokens.css'), [])
  assert.deepEqual(
    await lint('a { width: 5em; opacity: .7; letter-spacing: -.02em }'),
    Array(3).fill('project/design-tokens'),
  )
  assert.deepEqual(await lint('@media (width < 640px) { a { color: red } }', 'src/ui/example.css'), [
    'project/design-tokens',
    'color-named',
  ])
  assert.deepEqual(
    await lint(
      'a { color: currentColor; background: transparent; outline-color: Highlight; grid-template-columns: minmax(0, 1fr); width: 100%; padding: var(--control-pad); content: "2px" }',
    ),
    [],
  )
})

test('ESLint distinguishes literal UI values and delays from runtime geometry and data', async () => {
  const lint = async code => {
    const [result] = await eslint.lintText(code, { filePath: 'src/app/catalog-cards.tsx' })
    assert.equal(result.fatalErrorCount, 0)
    return result.messages.filter(message => message.ruleId === 'project/design-tokens')
  }
  const bad = await lint(`
    const theme = '#ffffff'
    const view = <Icon size={16} delay={120} style={{ padding: 12, color: 'rgb(0 0 0)' }} />
    window.setTimeout(refresh, 500)
    AbortSignal.timeout(10000)
    matchMedia('(width < 600px)')
  `)
  assert.equal(bad.length, 8)
  assert.equal(
    (await lint(`const view = <Card className="bg-[#fff]" style={{ background: 'linear-gradient(#fff, #000)' }} />`))
      .length,
    2,
  )
  assert.equal((await lint(`const classes = ['duration-150', 'hover:delay-100']`)).length, 2)
  assert.equal(
    (await lint('const options = { duration: 2300, delay: 100 }; setTimeout(fn, pending ? 150 : 220)')).length,
    4,
  )
  assert.equal((await lint('const view = <Card style={{ opacity: .7, minWidth: 20, marginTop: "2em" }} />')).length, 3)
  assert.equal((await lint('const cache = { staleTime: 500, gcTime: 1500, retryDelay: 100 }')).length, 3)
  assert.deepEqual(
    await lint(`
    const view = <Icon size="var(--icon-md)" delay={uiMetrics.previewOpenDelay} />
    window.setTimeout(refresh, pending ? retryDelayMs : uiMetrics.catalogRevealHold, 42)
    const toast = { duration: uiMetrics.noticeDuration }
    const panel = <Card className="duration-[var(--dialog-fade)]" />
    AbortSignal.timeout(timeoutMs)
    const width = \`\${probe}px\`
    const missing = response.status === 404
  `),
    [],
  )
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
