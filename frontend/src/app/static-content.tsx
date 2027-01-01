import { useLayoutEffect, useRef } from 'react'
import { companyPath, siteOrigin } from './metadata'

// Keep the original, already parsed HTML available until the first API result.
// Only reuse the public document on its own route, never on a SPA fallback URL.
const directory = document.querySelector('#root > .directory')
const canonical = document.querySelector<HTMLLinkElement>('link[rel=canonical]')?.href
const cards = directory?.querySelector('ul.cards')
const profile = directory?.querySelector('main > article')
export const hasStaticCatalog = canonical === siteOrigin + '/' && !!cards

export function StaticContent({ slug }: { slug?: string }) {
  const container = useRef<HTMLDivElement>(null)
  const path = slug ? companyPath(slug) : '/'
  const content = canonical === siteOrigin + path ? (slug ? profile : cards) : null
  useLayoutEffect(() => {
    if (!content || !container.current) return
    container.current.append(content)
    return () => content.remove()
  }, [content])
  return content ? <div ref={container} className="directory snapshot" lang="en" /> : null
}
