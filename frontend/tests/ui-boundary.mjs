import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, relative, resolve } from 'node:path'
import test from 'node:test'

import ts from 'typescript'

import { readUiMetrics, uiMetrics } from '../src/ui/metrics.ts'

const extensions = ['.tsx', '.ts', '.jsx', '.js', '.mjs', '.mts', '.cjs', '.cts']
const kit = ts.sys.readDirectory('src/ui', extensions)
const app = ts.sys.readDirectory('src', extensions, ['ui', 'vendor'])
const seo = ts.sys.readDirectory('scripts/seo', extensions)
const entries = new Set(['src/ui/index.ts', 'src/ui/core.ts', 'src/ui/ui.css'])
const { options } = ts.getParsedCommandLineOfConfigFile('tsconfig.json', {}, ts.sys)

function check(files, inspect) {
  const violations = []
  for (const file of files) {
    const source = ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest)
    function visit(node) {
      const reason = inspect(node, file)
      if (reason) {
        const { line } = source.getLineAndCharacterOfPosition(node.getStart(source))
        violations.push(`${file}:${line + 1}: ${reason}`)
      }
      ts.forEachChild(node, visit)
    }
    visit(source)
  }
  assert.deepEqual(violations, [])
}

function moduleSpecifier(node) {
  if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) return node.moduleSpecifier
  if (ts.isExternalModuleReference(node)) return node.expression
  if (ts.isImportTypeNode(node) && ts.isLiteralTypeNode(node.argument)) return node.argument.literal
  if (
    ts.isCallExpression(node) &&
    (node.expression.kind === ts.SyntaxKind.ImportKeyword ||
      (ts.isIdentifier(node.expression) && node.expression.text === 'require'))
  )
    return node.arguments[0]
}

