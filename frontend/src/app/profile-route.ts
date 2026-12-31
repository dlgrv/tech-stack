import { navigate, useLocationProperty } from 'wouter/use-browser-location'
import type { CompanySlug } from '../lib/api/generated/catalog'

const prefix = '#company/'
export function useProfileSlug() {
  const hash = useLocationProperty(() => location.hash)
  return hash.startsWith(prefix) ? hash.slice(prefix.length) : null
}

export function isCompanySlug(slug: string) {
  return slug.length <= 96 && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)
}

export function openProfile(slug: CompanySlug) {
  navigate(prefix + slug, { state: { fromCatalog: true } })
}

export function closeProfile() {
  if (history.state?.fromCatalog) history.back()
  else navigate(location.pathname + location.search, { replace: true })
}
