import assert from 'node:assert/strict'
import { readFileSync, writeFileSync } from 'node:fs'
const load = name => JSON.parse(readFileSync(new URL('./' + name + '.json', import.meta.url)))
const optimized = process.argv.includes('--optimized')
const first = load(optimized ? 'after-prod-1' : 'measured')
const modes = ['prod', 'dev', 'prod-css']
const data = []
const median = ns => Math.round(ns.sort((a, b) => a - b)[1] * 10) / 10
for (const mode of modes) {
  const set = []
  for (const rep of [1, 2, 3]) {
    const sample = optimized
      ? load(`after-${mode}-${rep}`).data[0]
      : rep === 1 && mode !== 'prod-css'
        ? first.data.find(x => x.mode === mode)
        : load(`case-${mode}-${rep}`).data[0]
    assert.ok(sample.complete && sample.mode === mode && Object.keys(sample.steps).length === 14)
    sample.rep = rep
    data.push(sample)
    set.push(sample)
  }
  console.log(
    mode,
    'fcp',
    set.map(x => x.load.fcp),
    'ready',
    set.map(x => x.load.ready),
  )
  for (const key of Object.keys(set[0].steps)) {
    const ss = set.map(x => x.steps[key])
    const metric = k => median(ss.map(x => x[k]))
    console.log(
      key,
      'task',
      metric('TaskDuration'),
      'script',
      metric('ScriptDuration'),
      'window',
      metric('ms'),
      'max gap',
      ss.map(x => Math.round(x.maxGap)).join('/'),
      'events max',
      ss.map(x => Math.max(0, ...x.events.map(y => y[1]))).join('/'),
      'draws',
      metric('draws'),
      'long',
      ss.flatMap(x => x.tasks),
    )
  }
}
writeFileSync(
  new URL(optimized ? 'comparison-after.json' : 'comparison.json', import.meta.url),
  JSON.stringify({ chrome: first.chrome, data }, null, 2) + '\n',
)
