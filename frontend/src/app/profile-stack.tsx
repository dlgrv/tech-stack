import { useLayoutEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ArrowUpRight, ChevronDown, ChevronRight } from 'lucide-react'
import type { Application, Company, Source } from '../lib/api/generated/catalog'
import { Button, Chip, Counter, Link, SearchField, StableLabel, Tabs } from '../ui'
import { matches, orderedRoles } from './catalog'
import { CategoryLabel, Logo } from './labels'
import { useLanguage } from './language'
import { localName } from './text'

const shortStack = 6

function TechnologyGroups({ groups, visible, tech, toggle }: {
  groups: Company['groups'], visible: Set<string>, tech: string, toggle: (name: string) => void
}) {
  const lang = useLanguage()
  const { t } = useTranslation('profile')
  const chips = (entries: string[]) => <div className="tags">
    {entries.map(name => <Chip key={name} size="sm" selected={tech === name} onClick={() => toggle(tech === name ? '' : name)}>
      <Logo name={name} /><span className="tech-name">{name}</span>
    </Chip>)}
  </div>
  return <div className="stack-groups">
    {visible.size <= shortStack ? chips([...visible]) : orderedRoles(Object.keys(groups)).map(category => {
      const entries = groups[category].filter(name => visible.has(name))
      if (!entries.length) return null
      return <section className="stack-group" key={category} aria-label={localName(category, lang)}>
        <h3><CategoryLabel name={category} /></h3>
        {chips(entries)}
      </section>
    })}
    {!visible.size && <p className="sub">{t('noTechnologyFound')}</p>}
  </div>
}

function Sources({ sources }: { sources: Source[] }) {
  const lang = useLanguage()
  return sources.map(s => {
    const note = s.translations?.[lang]?.note
    return <Link key={s.url} className="source" href={s.url} external>
      <strong lang="en">{s.title} <ArrowUpRight size="var(--icon-md)" /></strong>
      <p lang={note ? lang : 'en'}>{note ?? s.note}</p>
      <span>{new URL(s.url).hostname}</span>
    </Link>
  })
}

function useQuoteAnchor() {
  const release = useRef<(() => void) | undefined>(undefined)
  const lang = useLanguage()
  useLayoutEffect(() => () => release.current?.(), [lang])
  return (button: HTMLElement) => {
    const results = button.closest<HTMLElement>('.profile-results')!
    const scroller = getComputedStyle(results).overflowY === 'auto' ? results : results.closest<HTMLElement>('.sheet')!
    const top = scroller.scrollTop
    return () => {
      release.current?.()
      if (top <= scroller.scrollHeight - scroller.clientHeight) return
      const probe = scroller.clientHeight
      results.style.setProperty('--quote-space', `${probe}px`)
      const end = scroller.scrollHeight - scroller.clientHeight - probe
      let space = top - end
      const reset = () => {
        release.current = undefined
        window.removeEventListener('resize', reset)
        results.style.removeProperty('--quote-space')
        scroller.removeEventListener('scroll', shrink)
      }
      const shrink = () => {
        space = Math.min(space, scroller.scrollTop - end)
        if (space <= 0) reset()
        else results.style.setProperty('--quote-space', `${space}px`)
      }
      results.style.setProperty('--quote-space', `${space}px`)
      window.addEventListener('resize', reset)
      scroller.scrollTop = top
      scroller.addEventListener('scroll', shrink)
      release.current = reset
    }
  }
}

