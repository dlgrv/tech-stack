import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

import ts from 'typescript'

const rejected = [
  ["toast.dismiss({ id: 'shared' })", 2345, "{ id: 'shared' }"],
  ["toast.dismiss({ scope: 'items' })", 2345, "{ scope: 'items' }"],
  ['<ChoiceMenu {...menu} />', 2322, 'ChoiceMenu'],
  ['<ChoiceMenu {...menu} compactIcon={icon} value="table" />', 2322, 'value'],
  ['<Tabs {...tabs} value="table" onValueChange={() => {}} />', 2322, 'value'],
  [`<Tabs {...tabs} value="grid" onValueChange={(_next: 'grid') => {}} />`, 2322, 'onValueChange'],
  ['<ActionMenu {...account} actions={[action]} />', 2741, 'action'],
]

test('UI contracts reject invalid calls at the expected arguments and props', () => {
  const config = fileURLToPath(new URL('../tsconfig.json', import.meta.url))
  const { options } = ts.getParsedCommandLineOfConfigFile(config, {}, ts.sys)
  const file = fileURLToPath(new URL('./ui-contracts.tsx', import.meta.url))
  const lines = readFileSync(file, 'utf8').split('\n')
  lines.push(...rejected.map(([expression]) => `${expression};`))

  const host = ts.createCompilerHost(options)
  const readFile = host.readFile
  host.readFile = name => (resolve(name) === file ? lines.join('\n') : readFile(name))
  const program = ts.createProgram([file], options, host)
  const source = program.getSourceFile(file)
  const actual = ts.getPreEmitDiagnostics(program, source).map(diagnostic => {
    const { file, start, length, code } = diagnostic
    if (file !== source) assert.fail(ts.flattenDiagnosticMessageText(diagnostic.messageText, '\n'))
    const { line } = source.getLineAndCharacterOfPosition(start)
    return [lines[line].replace(/;$/, ''), code, source.text.slice(start, start + length)]
  })
  assert.deepEqual(actual, rejected)
})
