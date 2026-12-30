import { navigate, useLocationProperty } from 'wouter/use-browser-location'
import { companies, type Company } from './catalog'

// Wouter's hash router writes #/company/…; published profile links use #company/….
const profileHash = (company: Company) => `#company/${company.name.toLowerCase()}`
export function useProfile() {
  const hash = useLocationProperty(() => location.hash)
  return companies.find(company => hash === profileHash(company))
}

export function openProfile(company: Company) {
  navigate(profileHash(company), { state: { fromCatalog: true } })
}

export function closeProfile() {
  if (history.state?.fromCatalog) history.back()
  else navigate(location.pathname + location.search, { replace: true })
}
