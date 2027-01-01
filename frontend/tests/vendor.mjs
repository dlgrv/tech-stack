import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readdirSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import test from 'node:test'

import { parse } from '@typescript-eslint/parser'
import { applyPatch, diffLines, parsePatch } from 'diff'
import ts from 'typescript'

const vendor = resolve('src/vendor/liquid-glass')
const patches = resolve('patches/liquid-glass')
const lock = JSON.parse(readFileSync('src/vendor/liquid-glass.lock.json', 'utf8'))

test('Liquid Glass sources and license match the pinned snapshot', () => {
  assert.deepEqual(readdirSync('src/vendor').sort(), ['liquid-glass', 'liquid-glass.lock.json'])
  assert.match(lock.commit, /^[0-9a-f]{40}$/)
  assert.deepEqual(readdirSync(vendor).sort(), Object.keys(lock.sha256).sort())
  for (const [name, expected] of Object.entries(lock.sha256)) {
    const file = readFileSync(resolve(vendor, name))
    assert.equal(createHash('sha256').update(file).digest('hex'), expected, name)
  }
})

test('Patched modules type-check and the UI Kit only ships reachable vendor files', () => {
  const { options } = ts.getParsedCommandLineOfConfigFile(
    'tsconfig.json',
    {
      noUnusedLocals: true,
      noUnusedParameters: true,
      allowUnreachableCode: false,
      noFallthroughCasesInSwitch: true,
    },
    { ...ts.sys, onUnRecoverableConfigFileDiagnostic: d => assert.fail(d.messageText) },
  )
  const host = ts.createCompilerHost(options)
  const read = host.readFile
  const overrides = new Map()
  for (const patch of readdirSync(patches).filter(name => name.endsWith('.patch'))) {
    const file = resolve(vendor, patch.slice(0, -6))
    const changes = parsePatch(readFileSync(resolve(patches, patch), 'utf8'))
    assert.equal(changes.length, 1, patch)
    const [diff] = changes
    const original = read(file)
    const code = applyPatch(original, diff)
    assert.notEqual(code, false, patch)
    const additions = new Set()
    let nextLine = 1
    for (const change of diffLines(original, code)) {
      if (change.removed) continue
      const end = nextLine + change.count
      if (change.added) {
        for (let line = nextLine; line < end; line++) additions.add(line)
      }
      nextLine = end
    }
    for (const { loc } of parse(code, { filePath: file, loc: true, comment: true }).comments) {
      for (let line = loc.start.line; line <= loc.end.line; line++) {
        assert.ok(!additions.has(line), `${patch}: comment on added line ${line}`)
      }
    }
    overrides.set(file, code)
  }
  host.readFile = file => overrides.get(resolve(file)) ?? read(file)
  const program = ts.createProgram([resolve('src/app/main.tsx')], options, host)
  for (const file of program.getSourceFiles()) {
    assert.doesNotMatch(
      file.fileName,
      /\/src\/app\/(?:data\/.*|featured|roles)\.json$/,
      'Import snapshots must not enter the browser dependency graph',
    )
  }
  const errors = ts.getPreEmitDiagnostics(program)
  assert.equal(errors.length, 0, ts.formatDiagnostics(errors, host))
  for (const name of Object.keys(lock.sha256).filter(f => /\.tsx?$/.test(f))) {
    const path = resolve(vendor, name)
    const source = program.getSourceFile(path)
    assert.ok(source, `Unused: ${name}`)
    if (overrides.has(path)) assert.equal(source.text, overrides.get(path))
    for (const dep of ts.preProcessFile(source.text).importedFiles) {
      assert.match(
        dep.fileName,
        /^(?:\.\/[\w-]+|react|react-dom|@ui-sdk\/react\/[\w-]+)$/,
        `${name} imports ${dep.fileName}`,
      )
    }
  }
})
