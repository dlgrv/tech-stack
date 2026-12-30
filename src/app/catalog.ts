import { matchRanges } from '../ui'
import ai from './data/ai.json'
import big from './data/big.json'
import apps from './data/apps.json'
import dev from './data/dev.json'
import roles from './roles.json'

export const categories = ['Frontend', 'Backend', 'DB & storage', 'Infrastructure', 'AI & ML', 'Native apps & OS', 'Data pipelines', 'Developer tools'] as const
export type Category = typeof categories[number]
const byCompany: Record<string, Partial<Record<Category, string[]>>> = roles

const featured: Record<string, string[]> = {
  OpenAI: ['Python', 'PyTorch', 'Rust', 'PostgreSQL', 'Kubernetes'],
  Google: ['Go', 'Python', 'TensorFlow', 'C++', 'Java'],
  Microsoft: ['C#', '.NET', 'TypeScript', 'C++', 'Electron'],
  Stripe: ['Ruby', 'TypeScript', 'React', 'MongoDB', 'Java'],
  Netflix: ['Java', 'Spring Boot', 'Python', 'GraphQL', 'Amazon S3'],
  Meta: ['React', 'Python', 'GraphQL', 'JavaScript', 'MySQL'],
  Figma: ['TypeScript', 'React', 'C++', 'WebAssembly', 'Rust'],
  Spotify: ['Python', 'Java', 'Scala', 'Apache Cassandra', 'BigQuery'],
  GitHub: ['Ruby', 'Go', 'React', 'TypeScript', 'Redis'],
  Vercel: ['Next.js', 'React', 'TypeScript', 'Node.js', 'Rust'],
  Discord: ['Elixir', 'Python', 'Rust', 'React', 'ScyllaDB'],
  Airbnb: [],
  Shopify: []
}

const order = new Map(Object.keys(featured).map((name, index) => [name, index]))
export const companies = [...ai, ...big, ...apps, ...dev].map(company => {
  const documented = new Set(company.sources.flatMap(s => s.tech))
  const highlights = (featured[company.name] ?? []).filter(t => documented.has(t))
  const tech = [...new Set([...highlights, ...documented])]
  const groups = byCompany[company.name]
  return { ...company, tech, groups }
}).sort((a, b) => (order.get(a.name) ?? Infinity) - (order.get(b.name) ?? Infinity))

export type Company = typeof companies[number]
export const technologies = [...new Set(companies.flatMap(c => c.tech))].sort((a, b) => a.localeCompare(b))
export const countSources = companies.reduce((sum, c) => sum + c.sources.length, 0)
const searchText = (s: string) => s.trim().toLowerCase().replaceAll('postgresql', 'postgres').replaceAll('k8s', 'kubernetes').replaceAll('golang', 'go')
const exactTerms = new Set([...technologies, ...companies.map(c => c.name)].map(searchText))
export const matches = (entry: string, query: string) => {
  const term = searchText(query)
  if (!term) return true
  // Exact catalog names take precedence: Go should not match Google or MongoDB.
  const text = searchText(entry)
  return exactTerms.has(term) ? text === term : matchRanges(text, term, 'contains').length > 0
}
