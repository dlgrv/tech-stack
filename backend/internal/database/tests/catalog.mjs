// Independent comparison against the reviewed snapshot, including shared citations.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'

assert.match(process.env.TEST_DSN ?? '', /^postgres:\/\/postgres@127\.0\.0\.1:\d+\/techstack\?sslmode=disable$/)
const read = file => JSON.parse(readFileSync(new URL(`../../../../research/${file}.json`, import.meta.url)))
const { categories, featured } = read('catalog')
const reviewed = read('current')
const sql = input => execFileSync('psql', ['-XqAt', '-v', 'ON_ERROR_STOP=1', process.env.TEST_DSN], {
  input: `SET search_path = catalog, public; ${input}`, encoding: 'utf8',
}).trim()
const compare = (expected, query) => {
  const actual = JSON.parse(sql(`SELECT json_agg(r) FROM (${query}) AS t(r)`))
  assert.deepEqual(actual.map(r => JSON.stringify(r)).sort(), expected.map(r => JSON.stringify(r)).sort())
}
const mentions = [], highlights = [], stack = [], sources = []
for (const [company, docs] of Object.entries(reviewed)) {
  const names = new Set()
  featured[company].forEach((tech, i) => highlights.push([company, tech, i + 1]))
  for (const [url, scopes] of Object.entries(docs)) {
    const technologies = new Set()
    for (const [scope, tech] of Object.entries(scopes)) {
      for (const name of tech) {
        names.add(name)
        technologies.add(name)
        mentions.push([company, url, scope.replace(/ \/ iOS, Android$/, ' / Android, iOS').replace(/ \/ macOS, Linux$/, ' / Linux, macOS'), name])
      }
    }
    for (const name of technologies) sources.push([company, url, name])
  }
  for (const name of names) stack.push([company, name])
}
const technologies = Object.values(categories).flat()
// Upgraded catalogs also retain unpublished evidence, sources and names.
compare(technologies, 'SELECT DISTINCT technology FROM company_stack')
if (!process.argv.includes('--upgraded')) {
  compare(technologies, 'SELECT name FROM technology_names')
  assert.equal(Number(sql('SELECT count(*) FROM technology_usages')), mentions.length)
  assert.equal(Number(sql('SELECT count(*) FROM sources')), new Set(sources.map(row => row[1])).size)
}
compare(Object.keys(reviewed), 'SELECT slug FROM published_companies')
compare(highlights, 'SELECT json_build_array(slug,technology,highlight_position) FROM company_stack JOIN published_companies ON company_id=id WHERE highlight_position IS NOT NULL')
compare(sources, 'SELECT json_build_array(slug,url,technology) FROM company_sources JOIN published_companies ON company_id=id')
compare(stack, 'SELECT json_build_array(slug,technology) FROM company_stack JOIN published_companies ON company_id=id')
// Summary roles may differ from research roles for the same technology.
compare(stack, 'SELECT DISTINCT jsonb_build_array(slug,technology) FROM company_groups JOIN published_companies ON company_id=id')
compare([['Go','Backend'], ['React','Frontend'], ['TypeScript','Frontend'], ['AWS Lambda','Infrastructure'],
  ['Amazon CloudWatch','Infrastructure'], ['Amazon Kinesis','Data pipelines']],
  `SELECT json_build_array(technology,category) FROM company_groups JOIN published_companies ON company_id=id WHERE slug='twitch'`)
compare(mentions, `SELECT json_build_array(c.slug,s.canonical_url,
  CASE WHEN u.component_key IS NULL THEN '' ELSE concat_ws(' / ',p.name,b.name,z.platform) END, n.name)
  FROM technology_usages u JOIN companies c ON c.id=u.company_id
  JOIN technology_names n ON n.technology_id=u.technology_id
  JOIN sources s ON s.id=u.primary_source_id
  LEFT JOIN components b ON b.company_id=c.id AND b.component_key=u.component_key
  LEFT JOIN products p ON p.company_id=c.id AND p.product_key=u.product_key
  LEFT JOIN LATERAL (SELECT string_agg(pl.name,', ' ORDER BY pl.name COLLATE "C") platform
    FROM usage_platforms up JOIN platforms pl ON pl.id=up.platform_id WHERE up.usage_id=u.id) z ON true
  WHERE u.publication_status='published'`)
assert.equal(sql("SELECT count(*) FROM technology_usages WHERE usage_status='historical'"), '0')
assert.equal(sql('SELECT count(*) FROM company_applications WHERE historical'), '0')
assert.equal(sql(`SELECT count(*) FROM product_stack p WHERE NOT EXISTS (
  SELECT FROM company_stack s WHERE (s.company_id,s.technology_id)=(p.company_id,p.technology_id))`), '0')
console.log(`Verified: ${technologies.length} technologies, ${stack.length} stack pairs, ${mentions.length} mentions`)
