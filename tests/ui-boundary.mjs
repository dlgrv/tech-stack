import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import ts from 'typescript'

test('UI Kit modules do not import application code', () => {
  const files = ts.sys.readDirectory('src/ui', ['.tsx', '.ts', '.jsx', '.js'])
  assert.ok(files.includes('src/ui/index.ts'))
  for (const file of files) {
    for (const dep of ts.preProcessFile(readFileSync(file, 'utf8')).importedFiles) {
      assert.doesNotMatch(dep.fileName, /(?:^|\/)app(?:\/|$)/, `${file} imports ${dep.fileName}`)
    }
  }
})

test('UI Kit uses library controls, not hand-built buttons and fields', () => {
  const violations = []
  for (const file of ts.sys.readDirectory('src/ui', ['.tsx', '.jsx'])) {
    const source = ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest)
    function visit(node) {
      if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
        const tag = node.tagName.getText(source)
        if (/^(button|input|select|textarea|summary|dialog)$/.test(tag)) violations.push(`${file}: <${tag}>`)
      }
      ts.forEachChild(node, visit)
    }
    visit(source)
  }
  assert.deepEqual(violations, [])
})

test('Application views use the UI Kit for interactive controls', () => {
  const files = ts.sys.readDirectory('src', ['.tsx', '.jsx', '.ts', '.js'], ['ui', 'vendor'])
  assert.ok(files.includes('src/app/main.tsx'))
  const violations = []
  for (const file of files) {
    const source = ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest)
    function report(node, reason) {
      const { line } = source.getLineAndCharacterOfPosition(node.getStart(source))
      violations.push(`${file}:${line + 1}: ${reason}`)
    }
    function visit(node) {
      if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) {
        const path = node.moduleSpecifier?.text ?? ''
        if (/^@ui-sdk\/|(?:^|\/)(?:vendor|glass)(?:\/|$)|(?:^|\/)ui\//.test(path)) report(node, `Use the public UI Kit instead of ${path}`)
      }
      if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
        const tag = node.tagName.getText(source)
        const interactive = node.attributes.properties.some(attr => ts.isJsxAttribute(attr) &&
          /^(onClick|onDoubleClick|onKeyDown|onPointerDown|onMouseDown|onTouchStart|tabIndex)$/.test(attr.name.getText(source)))
        if (/^(a|button|input|select|textarea|summary|dialog)$/.test(tag) || (/^[a-z]/.test(tag) && interactive)) {
          report(node, `Use a UI Kit component instead of <${tag}>`)
        }
      }
      ts.forEachChild(node, visit)
    }
    visit(source)
  }
  assert.deepEqual(violations, [])
})
