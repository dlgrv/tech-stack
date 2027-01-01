import { useLayoutEffect, useRef } from 'react'

import { companyPath, siteOrigin } from './metadata'
const directory = document.querySelector('#root > .directory')
const canonical = document.querySelector<HTMLLinkElement>('link[rel=canonical]')?.href
const cards = directory?.querySelector('ul.cards')
const profile = directory?.querySelector('main > article')
export const staticCompanyCount = canonical === siteOrigin + '/' ? (cards?.childElementCount ?? 0) : 0

export function StaticContent({ slug, pending }: { slug?: string; pending?: boolean }) {
  const container = useRef<HTMLDivElement>(null)
  const path = slug ? companyPath(slug) : '/'
  const content = canonical === siteOrigin + path ? (slug ? profile : cards) : null
  useLayoutEffect(() => {
    if (!content || !container.current) return
    container.current.append(content)
    return () => content.remove()
  }, [content])
  return content ? (
    <div ref={container} className="directory snapshot" lang={slug ? 'en' : undefined} aria-busy={pending} />
  ) : null
}
