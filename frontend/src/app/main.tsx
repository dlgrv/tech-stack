import '@fontsource-variable/inter'
import './style.css'
import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import {
  ActionCard, Button, Chip, ChoiceMenu, Counter, IconButton, Link, Modal, Popover, PopoverButton,
  PopoverClose, PopoverContent, PopoverDescription, PopoverTitle, ReadOnlyField, SearchField,
  StableLabel, Tabs, ThemeMenu, Toaster, toast, uiMetrics,
} from '../ui'
import { QueryClient, QueryClientProvider, useQueryClient } from '@tanstack/react-query'
import { createRoot } from 'react-dom/client'
import { ArrowDownUp, ArrowUpRight, Bookmark, Building2, ChevronRight, ExternalLink, Layers, LayoutGrid, Link2, List, Search, SlidersHorizontal } from 'lucide-react'
import { getGetCompanyQueryOptions, useGetCompany, useListCompanies, type Company, type CompanySummary } from '../lib/api/generated/catalog'
import { indexCatalog, matches, type CatalogIndex } from './catalog'
import { byMarketCap, marketCapDate } from './market-cap'
import { CategoryLabel, knownCategories, Logo } from './labels'
import { ProfileStack } from './profile-stack'
import { navigate, usePathname } from 'wouter/use-browser-location'
import { AccountMenu, LoginPage } from './account'
import { useAuth, retryAuth } from './auth'
import { useBookmarks, type BookmarkTarget } from './bookmarks'
import { companyPath } from './metadata'
import { usePageHead } from './page-head'
import { hasStaticCatalog, StaticContent } from './static-content'
import { closeProfile, useProfileSlug } from './profile-route'
import { catalogQuery, profileQuery } from './queries'
import { LanguageMenu, LanguageProvider, useLanguage } from './language'
import { useTranslation } from 'react-i18next'
import { localName } from './text'
import { languages } from '../i18n'

type NoticeKey = 'linkCopied' | 'bookmarkAdded' | 'bookmarkRemoved' | 'updateError'

function Notice({ message, company }: { message: NoticeKey, company?: string }) {
  const { t } = useTranslation('catalog')
  return t(message, { company })
}

function notify(message: NoticeKey, company?: string) {
  toast.success(<Notice message={message} company={company} />, { id: 'catalog-action', duration: uiMetrics.noticeDuration })
}

type BookmarkAction = { saved: boolean, disabled: boolean, toggle: (company: BookmarkTarget) => void }

function RequestState({ message, retry }: { message: string, retry?: () => void }) {
  const { t: text } = useTranslation('catalog')
  return <div className="empty">
    <p role={retry ? 'alert' : 'status'}>{message}</p>
    {retry && <Button onClick={retry}>{text('retry')}</Button>}
  </div>
}

type TechSelection = { select: (name: string) => void }

function Profile({ slug, isSaved, disabled, toggle, select }: TechSelection & {
  slug: string, isSaved: (company: BookmarkTarget) => boolean, disabled: boolean, toggle: BookmarkAction['toggle']
}) {
  const { t: text } = useTranslation('catalog')
  const query = profileQuery(slug)
  const { data, error, isPaused, refetch } = useGetCompany(slug, { query: {
    ...query,
    retryOnMount: ({ state }) => Date.now() - state.errorUpdatedAt >= 1000,
  } })
  const missing = !query.enabled || error?.status === 404 || error?.status === 400
  usePageHead(missing ? 'notFound' : data, companyPath(slug))
  return <Modal label={data && !missing ? text('profileTitle', { company: data.name }) : text('profile')} close={closeProfile}>
    <div className="company-profile">
      {(missing || !data) && <LanguageMenu />}
      {missing ? <RequestState message={text('notFound')} />
        : data ? <ProfileDetails company={data} saved={isSaved(data)} disabled={disabled} toggle={toggle} select={select} />
        : error ? <RequestState message={text('profileError')} retry={() => refetch()} />
        : <RequestState message={isPaused ? text('offline') : text('profileLoading')} />}
      {!missing && !data && <StaticContent slug={slug} />}
    </div>
  </Modal>
}

