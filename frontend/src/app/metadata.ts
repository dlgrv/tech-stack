import type { TFunction } from 'i18next'

import type { Company, CompanySummary } from '../lib/api/generated/catalog'

export const siteOrigin = 'https://techstack.dlgrv.com'
const descriptionTechLimit = 3

export function companyPath(slug: string) {
  return `/company/${slug}/`
}

type Profile = Pick<Company, 'name' | 'slug' | 'domain' | 'tech'> & { sources: { url: string; title: string }[] }
type Directory = Pick<CompanySummary, 'name' | 'slug'>[]
export function pageMetadata(t: TFunction<'catalog'>, language: string, data: Directory | Profile) {
  const company = Array.isArray(data) ? null : data
  const url = siteOrigin + (company ? companyPath(company.slug) : '/')
  const title = company ? `${t('profileTitle', { company: company.name })} | TechStack` : t('pageTitle')
  const description = company
    ? t('profileDescription', {
        company: company.name,
        technologies: new Intl.ListFormat(language).format(company.tech.slice(0, descriptionTechLimit)),
      })
    : t('pageDescription')
  const site = { '@type': 'WebSite', '@id': siteOrigin + '/#website', name: 'TechStack', url: siteOrigin + '/' }
  const schema = {
    '@context': 'https://schema.org',
    '@type': company ? 'WebPage' : 'CollectionPage',
    url,
    name: title,
    description,
    inLanguage: language,
    isPartOf: site,
    ...(Array.isArray(data)
      ? {
          mainEntity: {
            '@type': 'ItemList',
            itemListElement: data.map(({ name, slug }, i) => ({
              '@type': 'ListItem',
              position: i + 1,
              name,
              url: siteOrigin + companyPath(slug),
            })),
          },
        }
      : {
          about: { '@type': 'Organization', name: data.name, url: `https://${data.domain}` },
          mentions: data.tech.map(name => ({ '@type': 'Thing', name })),
          citation: data.sources.map(s => ({ '@type': 'CreativeWork', url: s.url, name: s.title })),
        }),
  }
  const properties = {
    'og:type': 'website',
    'og:site_name': site.name,
    'og:url': url,
    'og:title': title,
    'og:description': description,
    'og:image': siteOrigin + '/techstack.png',
    'og:image:alt': t('companyStacks') + ' | TechStack',
    'og:image:type': 'image/png',
  }
  const names = { description, 'twitter:card': 'summary_large_image' }
  return { title, url, names, properties, schema }
}
