import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import type { Company, CompanySummary } from '../lib/api/generated/catalog'
import { byMarketCap } from './market-cap'
import { pageMetadata, siteOrigin } from './metadata'

// Keep the matching static metadata on slow requests, but never inherit a
// different page's canonical, JSON-LD or noindex on client navigation.
const originalTitle = document.title
const originalTags = Array.from(document.head.querySelectorAll('[data-seo]'))
const originalUrl = document.querySelector<HTMLLinkElement>('link[rel=canonical]')?.href

export function usePageHead(data: Company | CompanySummary[] | 'login' | 'notFound' | undefined, pendingPath?: string) {
  const { t, i18n } = useTranslation('catalog')
  useEffect(() => {
    if (!data && !pendingPath) return
    const head = document.head
    head.querySelectorAll('[data-seo]').forEach(tag => tag.remove())
    function add(tag: 'meta' | 'link' | 'script', attributes: Record<string, string>, content?: string) {
      const element = document.createElement(tag)
      element.dataset.seo = ''
      for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, value)
      if (content) element.textContent = content
      head.append(element)
    }
    if (!data) {
      const url = siteOrigin + pendingPath
      if (url === originalUrl) {
        document.title = originalTitle
        head.append(...originalTags)
      } else {
        document.title = pendingPath === '/' ? t('pageTitle') : `${t('profile')} | TechStack`
        add('link', { rel: 'canonical', href: url })
      }
      return
    }
    if (typeof data === 'string') {
      if (data === 'notFound') document.title = `${t('notFound')} | TechStack`
      add('meta', { name: 'robots', content: 'noindex' })
      return
    }
    // Describe the canonical directory, not the API order or a visitor's filters.
    const content = Array.isArray(data) ? [...data].sort(byMarketCap) : data
    const page = pageMetadata(t, i18n.resolvedLanguage ?? 'en', content)
    document.title = page.title
    add('link', { rel: 'canonical', href: page.url })
    for (const [name, content] of Object.entries(page.names)) add('meta', { name, content })
    for (const [property, content] of Object.entries(page.properties)) add('meta', { property, content })
    add('script', { type: 'application/ld+json' }, JSON.stringify(page.schema))
  }, [data, pendingPath, i18n, t])
}
