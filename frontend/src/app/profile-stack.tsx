import { ChevronRight } from 'lucide-react'
import { type Ref, type RefObject, useCallback, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

import type { Company } from '../lib/api/generated/catalog'
import { Button, Chip, Counter, SearchField, StableLabel } from '../ui'
import { matches, orderedRoles } from './catalog'
import { CategoryLabel, Logo } from './labels'
import { useLanguage } from './language'
import { type EvidenceView, ProfileEvidence, Sources } from './profile-evidence'
import { localName } from './text'

const shortStack = 6
function revealProduct(event: React.FocusEvent<HTMLButtonElement>) {
  event.currentTarget.scrollIntoView({ block: 'nearest', inline: 'nearest' })
}
function useStackFocus(target: RefObject<HTMLButtonElement | null>) {
  const restore = useRef(false)
  return useCallback(
    (node: HTMLDivElement | null) => {
      if (!node) return
      if (restore.current) {
        restore.current = false
        target.current?.focus()
      }
      return () => {
        restore.current = node.contains(document.activeElement)
      }
    },
    [target],
  )
}

function TechnologyGroups({
  groups,
  visible,
  tech,
  toggle,
  focusTarget,
}: {
  groups: Company['groups']
  visible: Set<string>
  tech: string
  toggle: (name: string) => void
  focusTarget: Ref<HTMLButtonElement>
}) {
  const lang = useLanguage()
  const { t } = useTranslation('profile')
  const sections =
    visible.size <= shortStack
      ? [{ category: null, entries: [...visible] }]
      : orderedRoles(Object.keys(groups))
          .map(category => ({ category, entries: groups[category].filter(name => visible.has(name)) }))
          .filter(section => section.entries.length)
  const target = sections.find(section => section.entries.includes(tech)) ?? sections[0]
  return (
    <div className="stack-groups">
      {sections.map(section => {
        const { category, entries } = section
        const index = section === target ? Math.max(0, entries.indexOf(tech)) : -1
        const chips = (
          <div className="tags" key={category}>
            {entries.map((name, i) => (
              <Chip
                key={name}
                size="sm"
                ref={i === index ? focusTarget : undefined}
                selected={tech === name}
                onClick={() => toggle(tech === name ? '' : name)}
              >
                <Logo name={name} />
                <span className="tech-name">{name}</span>
              </Chip>
            ))}
          </div>
        )
        if (category === null) return chips
        return (
          <section className="stack-group" key={category} aria-label={localName(category, lang)}>
            <h3>
              <CategoryLabel name={category} />
            </h3>
            {chips}
          </section>
        )
      })}
      {!visible.size && <p className="sub">{t('noTechnologyFound')}</p>}
    </div>
  )
}

export function ProfileStack({ company, select }: { company: Company; select: (name: string) => void }) {
  const { t } = useTranslation('profile')
  const [tech, setTech] = useState('')
  const [query, setQuery] = useState('')
  const [view, setView] = useState<EvidenceView>('applications')
  const [selectedProduct, setProduct] = useState<string | null>(null)
  const allProducts = useRef<HTMLButtonElement>(null)
  const focusTarget = useRef<HTMLButtonElement>(null)
  const stackFocus = useStackFocus(focusTarget)
  const stack = new Set(company.tech)
  const applications = (company.applications ?? [])
    .filter(a => !a.historical)
    .map(a => ({ ...a, tech: a.tech.filter(name => stack.has(name)) }))
    .filter(a => a.tech.length)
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
  const jump = tech && (
    <Button variant="link" className="jump" onClick={() => select(tech)}>
      {t('companiesUsing', { tech })} <ChevronRight size="var(--icon-link)" />
    </Button>
  )
  const sources = company.sources.filter(s => (tech ? s.tech.includes(tech) : s.tech.some(name => stack.has(name))))
  if (!applications.length)
    return (
      <div key="simple" ref={stackFocus}>
        <h2 className="profile-section">
          {t('technologies')}{' '}
          <small>
            <Counter value={stack.size} follow />
          </small>
        </h2>
        <TechnologyGroups
          groups={company.groups}
          focusTarget={focusTarget}
          visible={stack}
          tech={tech}
          toggle={setTech}
        />
        {jump}
        <h2 className="profile-section">
          {t('sources')}{' '}
          <small>
            <StableLabel reserve={String(company.sources.length)}>
              <Counter value={sources.length} follow />
            </StableLabel>
          </small>
        </h2>
        <Sources sources={sources} />
      </div>
    )

  const visible = new Set(names.filter(name => matches(name, query)))
  const changeQuery = (next: string) => {
    setQuery(next)
    if (tech && !matches(tech, next)) setTech('')
  }
  const clearSelection = () => {
    focusTarget.current?.focus()
    setTech('')
  }
  const changeProduct = (next: string | null) => {
    if (next === null) allProducts.current?.focus()
    setProduct(next)
    setTech('')
    setQuery('')
  }
  return (
    <div ref={stackFocus} className="profile-research">
      {products.length > 1 && (
        <div className="product-filters" role="group" aria-label={t('filterByProduct')}>
          <Chip
            onFocus={revealProduct}
            ref={allProducts}
            size="sm"
            variant="category"
            selected={product === null}
            onClick={() => changeProduct(null)}
          >
            {t('allProducts')}
          </Chip>
          {products.map(name => (
            <Chip
              onFocus={revealProduct}
              key={name}
              size="sm"
              variant="category"
              selected={product === name}
              onClick={() => changeProduct(product === name ? null : name)}
            >
              {name || t('productUnspecified')}
            </Chip>
          ))}
        </div>
      )}
      <div className="profile-columns">
        <div className="profile-technologies">
          <h2 className="profile-section">
            {t('technologies')}{' '}
            <small>
              <StableLabel reserve={stack.size > shortStack ? `${stack.size} / ${stack.size}` : String(stack.size)}>
                {query.trim() ? `${visible.size} / ${names.length}` : <Counter value={names.length} follow />}
              </StableLabel>
            </small>
          </h2>
          {names.length > shortStack && (
            <SearchField
              variant="plain"
              label={t('findTechnology')}
              value={query}
              onValueChange={changeQuery}
              onSubmit={() => {
                if (visible.size === 1) setTech([...visible][0])
              }}
            />
          )}
          <TechnologyGroups
            key={product}
            groups={company.groups}
            focusTarget={focusTarget}
            visible={visible}
            tech={tech}
            toggle={setTech}
          />
        </div>
        <ProfileEvidence
          scopedApplications={scoped}
          filteredSources={sources}
          totalApplications={applications.length}
          totalSources={company.sources.length}
          product={product}
          tech={tech}
          view={view}
          onViewChange={setView}
          onClearSelection={clearSelection}
        >
          {jump}
        </ProfileEvidence>
      </div>
    </div>
  )
}
