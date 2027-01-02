import { ArrowUpRight, Bookmark, Search } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { navigate, usePathname } from 'wouter/use-browser-location'

import { type CompanySummary, useListCompanies } from '../lib/api/generated/catalog'
import { Button, Counter, Link, Modal, SearchField, StableLabel, Toaster } from '../ui'
import { AccountMenu, LoginPage } from './account'
import { retryAuth, useAuth } from './auth'
import { useBookmarks } from './bookmarks'
import { indexCatalog } from './catalog'
import { CatalogCards, CompanyCard, TechnologyCard, useCatalogTransition } from './catalog-cards'
import { CatalogControls, HeaderControls } from './catalog-controls'
import { RequestState, useBookmarkAction } from './catalog-feedback'
import { ActiveFilters, CategoryBar, FilterDialog } from './catalog-filters'
import { useCatalogNavigation } from './catalog-navigation'
import { companyResults, type CompanySort, technologyResults, type TechnologySort } from './catalog-results'
import { eagerCards, Logo } from './labels'
import { useLanguage } from './language'
import { marketCapDate } from './market-cap'
import { usePageHead } from './page-head'
import { Profile } from './profile'
import { closeProfile, useProfileSlug } from './profile-route'
import { catalogQuery } from './queries'
import { staticCompanyCount, StaticContent } from './static-content'
import { localName } from './text'

declare const __COMPANY_PRODUCTS__: [string, string[]][]
const companyProducts = new Map(__COMPANY_PRODUCTS__)
const emptyCatalog: CompanySummary[] = []

function AboutDialog({ close }: { close: () => void }) {
  const { t: text } = useTranslation('catalog')
  const lang = useLanguage()
  return (
    <Modal label={text('aboutTitle')} readingLabel={text('aboutData')} close={close}>
      <h2>{text('aboutTitle')}</h2>
      <div className="prose">
        <p>{text('aboutIntro')}</p>
        <h3>{text('sourceHeading')}</h3>
        <p>{text('sourceDetails')}</p>
        <h3>{text('stackHeading')}</h3>
        <p>{text('stackDetails')}</p>
        <h3>{text('marketCap')}</h3>
        <p>
          {text('marketCapDetails', {
            date: new Date(marketCapDate).toLocaleDateString(lang, { dateStyle: 'long', timeZone: 'UTC' }),
          })}
        </p>
        <p>{text('guestHint')}</p>
      </div>
    </Modal>
  )
}

function EmptyResults({
  onlySaved,
  noBookmarks,
  reset,
}: {
  onlySaved: boolean
  noBookmarks: boolean
  reset: () => void
}) {
  const { t: text } = useTranslation('catalog')
  return (
    <div className="empty">
      {noBookmarks ? (
        <>
          <Bookmark />
          <h3>{text('noBookmarks')}</h3>
          <p>{text('bookmarkHint')}</p>
        </>
      ) : (
        <>
          <Search />
          <h3>{text('noMatches')}</h3>
          <p>{text('searchHint')}</p>
        </>
      )}
      <Button onClick={reset}>{onlySaved ? text('browse') : text('reset')}</Button>
    </div>
  )
}

