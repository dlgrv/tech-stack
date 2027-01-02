import { type RefObject, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { Button, Chip, Modal, SearchField, StableLabel } from '../ui'
import { type CatalogIndex, matches } from './catalog'
import type { TechFilter } from './catalog-results'
import { CategoryLabel, knownCategories, Logo, TechnologySearchStatus } from './labels'
import { useLanguage } from './language'
import { localName } from './text'

export function CategoryBar({
  category,
  categories,
  setCategory,
  loading,
}: {
  category: string | null
  categories: readonly string[]
  setCategory: (category: string | null) => void
  loading: boolean
}) {
  const { t: text } = useTranslation('catalog')
  const allCategories = useRef<HTMLButtonElement>(null)
  const toggleCategory = (name: string) => {
    if (category === name) allCategories.current?.focus()
    setCategory(category === name ? null : name)
  }
  return (
    <div className="category-bar" role="group" aria-label={text('filterCategory')}>
      <Chip ref={allCategories} variant="category" selected={!category} onClick={() => setCategory(null)}>
        {text('all')}
      </Chip>
      {loading &&
        knownCategories.map(name => (
          <span key={name} className="ui-chip category-skeleton" data-variant="category" aria-hidden="true">
            <CategoryLabel name={name} />
          </span>
        ))}
      {categories.map(name => (
        <Chip key={name} variant="category" selected={category === name} onClick={() => toggleCategory(name)}>
          <CategoryLabel name={name} />
        </Chip>
      ))}
    </div>
  )
}

type FilterActions = {
  filters: readonly TechFilter[]
  toggleFilter: (choice: TechFilter) => void
  clearFilters: () => void
}

export function ActiveFilters({
  filters,
  toggleFilter,
  clearFilters,
  filterButton,
}: FilterActions & {
  filterButton: RefObject<HTMLButtonElement | null>
}) {
  const { t: text } = useTranslation('catalog')
  const lang = useLanguage()
  const restoreFocus = (detail: number) => filterButton.current?.focus({ preventScroll: detail > 0 })
  return (
    <div className="chips tags">
      {filters.map(filter => {
        const label = filter.category ? `${filter.tech} · ${localName(filter.category, lang)}` : filter.tech
        return (
          <Chip
            key={filter.tech}
            variant="remove"
            aria-label={text('removeFilter', { tech: label })}
            onClick={event => {
              restoreFocus(event.detail)
              toggleFilter(filter)
            }}
          >
            <Logo name={filter.tech} />
            {label}
          </Chip>
        )
      })}
      <Button
        variant="ghost"
        onClick={event => {
          restoreFocus(event.detail)
          clearFilters()
        }}
      >
        {text('clear')}
      </Button>
    </div>
  )
}

export function FilterDialog({
  filters,
  toggleFilter,
  index,
  clearFilters,
  count,
  total,
  close,
}: FilterActions & {
  index: CatalogIndex
  count: number
  total: number
  close: () => void
}) {
  const { t: text } = useTranslation('catalog')
  const lang = useLanguage()
  const [scoped, setScoped] = useState(() => filters.filter(filter => filter.category))
  const valid = scoped.filter(
    ({ tech, category }) =>
      category && index.usersByTech.get(tech)?.some(company => company.groups[category]?.includes(tech)),
  )
  if (valid.length !== scoped.length) setScoped(valid)
  const [filterQuery, setFilterQuery] = useState('')
  const choices = index.technologies.filter(t => matches(t, filterQuery))
  return (
    <Modal label={text('technologyFilters')} close={close}>
      <h2>{text('filterHeading')}</h2>
      <p className="sub">{text('matchSelected')}</p>
      <SearchField
        className="find"
        variant="plain"
        label={text('findTechnology')}
        value={filterQuery}
        onValueChange={setFilterQuery}
      />
      <div className="tags choices">
        {choices.map(tech => {
          const active = filters.find(filter => filter.tech === tech)
          const choice = active ?? valid.find(filter => filter.tech === tech) ?? { tech }
          const role = choice.category && localName(choice.category, lang)
          return (
            <Chip
              key={tech}
              selected={!!active}
              aria-description={role}
              title={role}
              onClick={() => toggleFilter(choice)}
            >
              <Logo name={tech} />
              {tech}
            </Chip>
          )
        })}
        <TechnologySearchStatus count={choices.length} searching={!!filterQuery.trim()} />
      </div>
      <div className="apply">
        <Button
          variant="plain"
          onClick={() => {
            setScoped([])
            clearFilters()
          }}
        >
          {text('clear')}
        </Button>
        <Button variant="primary" onClick={close}>
          <StableLabel
            reserve={[text('show', { count: total }), text('show', { count: 1 }), text('show', { count: 0 })]}
          >
            {text('show', { count })}
          </StableLabel>
        </Button>
      </div>
    </Modal>
  )
}
