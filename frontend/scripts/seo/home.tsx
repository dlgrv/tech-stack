import i18n, { type ParseKeys } from 'i18next'
import { ArrowUpRight, Bookmark, User } from 'lucide-react'
import { renderToStaticMarkup } from 'react-dom/server'
import { I18nextProvider, useTranslation } from 'react-i18next'

import { CatalogControls, HeaderControls } from '../../src/app/catalog-controls'
import { TileRow, visibleTech } from '../../src/app/catalog-tiles'
import { eagerCards, Logo } from '../../src/app/labels'
import { LanguageProvider } from '../../src/app/language'
import { companyPath } from '../../src/app/metadata'
import { languages } from '../../src/i18n'
import type { Company } from '../../src/lib/api/generated/catalog'
import { ActionMenu, SearchField } from '../../src/ui'

export { visibleTech }

type PreviewProps = { slot: 'header' | 'search' | 'toolbar' }
type DirectoryCompany = Pick<Company, 'slug' | 'name' | 'domain' | 'industry' | 'tech' | 'sources'>
const noop = () => {}
function Controls({ slot }: PreviewProps) {
  const { t } = useTranslation('catalog')
  if (slot === 'header')
    return (
      <HeaderControls section="companies" changeSection={noop} onlySaved={false} savedCount={0} showSaved={noop}>
        <ActionMenu label="" icon={<User />} heading={null} actions={[]} />
      </HeaderControls>
    )
  if (slot === 'search')
    return <SearchField label={t('search')} placeholder={t('searchPlaceholder')} value="" onValueChange={noop} />
  return (
    <CatalogControls
      showCompanies
      disabled
      filterCount={0}
      openFilters={noop}
      companySort="cap"
      setCompanySort={noop}
      technologySort="companies"
      setTechnologySort={noop}
      layout="grid"
      setLayout={noop}
    />
  )
}

const locales = languages.map(lang => i18n.cloneInstance({ lng: lang, initAsync: false }))
function Preview({ slot }: PreviewProps) {
  return locales.map(locale => (
    <div key={locale.language} className="preview-controls" lang={locale.language} inert>
      <I18nextProvider i18n={locale}>
        <LanguageProvider>
          <Controls slot={slot} />
        </LanguageProvider>
      </I18nextProvider>
    </div>
  ))
}

function label(key: ParseKeys<'catalog'>, count?: number) {
  return locales.map(locale => (
    <span key={locale.language} className="preview-label" lang={locale.language}>
      {locale.t(key, { ns: 'catalog', count })}
    </span>
  ))
}

function Card({
  company: { name, domain, industry, tech, sources, slug },
  lazy,
}: {
  company: DirectoryCompany
  lazy: boolean
}) {
  return (
    <li>
      <a className="ui-card card" href={companyPath(slug)}>
        <div className="identity">
          <div className="brandmark">
            <Logo name={name} lazy={lazy} />
          </div>
          <div>
            <h3>{name}</h3>
            <span className="domain">{domain}</span>
          </div>
        </div>
        <span className="save ui-action ui-icon" data-size="md" aria-hidden>
          <Bookmark />
        </span>
        <TileRow tech={tech}>
          {item => (
            <span className="tile" key={item} title={item}>
              <Logo name={item} alt={item} lazy={lazy} />
            </span>
          )}
        </TileRow>
        <div className="cardfoot">
          {label('technologyCount', tech.length)}
          <ArrowUpRight size="var(--icon-lg)" />
        </div>
        <span className="directory-detail">
          {industry} · {tech.slice(0, visibleTech).join(' · ')} · {label('sourceCount', sources.length)}
        </span>
      </a>
    </li>
  )
}

export function homeContent(companies: readonly DirectoryCompany[]) {
  return renderToStaticMarkup(
    <div className="directory">
      <header className="wrap top">
        <div>
          <a className="wordmark" href="/">
            <Logo name="TechStack" />
            TechStack
          </a>
        </div>
        <Preview slot="header" />
      </header>
      <main className="wrap">
        <section className="hero">
          <div className="intro">
            <h1>{label('companyStacks')}</h1>
            <p>{label('companiesIntro')}</p>
            <div className="search">
              <Preview slot="search" />
            </div>
          </div>
        </section>
        <div className="toolbar">
          <h2>
            {label('allCompanies')} <small>{companies.length}</small>
          </h2>
          <Preview slot="toolbar" />
        </div>
        <ul className="cards grid">
          {companies.map((company, i) => (
            <Card key={company.slug} company={company} lazy={i >= eagerCards} />
          ))}
        </ul>
      </main>
    </div>,
  )
}
