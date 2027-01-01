import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, relative, resolve } from 'node:path'
import test from 'node:test'
import ts from 'typescript'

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
  if (ts.isCallExpression(node) && (node.expression.kind === ts.SyntaxKind.ImportKeyword ||
    (ts.isIdentifier(node.expression) && node.expression.text === 'require'))) return node.arguments[0]
}

function targetOf(file, specifier) {
  // Vite also accepts root-relative paths and resource queries.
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
    } else if (id.startsWith('@ui-sdk/') || target.startsWith('src/vendor/') ||
      (target.startsWith('src/ui/') && !entries.has(target))) {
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
    const interactive = node.attributes.properties.some(attr => ts.isJsxAttribute(attr) &&
      /^(onClick|onDoubleClick|onKeyDown|onPointerDown|onMouseDown|onTouchStart|tabIndex)$/.test(attr.name.text))
    if (tag === 'a' || controls.has(tag) || interactive) return `Use a UI Kit component instead of <${tag}>`
  })
})
