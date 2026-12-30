import { memo, useCallback, useEffect, useState } from 'react'
import {
  ActionCard, Button, Chip, ChoiceMenu, Counter, IconButton, Link, Modal, Popover, PopoverButton,
  PopoverClose, PopoverContent, PopoverDescription, PopoverTitle, ReadOnlyField, SearchField,
  Tabs, ThemeMenu, Toaster, toast,
} from '../ui'
import { createRoot } from 'react-dom/client'
import { ArrowDownUp, ArrowUpRight, Bookmark, Building2, ChevronRight, CircleHelp, ExternalLink, Layers, LayoutGrid, Link2, List, Search, SlidersHorizontal } from 'lucide-react'
import { AppWindow, BrainCircuit, CodeXml, Database, Monitor, Server, Workflow, Cloud } from 'lucide-react'
import { companies, technologies, countSources, matches, categories, type Category, type Company } from './catalog'
import { useBookmarks } from './bookmarks'
import { closeProfile, openProfile, useProfile } from './profile-route'
import icons from './icons.json'
import '@fontsource-variable/inter'
import './style.css'

const iconPaths: Record<string, string> = icons
const categoryIcons = {
  Frontend: Monitor, Backend: Server, 'DB & storage': Database, Infrastructure: Cloud,
  'AI & ML': BrainCircuit, 'Native apps & OS': AppWindow, 'Data pipelines': Workflow, 'Developer tools': CodeXml
}

function CategoryLabel({ name }: { name: Category }) {
  const Icon = categoryIcons[name]
  return <><Icon size={16} />{name}</>
}
const options = [
  { value: 'companies', label: 'Companies', icon: <Building2 /> },
  { value: 'technologies', label: 'Technologies', icon: <Layers /> }
] as const
const layouts = [
  { value: 'grid', label: '', 'aria-label': 'Grid view', icon: <LayoutGrid /> },
  { value: 'list', label: '', 'aria-label': 'List view', icon: <List /> }
] as const
const companySorts = [{ value: 0, label: 'Featured' }, { value: 1, label: 'Name A–Z' }, { value: 2, label: 'Most technologies' }]
const technologySorts = [{ value: 0, label: 'Most companies' }, companySorts[1]]

function Logo({ name }: { name: string }) {
  return iconPaths[name] ? <img src={iconPaths[name]} alt="" draggable={false} /> : <span className="initial">{name[0]}</span>
}

function notify(title: string) {
  toast.success(title, { id: 'catalog-action', duration: 2300 })
}

function Save({ active, name, toggle }: { active: boolean, name: string, toggle: () => void }) {
  return <IconButton className="save" label={`Save ${name}`} aria-pressed={active} onClick={toggle}><Bookmark fill={active ? 'currentColor' : 'none'} /></IconButton>
}

function Profile({ company, close, save, saved, select }: { company: Company, close: () => void, save: () => void, saved: boolean, select: (s: string) => void }) {
  const [manualLink, setManualLink] = useState('')
  const [tech, setTech] = useState('')
  const sources = company.sources.filter(s => !tech || s.tech.includes(tech))
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(location.href)
      setManualLink('')
      notify('Link copied')
    } catch { setManualLink(location.href) }
  }
  return <Modal label={`${company.name} tech stack`} close={close}>
    <div className="identity"><div className="brandmark"><Logo name={company.name} /></div><div><h2>{company.name}</h2><Link className="domain" href={`https://${company.domain}`} external>{company.domain} <ExternalLink size={12} /></Link></div></div>
    <div className="actions"><Button size="sm" icon={<Bookmark fill={saved ? 'currentColor' : 'none'} />} onClick={save}>{saved ? 'Saved' : 'Save'}</Button><Button size="sm" icon={<Link2 />} onClick={copy}>Copy link</Button></div>
    {manualLink && <ReadOnlyField className="manual-link" label="Copy this link" value={manualLink} />}
    <h3>Technologies <small><Counter value={company.tech.length} follow /></small></h3>
    <div className="stack-groups">
      {categories.map(category => {
        const entries = company.groups[category]
        if (!entries?.length) return null
        return <section className="stack-group" key={category} aria-label={category}>
          <h4><CategoryLabel name={category} /></h4>
          <div className="tags">
            {entries.map(t => <Chip key={t} size="sm" selected={tech === t} onClick={() => setTech(tech === t ? '' : t)}><Logo name={t} />{t}</Chip>)}
          </div>
        </section>
      })}
    </div>
    {tech && <Button variant="link" className="jump" onClick={() => select(tech)}>All companies using {tech} <ChevronRight size={15} /></Button>}
    <h3>Sources <small><Counter value={sources.length} follow /></small></h3>
    {sources.map(s => <Link key={s.url} className="source" href={s.url} external><strong>{s.title} <ArrowUpRight size={16} /></strong><p>{s.note}</p><span>{new URL(s.url).hostname}</span></Link>)}
  </Modal>
}