function targetOf(file, specifier) {
  const path = specifier.replace(/[?#].*$/, '')
  const id = path.startsWith('/') ? resolve('.' + path) : path
  const resolved = ts.resolveModuleName(id, resolve(file), options, ts.sys).resolvedModule
  const target = resolved?.resolvedFileName ?? resolve(dirname(file), id)
  return relative('.', target).replaceAll('\\', '/')
}

test('UI Kit stays independent of product code and exposes only public entry points', () => {
  assert.ok(kit.includes('src/ui/index.ts') && kit.includes('src/ui/core.ts'))
  assert.ok(app.includes('src/app/main.tsx') && seo.includes('scripts/seo/home.tsx'))
  check([...kit, ...app, ...seo], (node, file) => {
    const specifier = moduleSpecifier(node)
    if (!specifier || !ts.isStringLiteralLike(specifier)) return
    const id = specifier.text
    const target = targetOf(file, id)
    if (file === 'src/ui/core.ts') {
      if (!/^@ui-sdk\/core(?:\/|$)/.test(id)) return `Keep core free of UI dependencies: ${id}`
    } else if (file.startsWith('src/ui/')) {
      if (/^(src\/(app|i18n|lib)|scripts\/seo)\//.test(target)) return `UI Kit must not depend on product code: ${id}`
    } else if (
      id.startsWith('@ui-sdk/') ||
      target.startsWith('src/vendor/') ||
      (target.startsWith('src/ui/') && !entries.has(target))
    ) {
      return `Use a public UI Kit entry instead of ${id}`
    }
  })
})

function nativeTag(node) {
  if (!(ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node))) return
  if (ts.isIdentifier(node.tagName) && /^[a-z]/.test(node.tagName.text)) return node.tagName.text
}

const controls = new Set(['button', 'input', 'select', 'textarea', 'summary', 'dialog'])

test('UI Kit uses library controls, not hand-built buttons and fields', () => {
  check(kit, node => {
    const tag = nativeTag(node)
    if (controls.has(tag)) return `Use a library control instead of <${tag}>`
  })
})

test('Application views use the UI Kit for interactive controls', () => {
  check(app, node => {
    const tag = nativeTag(node)
    if (!tag) return
    const interactive = node.attributes.properties.some(
      attr =>
        ts.isJsxAttribute(attr) &&
        /^(onClick|onDoubleClick|onKeyDown|onPointerDown|onMouseDown|onTouchStart|tabIndex)$/.test(attr.name.text),
    )
    if (tag === 'a' || controls.has(tag) || interactive) return `Use a UI Kit component instead of <${tag}>`
  })
})

test('Shared spacing follows the grid and matches its pixel labels', () => {
  const tokens = readFileSync('src/ui/tokens.css', 'utf8')
  for (const [, label, value] of tokens.matchAll(/--space-(\d+):\s*([^;]+);/g)) {
    const size = Number(label)
    assert.equal(value, `${size}px`)
    assert.ok(size > 0 && size % (size <= 16 ? 2 : 4) === 0, `Off-grid spacing: --space-${label}`)
  }
})

test('Styles and components reference declared CSS properties or runtime inputs', () => {
  const styles = ts.sys.readDirectory('src', ['.css'], ['vendor'])
  const declared = new Set(['--available-height', '--tile-slots', '--quote-space'])
  for (const file of styles) {
    for (const [, name] of readFileSync(file, 'utf8').matchAll(/(--[\w-]+)\s*:/g)) declared.add(name)
  }
  const missing = new Set()
  for (const file of [...styles, ...kit, ...app, ...seo]) {
    const references = /(?:var|theme)\(\s*(--[\w-]+)|metric\(['"](--[\w-]+)/g
    for (const [, css, metric] of readFileSync(file, 'utf8').matchAll(references)) {
      const name = css ?? metric
      if (!declared.has(name)) missing.add(`${file}: ${name}`)
    }
  }
  assert.deepEqual([...missing], [])
})

function metrics(overrides = {}) {
  const tokens = {
    '--layout-limit': '405px',
    '--overlay-offset': ' 8.5px ',
    '--notice-offset': '24px',
    '--preview-blur': '14px',
    '--preview-glass-tint': '.9',
    '--preview-open-delay': '.11s',
    '--preview-close-delay': '100ms',
    '--catalog-shimmer-delay': '150ms',
    '--catalog-placeholder-duration': '120ms',
    '--catalog-content-duration': '160ms',
    '--catalog-logo-duration': '.2s',
    '--catalog-reveal-buffer': '20ms',
    '--notice-duration': '2.3s',
    ...overrides,
  }
  return readUiMetrics({ getPropertyValue: name => tokens[name] ?? '' })
}

test('UI metrics keep SSR inert and distinguish lengths, times and unitless values', () => {
  assert.ok(Object.values(uiMetrics).every(value => value === 0))
  const values = metrics()
  assert.equal(values.overlayOffset, 8.5)
  assert.equal(values.previewGlassTint, 0.9)
  assert.equal(values.previewOpenDelay, 110)
  assert.equal(values.previewCloseDelay, 100)
  assert.equal(values.catalogShimmerDelay, 150)
  assert.equal(values.noticeDuration, 2300)
  assert.throws(() => metrics({ '--catalog-logo-duration': '-.1s' }), /Invalid UI token: --catalog-logo-duration/)
  assert.throws(() => metrics({ '--catalog-reveal-buffer': '-50ms' }), /Invalid UI token: --catalog-reveal-buffer/)
  for (const raw of ['', '1', '1rem', '2ms', '8px extra', 'calc(8px)', '1e999px']) {
    assert.throws(() => metrics({ '--overlay-offset': raw }), /Invalid UI token: --overlay-offset/)
  }
  assert.throws(() => metrics({ '--preview-glass-tint': '90%' }), /Invalid UI token: --preview-glass-tint/)
  assert.throws(() => metrics({ '--notice-duration': '100px' }), /Invalid UI token: --notice-duration/)
})

test('Catalog reveal covers the longest fade plus the configured buffer', () => {
  assert.equal(metrics().catalogRevealHold, 220)
  assert.equal(metrics({ '--catalog-placeholder-duration': '.3s' }).catalogRevealHold, 320)
  assert.equal(
    metrics({ '--catalog-content-duration': '250ms', '--catalog-reveal-buffer': '5ms' }).catalogRevealHold,
    255,
  )
})