function ApplicationRow({ item, title, anchor }: { item: Application, title?: string, anchor: ReturnType<typeof useQuoteAnchor> }) {
  const lang = useLanguage()
  const { t } = useTranslation('profile')
  const { component, purpose } = item.translations?.[lang] ?? {}
  const [expanded, setExpanded] = useState(false)
  const restore = useRef<(() => void) | undefined>(undefined)
  useLayoutEffect(() => {
    restore.current?.()
    restore.current = undefined
  }, [expanded])
  return <article className="application">
    <div className="application-heading">
      {(component || item.component) && <h4 lang={component ? lang : 'en'}>{component ?? item.component}</h4>}
      {item.platform && <span className="platform">{localName(item.platform, lang)}</span>}
    </div>
    <div className="application-tech">{item.tech.join(' · ')}</div>
    <p lang={purpose ? lang : 'en'}>{purpose ?? item.purpose}</p>
    <div className="citation">
      <Link href={item.url} external title={title} aria-label={title}>{new URL(item.url).hostname} <ArrowUpRight size="var(--icon-sm)" /></Link>
      {item.date && <time dateTime={item.date} title={t('publicationDate')}>{item.date}</time>}
      <Button variant="plain" aria-expanded={expanded} onClick={event => {
        restore.current = anchor(event.currentTarget)
        setExpanded(!expanded)
      }}>{t('quote')} <ChevronDown size="var(--icon-sm)" /></Button>
    </div>
    {expanded && <blockquote lang="en" cite={item.url}>{item.evidence}</blockquote>}
  </article>
}

function Applications({ items, sources }: { items: Application[], sources: Source[] }) {
  const { t } = useTranslation('profile')
  const anchor = useQuoteAnchor()
  const titles = new Map(sources.map(s => [s.url, s.title]))
  const byProduct = new Map<string, Application[]>()
  for (const item of items) {
    const name = item.product || ''
    const group = byProduct.get(name)
    if (group) group.push(item)
    else byProduct.set(name, [item])
  }
  return [...byProduct].map(([product, entries]) => <section key={product} className="product-group" aria-label={product || t('productUnspecified')}>
    <h3>{product || t('productUnspecified')} <small>{entries.length}</small></h3>
    {entries.map((item, i) => <ApplicationRow anchor={anchor} key={i} item={item} title={titles.get(item.url)} />)}
  </section>)
}