type TechSelection = { select: (name: string) => void }

function FilterChoices({ filters, toggleFilter }: { filters: string[], toggleFilter: (name: string) => void }) {
  const [filterQuery, setFilterQuery] = useState('')
  const choices = technologies.filter(t => matches(t, filterQuery))
  return <>
    <SearchField className="find" variant="plain" label="Find a technology" value={filterQuery} onValueChange={setFilterQuery} />
    <div className="tags choices">
      {choices.map(t => <Chip key={t} selected={filters.includes(t)} onClick={() => toggleFilter(t)}>
        <Logo name={t} />{t}
      </Chip>)}
      {!choices.length && <p>No technology found</p>}
    </div>
  </>
}

const TechTile = memo(function TechTile({ company, name, matched, select }: TechSelection & { company: Company, name: string, matched: boolean }) {
  const roles = categories.filter(role => company.groups[role]?.includes(name))
  const users = companies.filter(c => c.tech.includes(name)).map(c => c.name)
  return <Popover openOnHover delay={110} closeDelay={100}>
    <PopoverButton className="tile" data-match={matched} aria-label={`${name} at ${company.name}`}>
      <Logo name={name} />
    </PopoverButton>
    <PopoverContent className="tech-preview" sideOffset={8}>
      <div className="preview-heading">
        <Logo name={name} />
        <div><PopoverTitle>{name}</PopoverTitle><span>{roles.join(' · ')}</span></div>
      </div>
      <PopoverDescription>Used by {users.slice(0, 3).join(', ')}{users.length > 3 && ` and ${users.length - 3} more`}</PopoverDescription>
      <PopoverClose onClick={() => select(name)}>Explore technology <ArrowUpRight /></PopoverClose>
    </PopoverContent>
  </Popover>
})

const Card = memo(function Card({ company, saved, toggle, open, query, filters, select }: TechSelection & { company: Company, saved: boolean, toggle: (name: string) => void, open: (company: Company) => void, query: string, filters: string[] }) {
  const highlighted = (t: string) => filters.includes(t) || (query.trim() && matches(t, query))
  const tech = [...company.tech].sort((a, b) => Number(!!highlighted(b)) - Number(!!highlighted(a)))
  return <ActionCard overlay className="card" onClick={() => open(company)} label={`View ${company.name} stack`}>
    <div className="identity"><div className="brandmark"><Logo name={company.name} /></div><div><h3>{company.name}</h3><span className="domain">{company.domain}</span></div></div>
    <Save active={saved} name={company.name} toggle={() => toggle(company.name)} />
    <div className="icons">
      {tech.slice(0, 5).map(name => <TechTile key={name} name={name} company={company} matched={!!highlighted(name)} select={select} />)}
      {tech.length > 5 && <span className="tile more">+{tech.length - 5}</span>}
    </div>
    <div className="cardfoot"><span>{tech.length} technologies</span><ArrowUpRight size={18} /></div>
  </ActionCard>
})