export function CatalogPage() {
  const lang = useLanguage()
  const { t: text } = useTranslation('catalog')
  const { t: accountT } = useTranslation('account')
  const path = usePathname()
  const login = path === '/login' || path === '/login/' || path === '/login.html' || path === '/login/index.html'
  const { data, error, refetch, isPaused } = useListCompanies({ query: { ...catalogQuery, enabled: !login } })
  const pending = !login && !data && !error && !isPaused
  const companies = data ?? emptyCatalog
  const index = useMemo(() => indexCatalog(companies), [companies])
  const { technologies, categories, countSources } = index
  const { auth, account } = useAuth()
  const { isSaved, setSaved, isPending, loading, error: syncError, retry } = useBookmarks(data, account, auth)
  const unavailable = auth.status === 'error' || syncError
  const savingDisabled = loading || unavailable || auth.status === 'loading'
  const toggleSave = useBookmarkAction(account, auth.status, setSaved)
  useEffect(() => {
    if (login && auth.status === 'signed-in') navigate('/', { replace: true })
  }, [login, auth.status])
  const [companySort, setCompanySort] = useState<CompanySort>('cap')
  const [technologySort, setTechnologySort] = useState<TechnologySort>('companies')
  const slug = useProfileSlug()
  usePageHead(login ? 'login' : slug === null ? data : undefined, slug === null ? '/' : undefined)
  const {
    section,
    changeSection,
    layout,
    setLayout,
    onlySaved,
    showSaved,
    query,
    setQuery,
    filters,
    toggleFilter,
    clearFilters,
    category,
    setCategory,
    menu,
    setMenu,
    reset,
    select,
    catalog,
    filterButton,
  } = useCatalogNavigation(slug, data && categories)
  const CatalogHeading = slug === null ? 'h1' : 'div'
  const showCompanies = section === 'companies'
  const showSnapshot =
    !data &&
    staticCompanyCount > 0 &&
    path === '/' &&
    slug === null &&
    showCompanies &&
    !onlySaved &&
    !query &&
    !filters.length &&
    layout === 'grid' &&
    companySort === 'cap'
  const placeholders = useCatalogTransition(pending && !showSnapshot, section, catalog)
  if (login) return <LoginPage auth={auth} />
  const results = showCompanies
    ? companyResults(companies, {
        query,
        filters,
        onlySaved,
        isSaved,
        companyProducts,
        sort: companySort,
      })
    : []
  const techResults = showCompanies ? [] : technologyResults(index, { query, category, sort: technologySort })
  const count = showCompanies ? results.length : techResults.length
  const allTitle = showCompanies ? text('allCompanies') : text('allTechnologies')
  const title = category ? (
    localName(category, lang)
  ) : onlySaved ? (
    text('savedCompanies')
  ) : (
    <StableLabel reserve={allTitle}>{query.trim() || filters.length ? text('results') : allTitle}</StableLabel>
  )
  const savedCount = companies.filter(isSaved).length
  const savedHint = account === null ? text('localBookmarks') : text('accountBookmarks')
  return (
    <>
      <header>
        <div className="wrap top">
          <div>
            <Link href="/" className="wordmark">
              <Logo name="TechStack" />
              TechStack
            </Link>
          </div>
          <HeaderControls
            section={section}
            changeSection={changeSection}
            onlySaved={onlySaved}
            savedCount={savedCount}
            showSaved={showSaved}
          >
            <AccountMenu auth={auth} showSaved={() => showSaved(true)} />
          </HeaderControls>
        </div>
      </header>
      <main className="wrap">
        <section className="hero">
          <div className="intro">
            <CatalogHeading className="catalog-heading">
              {onlySaved ? text('savedStacks') : showCompanies ? text('companyStacks') : text('exploreTechnologies')}
            </CatalogHeading>
            <p>{onlySaved ? savedHint : showCompanies ? text('companiesIntro') : text('technologiesIntro')}</p>
            <div className="search">
              <SearchField
                shortcut
                label={text('search')}
                placeholder={text('searchPlaceholder')}
                value={query}
                onValueChange={setQuery}
              />
            </div>
          </div>
        </section>
        <section ref={catalog} className="catalog" aria-label={text('directoryResults')}>
          <div className="toolbar">
            <h2 aria-live="polite" aria-atomic="true">
              {title} {showSnapshot && <small>{staticCompanyCount}</small>}
              {data && (
                <small>
                  <StableLabel reserve={String(showCompanies ? companies.length : technologies.length)}>
                    <Counter value={count} follow />
                  </StableLabel>
                </small>
              )}
            </h2>
            <CatalogControls
              showCompanies={showCompanies}
              filterButton={filterButton}
              disabled={!companies.length}
              filterCount={filters.length}
              openFilters={() => setMenu('filters')}
              companySort={companySort}
              setCompanySort={setCompanySort}
              technologySort={technologySort}
              setTechnologySort={setTechnologySort}
              layout={layout}
              setLayout={setLayout}
            />
          </div>
          {!showCompanies && (
            <CategoryBar
              categories={categories}
              category={category}
              setCategory={setCategory}
              loading={pending && placeholders}
            />
          )}
          {filters.length > 0 && (
            <ActiveFilters
              filters={filters}
              toggleFilter={toggleFilter}
              clearFilters={clearFilters}
              filterButton={filterButton}
            />
          )}
          {unavailable && (
            <RequestState
              message={auth.message ? accountT(auth.message) : text('syncError')}
              retry={auth.status === 'error' ? retryAuth : retry}
            />
          )}
          {onlySaved && loading && !unavailable && <RequestState message={text('bookmarksLoading')} />}
          {showSnapshot ? (
            <StaticContent pending={pending} />
          ) : (
            <CatalogCards
              key={section}
              companies={showCompanies}
              layout={layout}
              pending={pending}
              placeholders={placeholders}
              count={count}
            >
              {showCompanies
                ? results.map((c, i) => (
                    <CompanyCard
                      key={c.slug}
                      company={c}
                      lazy={i >= eagerCards}
                      select={select}
                      saved={isSaved(c)}
                      disabled={savingDisabled}
                      pending={isPending(c)}
                      toggle={toggleSave}
                      index={index}
                      query={query}
                      filters={filters}
                    />
                  ))
                : techResults.map(({ name, users }, i) => (
                    <TechnologyCard
                      key={name}
                      name={name}
                      lazy={i >= eagerCards}
                      category={category}
                      countLabel={text('companyCount', { count: users.length })}
                      select={select}
                    />
                  ))}
            </CatalogCards>
          )}
          {!data && error && <RequestState message={text('catalogError')} retry={() => void refetch()} />}
          {!data && !error && isPaused && <RequestState message={text('offline')} />}
          {data && !companies.length && <RequestState message={text('noCompanies')} />}
          {!!companies.length && !count && !(onlySaved && savingDisabled) && (
            <EmptyResults onlySaved={onlySaved} noBookmarks={onlySaved && !savedCount} reset={reset} />
          )}
        </section>
      </main>
      <footer className="wrap">
        {data && (
          <span>
            {text('companyCount', { count: companies.length })} ·{' '}
            {text('technologyCount', { count: technologies.length })} · {text('sourceCount', { count: countSources })}
          </span>
        )}
        <Button variant="plain" onClick={() => setMenu('about')}>
          {text('aboutData')} <ArrowUpRight size="var(--icon-link)" />
        </Button>
      </footer>
      <Toaster className="notices" />
      {slug !== null && (
        <Profile
          key={slug}
          slug={slug}
          isSaved={isSaved}
          disabled={savingDisabled}
          pending={isPending({ slug })}
          toggle={toggleSave}
          select={t => {
            closeProfile()
            select(t)
          }}
        />
      )}
      {slug === null && menu === 'about' && <AboutDialog close={() => setMenu(null)} />}
      {slug === null && menu === 'filters' && (
        <FilterDialog
          index={index}
          filters={filters}
          toggleFilter={toggleFilter}
          clearFilters={clearFilters}
          count={count}
          total={companies.length}
          close={() => setMenu(null)}
        />
      )}
    </>
  )
}
