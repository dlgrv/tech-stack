import type { CompanySummary } from '../lib/api/generated/catalog'
import { matchRanges } from '../ui/core'

const roleOrder = [
  'Frontend',
  'Backend',
  'DB & storage',
  'Infrastructure',
  'AI & ML',
  'Native apps & OS',
  'Data pipelines',
  'Developer tools',
]
export function orderedRoles(names: string[]) {
  const roles = new Set(names)
  return [...roleOrder.filter(name => roles.has(name)), ...[...roles].filter(name => !roleOrder.includes(name)).sort()]
}

const aliases = new Map<string, string[]>([
  [
    'SpaceX',
    [
      'xAI',
      'x.ai',
      'SpaceXSI',
      'SpaceX Super Intelligence',
      'Anysphere',
      'cursor.com',
      'Grok Build (Cursor)',
      'Grok API',
      'Grok Bot',
      'Grok Voice',
      'Grok 4.8',
      'Colossus I',
      'Colossus II',
    ],
  ],
  ['Go', ['golang']],
  ['Kubernetes', ['k8s']],
  ['Node.js', ['nodejs']],
  ['JavaScript', ['js']],
  ['TypeScript', ['ts']],
  ['React', ['reactjs', 'react.js']],
])

export function matches(entry: string, query: string) {
  if (!query.trim()) return true
  const contains = (text: string) => matchRanges(text, query, 'contains').length > 0
  return contains(entry) || (aliases.get(entry)?.some(contains) ?? false)
}

export function indexCatalog(companies: CompanySummary[]) {
  const usersByTech = new Map<string, CompanySummary[]>()
  let countSources = 0
  for (const company of companies) {
    countSources += company.sourceCount
    for (const tech of company.tech) {
      const users = usersByTech.get(tech)
      if (users) users.push(company)
      else usersByTech.set(tech, [company])
    }
  }
  const categories = orderedRoles(companies.flatMap(c => Object.keys(c.groups)))
  const technologies = [...usersByTech.keys()].sort((a, b) => a.localeCompare(b))
  return { categories, technologies, usersByTech, countSources }
}

export type CatalogIndex = ReturnType<typeof indexCatalog>