export function ProfileStack({ company, select }: { company: Company, select: (name: string) => void }) {
  const { t } = useTranslation('profile')
  const [tech, setTech] = useState('')
  const [query, setQuery] = useState('')
  const [view, setView] = useState<'applications' | 'sources'>('applications')
  const [selectedProduct, setProduct] = useState<string | null>(null)
  const allProducts = useRef<HTMLButtonElement>(null)
  const technologies = useRef<HTMLDivElement>(null)
  const stack = new Set(company.tech)
  const applications = (company.applications ?? [])
    .filter(a => !a.historical)
    .map(a => ({ ...a, tech: a.tech.filter(name => stack.has(name)) }))
    .filter(a => a.tech.length)
  // A refresh can remove a selection or the very control that would clear it.
  const products = [...new Set(applications.map(a => a.product || ''))]
  const productRemoved = selectedProduct !== null && !products.includes(selectedProduct)
  const product = productRemoved || products.length < 2 ? null : selectedProduct
  if (product !== selectedProduct) {
    setProduct(null)
    if (productRemoved) {
      setTech('')
      setQuery('')
    }
  }
  const scoped = product === null ? applications : applications.filter(a => (a.product || '') === product)
  const names = product === null ? company.tech : [...new Set(scoped.flatMap(a => a.tech))]
  if (tech && !names.includes(tech)) setTech('')
  if (query && (!applications.length || names.length <= shortStack)) setQuery('')
  const jump = tech && <Button variant="link" className="jump" onClick={() => select(tech)}>{t('companiesUsing', { tech })} <ChevronRight size="var(--icon-link)" /></Button>
  const sources = company.sources.filter(s => tech ? s.tech.includes(tech) : s.tech.some(name => stack.has(name)))
  if (!applications.length) return <>
    <h2 className="profile-section">{t('technologies')} <small><Counter value={stack.size} follow /></small></h2>
    <TechnologyGroups groups={company.groups} visible={stack} tech={tech} toggle={setTech} />
    {jump}
    <h2 className="profile-section">{t('sources')} <small><StableLabel reserve={String(company.sources.length)}><Counter value={sources.length} follow /></StableLabel></small></h2>
    <Sources sources={sources} />
  </>

  const visible = new Set(names.filter(name => matches(name, query)))
  const changeQuery = (next: string) => {
    setQuery(next)
    if (tech && !matches(tech, next)) setTech('')
  }
  const clearSelection = () => {
    technologies.current?.querySelector<HTMLButtonElement>('[aria-pressed=true]')?.focus()
    setTech('')
  }
  const items = scoped.filter(a => !tech || a.tech.includes(tech))
  const urls = new Set(items.map(a => a.url))
  const references = product === null ? sources : sources.filter(s => urls.has(s.url))
  // Some reviewed sources have a summary but no quotable application.
  const additional = references.filter(s => !urls.has(s.url))
  const changeProduct = (next: string | null) => {
    if (next === null) allProducts.current?.focus()
    setProduct(next)
    setTech('')
    setQuery('')
  }
  const tabs = [
    { value: 'applications', label: t('applicationsTab', { total: items.length }), reserve: t('applicationsTab', { total: applications.length }) },
    { value: 'sources', label: t('sourcesTab', { total: references.length }), reserve: t('sourcesTab', { total: company.sources.length }) },
  ] as const
  return <div className="profile-research">
    {products.length > 1 && <div className="product-filters" role="group" aria-label={t('filterByProduct')}
      onFocus={e => e.target.scrollIntoView({ block: 'nearest', inline: 'nearest' })}>
      <Chip ref={allProducts} size="sm" variant="category" selected={product === null} onClick={() => changeProduct(null)}>{t('allProducts')}</Chip>
      {products.map(name => <Chip key={name} size="sm" variant="category" selected={product === name}
        onClick={() => changeProduct(product === name ? null : name)}>{name || t('productUnspecified')}</Chip>)}
    </div>}
    <div className="profile-columns">
      <div className="profile-technologies" ref={technologies}>
        <h2 className="profile-section">{t('technologies')} <small>
          <StableLabel reserve={stack.size > shortStack ? `${stack.size} / ${stack.size}` : String(stack.size)}>
            {query.trim() ? `${visible.size} / ${names.length}` : <Counter value={names.length} follow />}
          </StableLabel>
        </small></h2>
        {names.length > shortStack && <SearchField variant="plain" label={t('findTechnology')} value={query} onValueChange={changeQuery}
          onSubmit={() => { if (visible.size === 1) setTech([...visible][0]) }} />}
        <TechnologyGroups key={product} groups={company.groups} visible={visible} tech={tech} toggle={setTech} />
      </div>
      <div className="profile-evidence">
        <h2 className="sr-only">{t('stackDetails')}</h2>
        <span role="status" className="sr-only">{tabs.map(tab => tab.label).join(' · ')}</span>
        <Tabs aria-label={t('stackDetails')} value={view} onValueChange={setView}
          options={tabs.map(({ value, label, reserve }) => ({ value, label: <StableLabel reserve={reserve}>{label}</StableLabel> }))} />
        {tech && <div className="profile-selection">
          <Chip size="sm" variant="remove" aria-label={t('clearSelection', { tech })} onClick={clearSelection}>{tech}</Chip>
          {jump}
        </div>}
        <div className="profile-results" key={JSON.stringify([product, tech, view])}>
          {view === 'sources' ? <Sources sources={references} />
            : items.length ? <>
              <Applications items={items} sources={references} />
              {additional.length > 0 && <section className="additional-sources">
                <h2 className="profile-section">{t('additionalSources')}</h2>
                <Sources sources={additional} />
              </section>}
            </>
            : <p className="sub">{t('noApplications')} <Button variant="link" onClick={() => setView('sources')}>{t('viewSources')}</Button></p>}
        </div>
      </div>
    </div>
  </div>
}