function ProfileDetails({ company, toggle, saved, disabled, select }: TechSelection & BookmarkAction & { company: Company }) {
  const { t: text } = useTranslation('catalog')
  const [manualLink, setManualLink] = useState('')
  const copy = async () => {
    const url = new URL(companyPath(company.slug), location.origin).href
    try {
      await navigator.clipboard.writeText(url)
      setManualLink('')
      notify('linkCopied')
    } catch { setManualLink(url) }
  }
  return <>
    <div className="profile-heading">
      <div className="identity"><div className="brandmark"><Logo name={company.name} /></div><div><h1>{text('profileTitle', { company: company.name })}</h1><Link className="domain" href={`https://${company.domain}`} external>{company.domain} <ExternalLink size="var(--icon-xs)" /></Link></div></div>
      <div className="actions">
        <LanguageMenu />
        <Button size="sm" icon={<Bookmark fill={saved ? 'currentColor' : 'none'} />} disabled={disabled} onClick={() => toggle(company)}>
          <StableLabel reserve={[text('save'), text('saveState')]}>{saved ? text('saveState') : text('save')}</StableLabel>
        </Button>
        <Button size="sm" icon={<Link2 />} aria-label={text('copyLink')} title={text('copyLink')} onClick={copy}>
          <span className="copy-label">{text('copyLink')}</span>
        </Button>
      </div>
    </div>
    {manualLink && <ReadOnlyField className="manual-link" label={text('copyManually')} value={manualLink} />}
    <ProfileStack company={company} select={select} />
  </>
}

function FilterChoices({ filters, toggleFilter, index }: { filters: string[], toggleFilter: (name: string) => void, index: CatalogIndex }) {
  const { t: text } = useTranslation('catalog')
  const [filterQuery, setFilterQuery] = useState('')
  const choices = index.technologies.filter(t => matches(t, filterQuery))
  return <>
    <SearchField className="find" variant="plain" label={text('findTechnology')} value={filterQuery} onValueChange={setFilterQuery} />
    <div className="tags choices">
      {choices.map(t => <Chip key={t} selected={filters.includes(t)} onClick={() => toggleFilter(t)}>
        <Logo name={t} />{t}
      </Chip>)}
      {!choices.length && <p>{text('noTechnology')}</p>}
    </div>
  </>
}

const TechTile = memo(function TechTile({ company, name, matched, select, index }: TechSelection & { company: CompanySummary, name: string, matched: boolean, index: CatalogIndex }) {
  const { t: text } = useTranslation('catalog')
  const lang = useLanguage()
  const { categories, usersByTech } = index
  const roles = categories.filter(role => company.groups[role]?.includes(name))
  const users = usersByTech.get(name) ?? []
  return <Popover openOnHover delay={uiMetrics.previewOpenDelay} closeDelay={uiMetrics.previewCloseDelay}>
    <PopoverButton className="tile" data-match={matched} aria-label={text('atCompany', { name, company: company.name })}>
      <Logo name={name} />
    </PopoverButton>
    <PopoverContent className="tech-preview">
      <div className="preview-heading">
        <Logo name={name} />
        <div><PopoverTitle>{name}</PopoverTitle><span>{roles.map(role => localName(role, lang)).join(' · ')}</span></div>
      </div>
      <PopoverDescription>{text(users.length > 3 ? 'usedByMore' : 'usedBy', {
        companies: users.slice(0, 3).map(c => c.name).join(', '), count: users.length - 3,
      })}</PopoverDescription>
      <PopoverClose onClick={() => select(name)}>{text('exploreTechnology')} <ArrowUpRight /></PopoverClose>
    </PopoverContent>
  </Popover>
})

const Card = memo(function Card({ company, saved, disabled, toggle, index, query, filters, select }: TechSelection & BookmarkAction & {
  company: CompanySummary, index: CatalogIndex, query: string, filters: string[]
}) {
  const { t: text } = useTranslation('catalog')
  const client = useQueryClient()
  const prefetch = () => client.prefetchQuery(getGetCompanyQueryOptions(company.slug, { query: profileQuery(company.slug) }))
  const highlighted = (t: string) => filters.includes(t) || (query.trim() && matches(t, query))
  const tech = [...company.tech].sort((a, b) => Number(!!highlighted(b)) - Number(!!highlighted(a)))
  const identity = <div className="identity"><div className="brandmark"><Logo name={company.name} /></div><div><h3>{company.name}</h3><span className="domain">{company.domain}</span></div></div>
  return <ActionCard className="card" href={companyPath(company.slug)} state={{ fromCatalog: true }} onIntent={prefetch} identity={identity} label={text('viewStack', { company: company.name })}>
    <IconButton className="save" label={text('saveCompany', { company: company.name })} aria-pressed={saved} disabled={disabled} onClick={() => toggle(company)}>
      <Bookmark fill={saved ? 'currentColor' : 'none'} />
    </IconButton>
    <div className="icons">
      {tech.slice(0, 5).map(name => <TechTile index={index} key={name} name={name} company={company} matched={!!highlighted(name)} select={select} />)}
      {tech.length > 5 && <span className="tile more">+{tech.length - 5}</span>}
    </div>
    <div className="cardfoot"><span>{text('technologyCount', { count: tech.length })}</span><ArrowUpRight size="var(--icon-lg)" /></div>
  </ActionCard>
})