function App() {
  const [section, setSection] = useState<'companies' | 'technologies'>('companies')
  const [layout, setLayout] = useState<'grid' | 'list'>('grid')
  const { saved, toggle } = useBookmarks()
  const [onlySaved, setOnlySaved] = useState(false)
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState(0)
  const [filters, setFilters] = useState<string[]>([])
  const [menu, setMenu] = useState<'about' | 'filters' | null>(null)
  const company = useProfile()
  const showCompanies = section === 'companies'
  const [category, setCategory] = useState<Category | null>(null)
  const [scope, setScope] = useState<{ tech: string, category: Category } | null>(null)
  const clearFilters = useCallback(() => { setFilters([]); setScope(null) }, [])
  const reset = useCallback(() => {
    setQuery(''); clearFilters(); setCategory(null); setOnlySaved(false); setMenu(null)
  }, [clearFilters])
  const changeSection = useCallback((view: typeof section) => { setSection(view); reset() }, [reset])
  const toggleSave = useCallback((name: string) => {
    notify(toggle(name) ? `${name} saved` : `${name} removed from saved`)
  }, [toggle])
  useEffect(() => {
    if (company) setMenu(null)
  }, [company])
  const select = useCallback((t: string, role?: Category | null) => {
    changeSection('companies')
    setFilters([t])
    if (role) setScope({ tech: t, category: role })
  }, [changeSection])
  const toggleFilter = (t: string) => {
    if (scope?.tech === t) setScope(null)
    setFilters(filters.includes(t) ? filters.filter(v => v !== t) : [...filters, t])
  }
  const results = !showCompanies ? [] : companies.filter(c => (!onlySaved || saved.includes(c.name)) &&
    (!scope || c.groups[scope.category]?.includes(scope.tech)) &&
    filters.every(t => c.tech.includes(t)) &&
    (!query || [c.name, c.domain, c.industry, ...c.tech].some(v => matches(v, query))))
  if (sort) results.sort((a,b) => sort === 1 ? a.name.localeCompare(b.name) : b.tech.length - a.tech.length)
  const techResults = showCompanies ? [] : technologies.map(t => ({
    name: t, users: companies.filter(c => category ? c.groups[category]?.includes(t) : c.tech.includes(t))
  })).filter(t => t.users.length && (matches(t.name, query) || t.users.some(c => matches(c.name, query))))
  if (sort !== 1) techResults.sort((a, b) => b.users.length - a.users.length)
  const count = showCompanies ? results.length : techResults.length
  const title = onlySaved ? 'Saved companies' : query.trim() || filters.length ? 'Results' : showCompanies ? 'All companies' : 'All technologies'
  const sorts = showCompanies ? companySorts : technologySorts
  const savedLabel = saved.length ? `Saved (${saved.length})` : 'Saved'
  return <>
    <header><div className="wrap top">
      <Link href="./" className="wordmark"><img src="/stack.svg" alt="" />TechStack</Link>
      <Tabs className="navtabs" aria-label="Directory" options={options} value={onlySaved ? null : section} onValueChange={changeSection} />
      <div className="tools">
        <Button className="saved" variant={onlySaved ? 'primary' : 'glass'} collapse="narrow"
          aria-label={savedLabel} aria-pressed={onlySaved} icon={<Bookmark fill={onlySaved ? 'currentColor' : 'none'} />}
          onClick={() => { changeSection('companies'); setOnlySaved(!onlySaved) }}>{savedLabel}</Button>
        <ThemeMenu />
        <IconButton size="sm" label="About TechStack" onClick={() => setMenu('about')}><CircleHelp size={21} /></IconButton>
      </div>
    </div></header>
    <main className="wrap">
      <section className="hero">
        <div className="intro">
          <h1>{onlySaved ? 'Saved stacks' : showCompanies ? 'Company tech stacks' : 'Explore technologies'}</h1>
          <p>{onlySaved ? 'Companies you’ve bookmarked on this device.' : showCompanies ? 'Discover the technologies behind leading companies.' : 'Find out which companies use each technology.'}</p>
          <div className="search">
            <SearchField shortcut label="Search companies or technologies" placeholder="Search companies or technologies..."
              value={query} onValueChange={setQuery} />
          </div>
        </div>
      </section>
      <section className="catalog" aria-label="Directory results">
        <div className="toolbar"><h2 aria-live="polite">{title} <small><Counter value={count} follow /></small></h2>
          <div className="controls">
            {showCompanies && <Button className="filterbutton" collapse="phone" aria-label="Filters" icon={<SlidersHorizontal />} onClick={() => setMenu('filters')}>
              {filters.length ? `Filters (${filters.length})` : 'Filters'}
            </Button>}
            <ChoiceMenu className="sortbutton" label="Sort results" compactIcon={<ArrowDownUp />} options={sorts} value={sort} onChange={setSort} />
            <i /><Tabs className="layouttabs" aria-label="Layout" value={layout} onValueChange={setLayout} options={layouts} />
          </div>
        </div>
        {!showCompanies && <div className="category-bar" role="group" aria-label="Filter technologies by role">
          <Chip variant="category" selected={!category} onClick={() => setCategory(null)}>All</Chip>
          {categories.map(name => <Chip key={name} variant="category" selected={category === name} onClick={() => setCategory(category === name ? null : name)}><CategoryLabel name={name} /></Chip>)}
        </div>}
        {filters.length > 0 && <div className="chips tags">
          {filters.map(t => <Chip key={t} variant="remove" aria-label={`Remove ${t} filter`} onClick={() => toggleFilter(t)}>
            <Logo name={t} />{t}{scope?.tech === t && ` · ${scope.category}`}
          </Chip>)}
          <Button variant="ghost" onClick={clearFilters}>Clear all</Button>
        </div>}
        <div className={`cards ${layout}`} key={section}>
          {showCompanies ? results.map(c => <Card key={c.name} company={c} select={select} saved={saved.includes(c.name)} toggle={toggleSave} open={openProfile} query={query} filters={filters} />) : techResults.map(({ name, users }) => <ActionCard className="techcard card" key={name} onClick={() => select(name, category)}>
            <span className="brandmark"><Logo name={name} /></span><span><strong>{name}</strong><span className="domain">{users.length} {users.length === 1 ? 'company' : 'companies'}</span></span><ChevronRight size={17} /></ActionCard>)}
        </div>
        {!count && <div className="empty">{onlySaved && !saved.length ? <><Bookmark /><h3>No saved companies yet</h3><p>Use the bookmark on a company to save its stack here.</p></> : <><Search /><h3>No matches found</h3><p>Try another name or remove a filter.</p></>}<Button onClick={reset}>{onlySaved ? 'Browse companies' : 'Clear search & filters'}</Button></div>}
      </section>
    </main>
    <footer className="wrap"><span>{companies.length} companies · {technologies.length} technologies · {countSources} sources</span><Button variant="plain" onClick={() => setMenu('about')}>About the data <ArrowUpRight size={15} /></Button></footer>
    <Toaster className="notices" />
    {company && <Profile key={company.name} company={company} close={closeProfile} saved={saved.includes(company.name)} save={() => toggleSave(company.name)} select={t => { closeProfile(); select(t) }} />}
    {!company && menu === 'about' && <Modal label="About TechStack" close={() => setMenu(null)}><h2>About TechStack</h2><div className="prose"><p>TechStack is an independent directory of technologies that companies have documented in public.</p><h3>Where the data comes from</h3><p>Every entry links to an engineering article, project repository or technical publication. Select a technology inside a company profile to see the sources behind it.</p><h3>How to read a stack</h3><p>A technology may belong to just one product or an older version. This is a curated record of published examples, not a live inventory. We don’t infer server technologies from a company’s website.</p><p>Bookmarks stay in this browser. No account required.</p></div></Modal>}
    {!company && menu === 'filters' && <Modal label="Technology filters" close={() => setMenu(null)}><h2>Filter by technology</h2><p className="sub">Match companies using all selected technologies.</p>
      <FilterChoices filters={filters} toggleFilter={toggleFilter} />
      <div className="apply"><Button variant="plain" onClick={clearFilters}>Clear all</Button><Button variant="primary" onClick={() => setMenu(null)}>Show {count} {count === 1 ? 'company' : 'companies'}</Button></div>
    </Modal>}
  </>
}

createRoot(document.getElementById('root')!).render(<App />)
