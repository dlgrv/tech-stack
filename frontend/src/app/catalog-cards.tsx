import { useQueryClient } from '@tanstack/react-query'
import { ArrowUpRight, Bookmark, ChevronRight } from 'lucide-react'
import { memo, type ReactNode, type RefObject, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { type CompanySummary, getGetCompanyQueryOptions } from '../lib/api/generated/catalog'
import {
  ActionCard,
  IconButton,
  Popover,
  PopoverButton,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  uiMetrics,
} from '../ui'
import { keepFocus } from '../ui/core'
import { type CatalogIndex, matches } from './catalog'
import type { BookmarkAction } from './catalog-feedback'
import type { TechFilter } from './catalog-results'
import { TileRow } from './catalog-tiles'
import { Logo } from './labels'
import { useLanguage } from './language'
import { companyPath } from './metadata'
import { profileQuery } from './queries'
import { localName } from './text'

const previewCompanies = 3
const maxSkeletons = 15

type TechSelection = { select: (name: string) => void }

type PreviewProps = TechSelection & { company: CompanySummary; name: string; index: CatalogIndex }

function TechPreview({ company, name, index, select }: PreviewProps) {
  const { t: text } = useTranslation('catalog')
  const lang = useLanguage()
  const { categories, usersByTech } = index
  const roles = categories.filter(role => company.groups[role]?.includes(name))
  const users = usersByTech.get(name) ?? []
  return (
    <>
      <div className="preview-heading">
        <Logo name={name} />
        <div>
          <PopoverTitle>{name}</PopoverTitle>
          <span>{roles.map(role => localName(role, lang)).join(' · ')}</span>
        </div>
      </div>
      <PopoverDescription>
        {text(users.length > previewCompanies ? 'usedByMore' : 'usedBy', {
          companies: users
            .slice(0, previewCompanies)
            .map(c => c.name)
            .join(', '),
          count: users.length - previewCompanies,
        })}
      </PopoverDescription>
      <PopoverClose onClick={() => select(name)}>
        {text('exploreTechnology')} <ArrowUpRight />
      </PopoverClose>
    </>
  )
}

const TechTile = memo(function TechTile({
  company,
  name,
  index,
  select,
  matched,
  lazy,
}: PreviewProps & { matched: boolean; lazy: boolean }) {
  const { t: text } = useTranslation('catalog')
  return (
    <Popover openOnHover delay={uiMetrics.previewOpenDelay} closeDelay={uiMetrics.previewCloseDelay}>
      <PopoverButton
        className="tile"
        data-match={matched}
        aria-label={text('atCompany', { name, company: company.name })}
      >
        <Logo name={name} lazy={lazy} />
      </PopoverButton>
      <PopoverContent className="tech-preview">
        <TechPreview company={company} name={name} index={index} select={select} />
      </PopoverContent>
    </Popover>
  )
})

function recoverBookmark(button: HTMLButtonElement | null) {
  if (!button) return
  return () => {
    if (!button.matches(':focus')) return
    const card = button.closest('.card')
    const catalog = card?.closest('.catalog')
    const adjacent = card?.nextElementSibling ?? card?.previousElementSibling
    keepFocus(
      () =>
        adjacent?.querySelector<HTMLElement>('.save') ??
        catalog?.querySelector<HTMLElement>('.empty button') ??
        undefined,
    )
  }
}

export const CompanyCard = memo(function CompanyCard({
  company,
  saved,
  lazy,
  disabled,
  pending,
  toggle,
  index,
  query,
  filters,
  select,
}: TechSelection &
  BookmarkAction & {
    company: CompanySummary
    lazy: boolean
    index: CatalogIndex
    query: string
    filters: readonly TechFilter[]
  }) {
  const { t: text } = useTranslation('catalog')
  const client = useQueryClient()
  const prefetch = () =>
    void client.prefetchQuery(getGetCompanyQueryOptions(company.slug, { query: profileQuery(company.slug) }))
  const highlighted = (t: string) => filters.some(filter => filter.tech === t) || (query.trim() && matches(t, query))
  const tech = [...company.tech].sort((a, b) => Number(!!highlighted(b)) - Number(!!highlighted(a)))
  const identity = (
    <div className="identity">
      <div className="brandmark">
        <Logo name={company.name} lazy={lazy} />
      </div>
      <div>
        <h3>{company.name}</h3> <span className="domain">{company.domain}</span>
      </div>
    </div>
  )
  return (
    <ActionCard
      className="card"
      href={companyPath(company.slug)}
      state={{ fromCatalog: true }}
      onIntent={prefetch}
      identity={identity}
      label={text('viewStack', { company: company.name, domain: company.domain })}
    >
      <IconButton
        className="save"
        label={text('saveCompany', { company: company.name })}
        aria-pressed={saved}
        disabled={disabled || pending}
        focusableWhenDisabled={pending}
        ref={recoverBookmark}
        onClick={() => toggle(company, !saved)}
      >
        <Bookmark fill={saved ? 'currentColor' : 'none'} />
      </IconButton>
      <TileRow tech={tech}>
        {name => (
          <TechTile
            index={index}
            key={name}
            name={name}
            company={company}
            matched={!!highlighted(name)}
            lazy={lazy}
            select={select}
          />
        )}
      </TileRow>
      <div className="cardfoot">
        <span>{text('technologyCount', { count: tech.length })}</span>
        <ArrowUpRight size="var(--icon-lg)" />
      </div>
    </ActionCard>
  )
})

export const TechnologyCard = memo(function TechnologyCard({
  name,
  countLabel,
  lazy,
  category,
  select,
}: {
  name: string
  countLabel: string
  lazy: boolean
  category: string | null
  select: (name: string, category: string | null) => void
}) {
  return (
    <ActionCard className="techcard card" onClick={() => select(name, category)}>
      <span className="brandmark">
        <Logo name={name} lazy={lazy} />
      </span>
      <span>
        <strong>{name}</strong>
        <span className="domain">{countLabel}</span>
      </span>
      <ChevronRight size="var(--icon-trailing)" />
    </ActionCard>
  )
})

const revealAnimations = new Set(['placeholder-out', 'content-in', 'logo-in'])

export function useCatalogTransition(pending: boolean, section: string, catalog: RefObject<HTMLElement | null>) {
  const [visibleFor, setVisibleFor] = useState<string | null>(null)
  const visible = visibleFor === section
  if (visibleFor !== null && !visible) setVisibleFor(null)
  useEffect(() => {
    if (pending === visible) return
    if (pending) {
      const timer = window.setTimeout(() => setVisibleFor(section), uiMetrics.catalogShimmerDelay)
      return () => window.clearTimeout(timer)
    }
    const finish = () => setVisibleFor(null)
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    reduced.addEventListener('change', finish)
    let timer: number
    let frame = requestAnimationFrame(() => {
      if (reduced.matches) return finish()
      timer = window.setTimeout(() => {
        frame = requestAnimationFrame(checkReveal)
      }, uiMetrics.catalogRevealHold)
    })
    function checkReveal() {
      const grid = catalog.current?.querySelector('.cards[data-loading=reveal]')
      const running = grid
        ?.getAnimations({ subtree: true })
        .some(
          animation =>
            animation instanceof CSSAnimation &&
            revealAnimations.has(animation.animationName) &&
            animation.playState === 'running',
        )
      if (running) frame = requestAnimationFrame(checkReveal)
      else finish()
    }
    return () => {
      reduced.removeEventListener('change', finish)
      cancelAnimationFrame(frame)
      window.clearTimeout(timer)
    }
  }, [catalog, pending, section, visible])
  return visible
}

function CatalogSkeletons({ companies, count = maxSkeletons }: { companies: boolean; count?: number }) {
  const title = companies ? <h3 aria-hidden="true" className="skeleton-line" /> : <strong className="skeleton-line" />
  const labels = (
    <div>
      {title}
      <span className="domain skeleton-line" />
    </div>
  )
  const logo = <span className="brandmark" />
  return Array.from({ length: Math.min(maxSkeletons, count) }, (_, i) =>
    companies ? (
      <div key={i} className="ui-card card skeleton" aria-hidden="true">
        <div className="stretched">
          <div className="identity">
            {logo}
            {labels}
          </div>
        </div>
        <TileRow />
        <div className="cardfoot">
          <span className="skeleton-line" />
          <span className="skeleton-icon" />
        </div>
      </div>
    ) : (
      <div key={i} className="ui-card card techcard skeleton" aria-hidden="true">
        {logo}
        {labels}
      </div>
    ),
  )
}

export function CatalogCards({
  companies,
  layout,
  pending,
  placeholders,
  count,
  children,
}: {
  companies: boolean
  layout: 'grid' | 'list'
  pending: boolean
  placeholders: boolean
  count: number
  children: ReactNode
}) {
  const { t: text } = useTranslation('catalog')
  const revealing = placeholders && count > 0
  const phase = pending ? (placeholders ? 'shimmer' : 'waiting') : revealing ? 'reveal' : undefined
  return (
    <div
      className={`cards ${layout}`}
      aria-busy={pending}
      aria-label={pending ? text('catalogLoading') : undefined}
      data-loading={phase}
      role="group"
    >
      {pending && <CatalogSkeletons companies={companies} />}
      {children}
      {revealing && (
        <div className={`cards ${layout} skeleton-overlay`} aria-hidden="true">
          <CatalogSkeletons companies={companies} count={count} />
        </div>
      )}
    </div>
  )
}
