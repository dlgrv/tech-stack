import { ArrowDownUp, Bookmark, Building2, Layers, LayoutGrid, List, SlidersHorizontal } from 'lucide-react'
import type { ReactNode, Ref } from 'react'
import { useTranslation } from 'react-i18next'

import { Button, ChoiceMenu, Link, StableLabel, Tabs, ThemeMenu } from '../ui'
import type { CompanySort, TechnologySort } from './catalog-results'
import { Logo } from './labels'
import { LanguageMenu } from './language'

type Section = 'companies' | 'technologies'
type Layout = 'grid' | 'list'

export function HeaderControls({
  section,
  changeSection,
  onlySaved,
  savedCount,
  showSaved,
  children,
}: {
  section: Section
  changeSection: (view: Section) => void
  onlySaved: boolean
  savedCount: number
  showSaved: (value: boolean) => void
  children: ReactNode
}) {
  const { t: text } = useTranslation('catalog')
  const savedLabel = savedCount ? text('savedCount', { count: savedCount }) : text('saved')
  const options = [
    { value: 'companies', label: text('companies'), icon: <Building2 /> },
    { value: 'technologies', label: text('technologies'), icon: <Layers /> },
  ] as const
  return (
    <>
      <Tabs
        className="navtabs"
        responsive
        aria-label={text('directory')}
        options={options}
        value={onlySaved ? null : section}
        onValueChange={changeSection}
      />
      <div className="tools">
        <Button
          className="saved"
          variant={onlySaved ? 'primary' : 'glass'}
          collapse="narrow"
          aria-label={savedLabel}
          aria-pressed={onlySaved}
          icon={<Bookmark fill={onlySaved ? 'currentColor' : 'none'} />}
          onClick={() => showSaved(!onlySaved)}
        >
          <StableLabel reserve={text('savedCount', { count: 0 })}>{savedLabel}</StableLabel>
        </Button>
        <Link
          external
          variant="glass-icon"
          href="https://github.com/dlgrv/tech-stack"
          aria-label={text('repository')}
          title={text('viewRepository')}
        >
          <Logo name="GitHub" />
        </Link>
        <LanguageMenu />
        <ThemeMenu />
        {children}
      </div>
    </>
  )
}

export function CatalogControls({
  showCompanies,
  filterButton,
  disabled,
  filterCount,
  openFilters,
  companySort,
  setCompanySort,
  technologySort,
  setTechnologySort,
  layout,
  setLayout,
}: {
  showCompanies: boolean
  filterButton?: Ref<HTMLButtonElement>
  disabled: boolean
  filterCount: number
  openFilters: () => void
  companySort: CompanySort
  setCompanySort: (value: CompanySort) => void
  technologySort: TechnologySort
  setTechnologySort: (value: TechnologySort) => void
  layout: Layout
  setLayout: (value: Layout) => void
}) {
  const { t: text } = useTranslation('catalog')
  const layouts = [
    { value: 'grid', label: '', 'aria-label': text('gridView'), icon: <LayoutGrid /> },
    { value: 'list', label: '', 'aria-label': text('listView'), icon: <List /> },
  ] as const
  const byName = { value: 'name', label: text('byName') } as const
  const companySorts = [
    { value: 'cap', label: text('marketCap') },
    { value: 'featured', label: text('featured') },
    byName,
    { value: 'technologies', label: text('mostTechnologies') },
  ] as const
  const technologySorts = [{ value: 'companies', label: text('mostCompanies') }, byName] as const

  const filterLabel = filterCount ? text('filterCount', { count: filterCount }) : text('filters')
  const sortProps = { className: 'sortbutton', label: text('sort'), compactIcon: <ArrowDownUp /> }
  return (
    <div className="controls">
      {showCompanies && (
        <Button
          ref={filterButton}
          disabled={disabled}
          focusableWhenDisabled
          className="filterbutton"
          collapse="phone"
          aria-label={filterLabel}
          icon={<SlidersHorizontal />}
          onClick={openFilters}
        >
          <StableLabel reserve={text('filterCount', { count: 0 })}>{filterLabel}</StableLabel>
        </Button>
      )}
      {showCompanies ? (
        <ChoiceMenu {...sortProps} options={companySorts} value={companySort} onChange={setCompanySort} />
      ) : (
        <ChoiceMenu {...sortProps} options={technologySorts} value={technologySort} onChange={setTechnologySort} />
      )}
      <Tabs
        className="layouttabs"
        aria-label={text('layout')}
        value={layout}
        onValueChange={setLayout}
        options={layouts}
      />
    </div>
  )
}
