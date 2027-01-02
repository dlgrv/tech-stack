import type { QueryFunctionContext } from '@tanstack/react-query'

import { languages } from '../i18n'
import { withDeadline } from '../lib/api/deadline'
import {
  type Application,
  type CompanySummary,
  getCompany,
  listCompanies,
  type Source,
} from '../lib/api/generated/catalog'
import { isRecord } from '../lib/record'
import { isCompanySlug } from './profile-route'

function request(signal: AbortSignal) {
  return { signal: withDeadline(signal) }
}

const text = (s: unknown) => typeof s === 'string' && s.length > 0
const names = (values: unknown) => Array.isArray(values) && values.every(text)
function validSummary(c: CompanySummary) {
  return (
    c &&
    text(c.slug) &&
    isCompanySlug(c.slug) &&
    text(c.name) &&
    text(c.domain) &&
    text(c.industry) &&
    names(c.tech) &&
    Number.isSafeInteger(c.sourceCount) &&
    c.sourceCount >= 0 &&
    c.groups &&
    typeof c.groups === 'object' &&
    !Array.isArray(c.groups) &&
    Object.values(c.groups).every(names)
  )
}

export const catalogQuery = {
  queryFn: async ({ signal }: QueryFunctionContext) => {
    const companies = await listCompanies(request(signal))
    if (!Array.isArray(companies) || !companies.every(validSummary)) throw new Error('Invalid catalog')
    return companies
  },
}

function validApplication(a: Application, sources: Source[]) {
  return (
    a &&
    text(a.purpose) &&
    text(a.evidence) &&
    typeof a.historical === 'boolean' &&
    [a.product, a.component, a.platform].every(v => v === undefined || text(v)) &&
    (a.date === undefined || (text(a.date) && /^\d{4}(-\d{2}-\d{2})?$/.test(a.date))) &&
    names(a.tech) &&
    a.tech.length > 0 &&
    sources.some(s => s.url === a.url && a.tech.every(tech => s.tech.includes(tech)))
  )
}

function translations<K extends string>(input: unknown, fields: K[]) {
  if (!isRecord(input)) return
  const result: Record<string, Partial<Record<K, string>>> = {}
  for (const lang of languages) {
    const entry = input[lang]
    if (lang === 'en' || !isRecord(entry)) continue
    const localized: Partial<Record<K, string>> = {}
    for (const field of fields) {
      const value = entry[field]
      if (typeof value === 'string' && value.trim()) localized[field] = value
    }
    if (Object.keys(localized).length) result[lang] = localized
  }
  return result
}

export function profileQuery(slug: string) {
  return {
    enabled: isCompanySlug(slug),
    queryFn: async ({ signal }: QueryFunctionContext) => {
      const company = await getCompany(slug, request(signal))
      if (
        !validSummary(company) ||
        company.slug !== slug ||
        !Array.isArray(company.sources) ||
        company.sourceCount !== company.sources.length ||
        !company.sources.every(
          s =>
            s && text(s.title) && text(s.note) && names(s.tech) && text(s.url) && new URL(s.url).protocol === 'https:',
        ) ||
        (company.applications !== undefined &&
          (!Array.isArray(company.applications) ||
            !company.applications.every(a => validApplication(a, company.sources))))
      ) {
        throw new Error('Invalid company profile')
      }
      for (const source of company.sources) source.translations = translations(source.translations, ['note'])
      for (const item of company.applications ?? []) {
        item.translations = translations(item.translations, ['component', 'purpose'])
      }
      return company
    },
  }
}
