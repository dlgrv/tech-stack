import { navigate, useLocationProperty } from 'wouter/use-browser-location'

import { isRecord } from '../lib/record'

const pathPrefix = '/company/'
const legacyPrefix = '#company/'
const maxCompanySlugLength = 96

export function useProfileSlug() {
  return useLocationProperty(() => {
    const { pathname, hash } = location
    if (pathname.startsWith(pathPrefix)) return pathname.slice(pathPrefix.length).replace(/\/(index\.html)?$/, '')
    return hash.startsWith(legacyPrefix) ? hash.slice(legacyPrefix.length) : null
  })
}

export function isCompanySlug(slug: string) {
  return slug.length <= maxCompanySlugLength && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)
}

export function closeProfile() {
  const state: unknown = history.state
  if (isRecord(state) && state.fromCatalog === true) history.back()
  else {
    const catalog = location.pathname.startsWith(pathPrefix) ? '/' : location.pathname
    navigate(catalog + location.search, { replace: true })
  }
}