// Never delay real results. Only keep the placeholders for a crossfade if they were visible.
function useCatalogTransition(pending: boolean) {
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    if (pending === visible) return
    const timer = window.setTimeout(() => setVisible(pending), pending ? 150 : 220)
    return () => window.clearTimeout(timer)
  }, [pending, visible])
  return visible
}

function CatalogSkeletons({ companies, count = 15 }: { companies: boolean, count?: number }) {
  const title = companies ? <h3 className="skeleton-line" /> : <strong className="skeleton-line" />
  const labels = <div>{title}<span className="domain skeleton-line" /></div>
  const logo = <span className="brandmark" />
  return Array.from({ length: Math.min(15, count) }, (_, i) => companies
    ? <div key={i} className="ui-card card skeleton" aria-hidden="true">
        <div className="stretched"><div className="identity">{logo}{labels}</div></div>
        <div className="icons">{Array.from({ length: 6 }, (_, j) => <span key={j} className="tile" />)}</div>
        <div className="cardfoot"><span className="skeleton-line" /><span className="skeleton-icon" /></div>
      </div>
    : <div key={i} className="ui-card card techcard skeleton" aria-hidden="true">{logo}{labels}</div>)
}

declare const __COMPANY_PRODUCTS__: [string, string[]][]
const companyProducts = new Map(__COMPANY_PRODUCTS__)
const emptyCatalog: CompanySummary[] = []

