import { languages } from '../i18n/resources'
import type { CompanySummary } from '../lib/api/generated/catalog'
import { type CatalogIndex, matches } from './catalog'
import { byMarketCap } from './market-cap'
import { localName } from './text'

export type CompanySort = 'cap' | 'featured' | 'name' | 'technologies'
export type TechnologySort = 'companies' | 'name'
export type TechFilter = { tech: string; category?: string }

export function toggleTechFilter(filters: readonly TechFilter[], choice: TechFilter): TechFilter[] {
  return filters.some(filter => filter.tech === choice.tech)
    ? filters.filter(filter => filter.tech !== choice.tech)
    : [...filters, choice]
}

type CompanyOptions = {
  query: string
  filters: readonly TechFilter[]
  onlySaved: boolean
  isSaved: (company: CompanySummary) => boolean
  companyProducts: ReadonlyMap<string, readonly string[]>
  sort: CompanySort
}

export function companyResults(companies: readonly CompanySummary[], options: CompanyOptions) {
  const { query, filters, onlySaved, isSaved, companyProducts, sort } = options
  const results = companies.filter(company => {
    if (onlySaved && !isSaved(company)) return false
    if (
      !filters.every(
        ({ tech, category }) => company.tech.includes(tech) && (!category || company.groups[category]?.includes(tech)),
      )
    )
      return false
    return (
      !query ||
      [
        company.name,
        company.domain,
        company.industry,
        ...languages.map(locale => localName(company.industry, locale)),
        ...(companyProducts.get(company.slug) ?? []),
        ...company.tech,
      ].some(value => matches(value, query))
    )
  })
  if (sort === 'cap') results.sort(byMarketCap)
  if (sort === 'name') results.sort((a, b) => a.name.localeCompare(b.name))
  if (sort === 'technologies') results.sort((a, b) => b.tech.length - a.tech.length)
  return results
}

type TechnologyOptions = { query: string; category: string | null; sort: TechnologySort }

export function technologyResults(index: CatalogIndex, { query, category, sort }: TechnologyOptions) {
  const results = index.technologies
    .map(name => ({
      name,
      users: (index.usersByTech.get(name) ?? []).filter(
        company => !category || company.groups[category]?.includes(name),
      ),
    }))
    .filter(
      ({ name, users }) =>
        users.length && (matches(name, query) || users.some(company => matches(company.name, query))),
    )
  if (sort === 'companies') results.sort((a, b) => b.users.length - a.users.length)
  return results
}
