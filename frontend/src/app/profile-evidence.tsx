import { ArrowUpRight, ChevronDown } from 'lucide-react'
import { type ReactNode, useLayoutEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

import type { Application, Source } from '../lib/api/generated/catalog'
import { Button, Chip, focusSelectedTab, Link, StableLabel, Tabs, useModalScrollRef } from '../ui'
import { useLanguage } from './language'
import { localName } from './text'

export function Sources({ sources }: { sources: readonly Source[] }) {
  const lang = useLanguage()
  return sources.map(s => {
    const note = s.translations?.[lang]?.note
    return (
      <Link key={s.url} className="source" href={s.url} external>
        <strong lang="en">
          {s.title} <ArrowUpRight size="var(--icon-md)" />
        </strong>
        <p lang={note ? lang : 'en'}>{note ?? s.note}</p>
        <span>{new URL(s.url).hostname}</span>
      </Link>
    )
  })
}

function useQuoteAnchor() {
  const modalScroll = useModalScrollRef()
  const release = useRef<(() => void) | undefined>(undefined)
  const lang = useLanguage()
  useLayoutEffect(() => () => release.current?.(), [lang])
  return (button: HTMLElement) => {
    const results = button.closest<HTMLElement>('.profile-results')
    if (!results) return
    const scroller = getComputedStyle(results).overflowY === 'auto' ? results : modalScroll?.current
    if (!scroller) return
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

function ApplicationRow({
  item,
  title,
  anchor,
}: {
  item: Application
  title?: string
  anchor: ReturnType<typeof useQuoteAnchor>
}) {
  const lang = useLanguage()
  const { t } = useTranslation('profile')
  const { component, purpose } = item.translations?.[lang] ?? {}
  const hostname = new URL(item.url).hostname
  const [expanded, setExpanded] = useState(false)
  const restore = useRef<(() => void) | undefined>(undefined)
  useLayoutEffect(() => {
    restore.current?.()
    restore.current = undefined
  }, [expanded])
  return (
    <article className="application">
      <div className="application-heading">
        {(component || item.component) && <h4 lang={component ? lang : 'en'}>{component ?? item.component}</h4>}
        {item.platform && <span className="platform">{localName(item.platform, lang)}</span>}
      </div>
      <div className="application-tech">{item.tech.join(' · ')}</div>
      <p lang={purpose ? lang : 'en'}>{purpose ?? item.purpose}</p>
      <div className="citation">
        <Link href={item.url} external aria-label={title ? `${hostname} — ${title}` : undefined}>
          <span title={title}>{hostname}</span> <ArrowUpRight size="var(--icon-sm)" />
        </Link>
        {item.date && (
          <time dateTime={item.date} title={t('publicationDate')}>
            {item.date}
          </time>
        )}
        <Button
          variant="plain"
          aria-expanded={expanded}
          onClick={event => {
            restore.current = anchor(event.currentTarget)
            setExpanded(!expanded)
          }}
        >
          {t('quote')} <ChevronDown size="var(--icon-sm)" />
        </Button>
      </div>
      {expanded && (
        <blockquote lang="en" cite={item.url}>
          {item.evidence}
        </blockquote>
      )}
    </article>
  )
}

function Applications({ items, sources }: { items: readonly Application[]; sources: readonly Source[] }) {
  const { t } = useTranslation('profile')
  const anchor = useQuoteAnchor()
  const titles = new Map(sources.map(s => [s.url, s.title]))
  const byProduct = new Map<string, ReactNode[]>()
  const occurrences = new Map<string, number>()
  for (const item of items) {
    const name = item.product || ''
    const group = byProduct.get(name) ?? []
    const identity = JSON.stringify([
      name,
      item.url,
      item.component,
      item.platform,
      item.purpose,
      item.tech,
      item.date,
      item.evidence,
    ])
    const occurrence = occurrences.get(identity) ?? 0
    occurrences.set(identity, occurrence + 1)
    group.push(
      <ApplicationRow anchor={anchor} key={`${identity}:${occurrence}`} item={item} title={titles.get(item.url)} />,
    )
    byProduct.set(name, group)
  }
  return [...byProduct].map(([product, entries]) => (
    <section key={product} className="product-group" aria-label={product || t('productUnspecified')}>
      <h3>
        {product || t('productUnspecified')} <small>{entries.length}</small>
      </h3>
      {entries}
    </section>
  ))
}

export type EvidenceView = 'applications' | 'sources'

type ProfileEvidenceProps = {
  scopedApplications: readonly Application[]
  filteredSources: readonly Source[]
  totalApplications: number
  totalSources: number
  product: string | null
  tech: string
  view: EvidenceView
  onViewChange: (view: EvidenceView) => void
  onClearSelection: () => void
  children: ReactNode
}

export function ProfileEvidence({
  scopedApplications,
  filteredSources,
  totalApplications,
  totalSources,
  product,
  tech,
  view,
  onViewChange,
  onClearSelection,
  children,
}: ProfileEvidenceProps) {
  const { t } = useTranslation('profile')
  const panel = useRef<HTMLDivElement>(null)
  const focusTab = useRef(false)
  useLayoutEffect(() => {
    if (!focusTab.current) return
    focusTab.current = false
    focusSelectedTab(panel.current)
  }, [view])
  const viewSources = () => {
    focusTab.current = true
    onViewChange('sources')
  }
  const items = scopedApplications.filter(a => !tech || a.tech.includes(tech))
  const urls = new Set(items.map(a => a.url))
  const references = product === null ? filteredSources : filteredSources.filter(s => urls.has(s.url))
  const additional = references.filter(s => !urls.has(s.url))
  const tabs = [
    {
      value: 'applications',
      label: t('applicationsTab', { total: items.length }),
      reserve: t('applicationsTab', { total: totalApplications }),
    },
    {
      value: 'sources',
      label: t('sourcesTab', { total: references.length }),
      reserve: t('sourcesTab', { total: totalSources }),
    },
  ] as const
  return (
    <div ref={panel} className="profile-evidence">
      <h2 className="sr-only">{t('stackDetails')}</h2>
      <span role="status" className="sr-only">
        {tabs.map(tab => tab.label).join(' · ')}
      </span>
      <Tabs
        aria-label={t('stackDetails')}
        value={view}
        onValueChange={onViewChange}
        options={tabs.map(({ value, label, reserve }) => ({
          value,
          label: <StableLabel reserve={reserve}>{label}</StableLabel>,
        }))}
      />
      {tech && (
        <div className="profile-selection">
          <Chip size="sm" variant="remove" aria-label={t('clearSelection', { tech })} onClick={onClearSelection}>
            {tech}
          </Chip>
          {children}
        </div>
      )}
      <div className="profile-results" key={JSON.stringify([product, tech, view])}>
        {view === 'sources' ? (
          <Sources sources={references} />
        ) : items.length ? (
          <>
            <Applications items={items} sources={references} />
            {additional.length > 0 && (
              <section className="additional-sources">
                <h2 className="profile-section">{t('additionalSources')}</h2>
                <Sources sources={additional} />
              </section>
            )}
          </>
        ) : (
          <p className="sub">
            {t('noApplications')}{' '}
            <Button variant="link" onClick={viewSources}>
              {t('viewSources')}
            </Button>
          </p>
        )}
      </div>
    </div>
  )
}