function App() {
  const lang = useLanguage()
  const { t: text } = useTranslation('catalog')
  const { t: accountT } = useTranslation('account')
  const options = [
    { value: 'companies', label: text('companies'), icon: <Building2 /> },
    { value: 'technologies', label: text('technologies'), icon: <Layers /> }
  ] as const
  const layouts = [
    { value: 'grid', label: '', 'aria-label': text('gridView'), icon: <LayoutGrid /> },
    { value: 'list', label: '', 'aria-label': text('listView'), icon: <List /> }
  ] as const
  const byName = { value: 'name', label: text('byName') } as const
  const companySorts = [
    { value: 'cap', label: text('marketCap') },
    { value: 'featured', label: text('featured') },
    byName,
    { value: 'technologies', label: text('mostTechnologies') },
  ] as const
  const technologySorts = [{ value: 'companies', label: text('mostCompanies') }, byName] as const

  const path = usePathname()
  const login = path === '/login' || path === '/login/' || path === '/login.html' || path === '/login/index.html'
  const { data, error, refetch, isPaused } = useListCompanies({ query: { ...catalogQuery, enabled: !login } })
  const pending = !login && !data && !error && !isPaused
  const placeholders = useCatalogTransition(pending)
  const companies = data ?? emptyCatalog
  const index = useMemo(() => indexCatalog(companies), [companies])
  const { technologies, categories, usersByTech, countSources } = index
  const [section, setSection] = useState<'companies' | 'technologies'>('companies')
  const [layout, setLayout] = useState<'grid' | 'list'>('grid')
  const { auth, account } = useAuth()
  const { isSaved, toggle, isPending, loading, error: syncError, retry } = useBookmarks(data, account)
  const unavailable = auth.status === 'error' || syncError
  const savingDisabled = loading || unavailable || auth.status === 'loading'
  useEffect(() => {
    if (login && auth.status === 'signed-in') navigate('/', { replace: true })
  }, [login, auth.status])
  const [onlySaved, setOnlySaved] = useState(false)
  const [query, setQuery] = useState('')
  const [companySort, setCompanySort] = useState<typeof companySorts[number]['value']>('cap')
  const [technologySort, setTechnologySort] = useState<typeof technologySorts[number]['value']>('companies')
  const [filters, setFilters] = useState<string[]>([])
  const [menu, setMenu] = useState<'about' | 'filters' | null>(null)
  const slug = useProfileSlug()
  usePageHead(login ? 'login' : slug === null ? data : undefined, slug === null ? '/' : undefined)
  const CatalogHeading = slug === null ? 'h1' : 'div'
  const showCompanies = section === 'companies'
  const [category, setCategory] = useState<string | null>(null)
  const categoryBar = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const bar = categoryBar.current
    const active = bar?.querySelector('[aria-pressed=true]')
    if (!bar || !active) return
    const item = active.getBoundingClientRect(), viewport = bar.getBoundingClientRect()
    if (item.left < viewport.left || item.right > viewport.right) {
      bar.scrollLeft += (item.left + item.right - viewport.left - viewport.right) / 2
    }
  }, [lang, category, categories, showCompanies])
  const [scope, setScope] = useState<{ tech: string, category: string } | null>(null)
  const clearFilters = useCallback(() => { setFilters([]); setScope(null) }, [])
  const reset = useCallback(() => {
    setQuery(''); clearFilters(); setCategory(null); setOnlySaved(false); setMenu(null)
  }, [clearFilters])
  const changeSection = useCallback((view: typeof section) => { setSection(view); reset() }, [reset])
  const toggleSave = useCallback(async (company: BookmarkTarget) => {
    try {
      const added = await toggle(company)
      notify(added ? 'bookmarkAdded' : 'bookmarkRemoved', company.name)
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return
      toast.error(<Notice message="updateError" />, { id: 'catalog-action' })
    }
  }, [toggle])
  useEffect(() => {
    if (slug !== null) setMenu(null)
  }, [slug])
  const catalog = useRef<HTMLElement>(null)
  const filterButton = useRef<HTMLButtonElement>(null)
  const revealResults = useRef(false)
  useLayoutEffect(() => {
    if (!revealResults.current || slug !== null) return
    const frame = requestAnimationFrame(() => {
      revealResults.current = false
      filterButton.current?.focus({ preventScroll: true })
      catalog.current?.scrollIntoView({ block: 'start' })
    })
    return () => cancelAnimationFrame(frame)
  }, [filters, slug])
  const select = useCallback((t: string, role?: string | null) => {
    revealResults.current = true
    changeSection('companies')
    setFilters([t])
    if (role) setScope({ tech: t, category: role })
  }, [changeSection])
  const toggleFilter = (t: string) => {
    if (scope?.tech === t) setScope(null)
    setFilters(filters.includes(t) ? filters.filter(v => v !== t) : [...filters, t])
  }
  if (login) return <LoginPage auth={auth} />
  const results = !showCompanies ? [] : companies.filter(c => (!onlySaved || isSaved(c)) &&
    (!scope || c.groups[scope.category]?.includes(scope.tech)) &&
    filters.every(t => c.tech.includes(t)) &&
    (!query || [c.name, c.domain, c.industry, ...languages.map(locale => localName(c.industry, locale)),
      ...(companyProducts.get(c.slug) ?? []), ...c.tech].some(v => matches(v, query))))
  if (companySort === 'cap') results.sort(byMarketCap)
  if (companySort === 'name') results.sort((a, b) => a.name.localeCompare(b.name))
  if (companySort === 'technologies') results.sort((a, b) => b.tech.length - a.tech.length)
  const techResults = showCompanies ? [] : technologies.map(t => ({
    name: t, users: (usersByTech.get(t) ?? []).filter(c => !category || c.groups[category]?.includes(t))
  })).filter(t => t.users.length && (matches(t.name, query) || t.users.some(c => matches(c.name, query))))
  if (technologySort === 'companies') techResults.sort((a, b) => b.users.length - a.users.length)
  const count = showCompanies ? results.length : techResults.length
  const revealing = placeholders && count > 0
  const showSnapshot = !data && !pending && hasStaticCatalog && slug === null && showCompanies && !onlySaved && !query && !filters.length
  const allTitle = showCompanies ? text('allCompanies') : text('allTechnologies')
  const title = category ? localName(category, lang) : onlySaved ? text('savedCompanies') :
    <StableLabel reserve={allTitle}>{query.trim() || filters.length ? text('results') : allTitle}</StableLabel>
  const sortProps = { className: 'sortbutton', label: text('sort'), compactIcon: <ArrowDownUp /> }
  const savedCount = companies.filter(isSaved).length
  const savedHint = account === null ? text('localBookmarks') : text('accountBookmarks')
  const savedLabel = savedCount ? text('savedCount', { count: savedCount }) : text('saved')
  return <>
    <header><div className="wrap top">
      <Link href="/" className="wordmark"><Logo name="TechStack" />TechStack</Link>
      <Tabs className="navtabs" aria-label={text('directory')} options={options} value={onlySaved ? null : section} onValueChange={changeSection} />
      <div className="tools">
        <Button className="saved" variant={onlySaved ? 'primary' : 'glass'} collapse="narrow"
          aria-label={savedLabel} aria-pressed={onlySaved} icon={<Bookmark fill={onlySaved ? 'currentColor' : 'none'} />}
          onClick={() => { changeSection('companies'); setOnlySaved(!onlySaved) }}>
          <StableLabel reserve={text('savedCount', { count: 0 })}>{savedLabel}</StableLabel>
        </Button>
        <Link external variant="glass-icon" href="https://github.com/dlgrv/tech-stack" aria-label={text('repository')} title={text('viewRepository')}>
          <Logo name="GitHub" />
        </Link>
        <LanguageMenu />
        <ThemeMenu />
        <AccountMenu auth={auth} showSaved={() => { changeSection('companies'); setOnlySaved(true) }} />
      </div>
    </div></header>
    <main className="wrap">
      <section className="hero">
        <div className="intro">
          <CatalogHeading className="catalog-heading">{onlySaved ? text('savedStacks') : showCompanies ? text('companyStacks') : text('exploreTechnologies')}</CatalogHeading>
          <p>{onlySaved ? savedHint : showCompanies ? text('companiesIntro') : text('technologiesIntro')}</p>
          <div className="search">
            <SearchField shortcut label={text('search')} placeholder={text('searchPlaceholder')}
              value={query} onValueChange={setQuery} />
          </div>
        </div>
      </section>
      <section ref={catalog} className="catalog" aria-label={text('directoryResults')}>
        <div className="toolbar"><h2 aria-live="polite">{title} {data && <small><StableLabel reserve={String(showCompanies ? companies.length : technologies.length)}><Counter value={count} follow /></StableLabel></small>}</h2>
          <div className="controls">
            {showCompanies && <Button ref={filterButton} disabled={!companies.length} className="filterbutton" collapse="phone" aria-label={text('filters')} icon={<SlidersHorizontal />} onClick={() => setMenu('filters')}>
              <StableLabel reserve={text('filterCount', { count: 0 })}>
                {filters.length ? text('filterCount', { count: filters.length }) : text('filters')}
              </StableLabel>
            </Button>}
            {showCompanies
              ? <ChoiceMenu {...sortProps} options={companySorts} value={companySort} onChange={setCompanySort} />
              : <ChoiceMenu {...sortProps} options={technologySorts} value={technologySort} onChange={setTechnologySort} />}
            <Tabs className="layouttabs" aria-label={text('layout')} value={layout} onValueChange={setLayout} options={layouts} />
          </div>
        </div>
        {!showCompanies && <div ref={categoryBar} className="category-bar" role="group" aria-label={text('filterCategory')}>
          <Chip variant="category" selected={!category} onClick={() => setCategory(null)}>{text('all')}</Chip>
          {pending && placeholders && knownCategories.map(name => <span key={name} className="ui-chip category-skeleton" data-variant="category" aria-hidden="true"><CategoryLabel name={name} /></span>)}
          {categories.map(name => <Chip key={name} variant="category" selected={category === name} onClick={() => setCategory(category === name ? null : name)}><CategoryLabel name={name} /></Chip>)}
        </div>}
        {filters.length > 0 && <div className="chips tags">
          {filters.map(t => <Chip key={t} variant="remove" aria-label={text('removeFilter', { tech: t })} onClick={() => toggleFilter(t)}>
            <Logo name={t} />{t}{scope?.tech === t && ` · ${localName(scope.category, lang)}`}
          </Chip>)}
          <Button variant="ghost" onClick={clearFilters}>{text('clear')}</Button>
        </div>}
        {unavailable && <RequestState message={auth.message ? accountT(auth.message) : text('syncError')} retry={auth.status === 'error' ? retryAuth : retry} />}
        {onlySaved && loading && !unavailable && <RequestState message={text('bookmarksLoading')} />}
        <div className={`cards ${layout}`} key={section} aria-busy={pending} aria-label={pending ? text('catalogLoading') : undefined}
          data-loading={pending ? (placeholders ? 'shimmer' : 'waiting') : revealing ? 'reveal' : undefined} role="group">
          {pending && <CatalogSkeletons companies={showCompanies} />}
          {showCompanies ? results.map(c => <Card key={c.slug} company={c} select={select} saved={isSaved(c)} disabled={savingDisabled || isPending(c)} toggle={toggleSave} index={index} query={query} filters={filters} />) : techResults.map(({ name, users }) => <ActionCard className="techcard card" key={name} onClick={() => select(name, category)}>
            <span className="brandmark"><Logo name={name} /></span><span><strong>{name}</strong><span className="domain">{text('companyCount', { count: users.length })}</span></span><ChevronRight size="var(--icon-trailing)" /></ActionCard>)}
          {revealing && <div className={`cards ${layout} skeleton-overlay`} aria-hidden="true">
            <CatalogSkeletons companies={showCompanies} count={count} />
          </div>}
        </div>
        {!data && error && <RequestState message={text('catalogError')} retry={() => refetch()} />}
        {!data && !error && isPaused && <RequestState message={text('offline')} />}
        {showSnapshot && <StaticContent />}
        {data && !companies.length && <RequestState message={text('noCompanies')} />}
        {!!companies.length && !count && !(onlySaved && savingDisabled) && <div className="empty">{onlySaved && !savedCount ? <><Bookmark /><h3>{text('noBookmarks')}</h3><p>{text('bookmarkHint')}</p></> : <><Search /><h3>{text('noMatches')}</h3><p>{text('searchHint')}</p></>}<Button onClick={reset}>{onlySaved ? text('browse') : text('reset')}</Button></div>}
      </section>
    </main>
    <footer className="wrap">{data && <span>{text('companyCount', { count: companies.length })} · {text('technologyCount', { count: technologies.length })} · {text('sourceCount', { count: countSources })}</span>}<Button variant="plain" onClick={() => setMenu('about')}>{text('aboutData')} <ArrowUpRight size="var(--icon-link)" /></Button></footer>
    <Toaster className="notices" />
    {slug !== null && <Profile key={slug} slug={slug} isSaved={isSaved} disabled={savingDisabled || isPending({ slug })} toggle={toggleSave} select={t => { closeProfile(); select(t) }} />}
    {slug === null && menu === 'about' && <Modal label={text('aboutTitle')} close={() => setMenu(null)}>
      <h2>{text('aboutTitle')}</h2>
      <div className="prose">
        <p>{text('aboutIntro')}</p>
        <h3>{text('sourceHeading')}</h3><p>{text('sourceDetails')}</p>
        <h3>{text('stackHeading')}</h3><p>{text('stackDetails')}</p>
        <h3>{text('marketCap')}</h3>
        <p>{text('marketCapDetails', { date: new Date(marketCapDate).toLocaleDateString(lang, { dateStyle: 'long', timeZone: 'UTC' }) })}</p>
        <p>{text('guestHint')}</p>
      </div>
    </Modal>}
    {slug === null && menu === 'filters' && <Modal label={text('technologyFilters')} close={() => setMenu(null)}><h2>{text('filterHeading')}</h2><p className="sub">{text('matchSelected')}</p>
      <FilterChoices index={index} filters={filters} toggleFilter={toggleFilter} />
      <div className="apply">
        <Button variant="plain" onClick={clearFilters}>{text('clear')}</Button>
        <Button variant="primary" onClick={() => setMenu(null)}>
          <StableLabel reserve={[text('show', { count: companies.length }), text('show', { count: 1 }), text('show', { count: 0 })]}>
            {text('show', { count })}
          </StableLabel>
        </Button>
      </div>
    </Modal>}
  </>
}

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60_000,
      gcTime: 15 * 60_000,
      retry: (failures, error) => failures < 1 && (!('status' in error) || Number(error.status) >= 500),
      retryDelay: 500,
    },
  },
})
createRoot(document.getElementById('root')!).render(
  <QueryClientProvider client={queryClient}><LanguageProvider><App /></LanguageProvider></QueryClientProvider>,
)
