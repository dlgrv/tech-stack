import { useCallback, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react'

import { uiMetrics } from '../ui'
import { keepFocus } from '../ui/core'
import { type TechFilter, toggleTechFilter } from './catalog-results'

const compactLayout = matchMedia(`(max-width: ${uiMetrics.compactLayout}px)`)
function subscribeLayout(onChange: () => void) {
  const update = () => {
    if (compactLayout.matches) {
      const tabs = document.activeElement?.closest('.layouttabs')
      tabs?.closest('.controls')?.querySelector<HTMLElement>('.sortbutton')?.focus()
    }
    onChange()
  }
  compactLayout.addEventListener('change', update)
  return () => compactLayout.removeEventListener('change', update)
}

export function useCatalogNavigation(slug: string | null, categories: readonly string[] | undefined) {
  const [section, setSection] = useState<'companies' | 'technologies'>('companies')
  const [preferredLayout, setLayout] = useState<'grid' | 'list'>('grid')
  const compact = useSyncExternalStore(subscribeLayout, () => compactLayout.matches)
  const layout = compact ? 'grid' : preferredLayout
  const [onlySaved, setOnlySaved] = useState(false)
  const [query, setQuery] = useState('')
  const [filters, setFilters] = useState<TechFilter[]>([])
  const [menu, setMenu] = useState<'about' | 'filters' | null>(null)
  const [category, setCategory] = useState<string | null>(null)
  if (categories && category && !categories.includes(category)) setCategory(null)
  const clearFilters = useCallback(() => setFilters([]), [])
  const reset = useCallback(() => {
    setQuery('')
    clearFilters()
    setCategory(null)
    setOnlySaved(false)
    setMenu(null)
  }, [clearFilters])
  const changeSection = useCallback(
    (view: typeof section) => {
      setSection(view)
      reset()
    },
    [reset],
  )
  const showSaved = (next: boolean) => {
    changeSection('companies')
    setOnlySaved(next)
  }
  if (slug !== null && menu !== null) setMenu(null)
  const catalog = useRef<HTMLElement>(null)
  const filterButton = useRef<HTMLButtonElement>(null)
  const revealResults = useRef(false)
  useLayoutEffect(() => {
    if (slug !== null || revealResults.current) return
    const frame = requestAnimationFrame(() => {
      const active = document.activeElement
      if (active?.matches('.wordmark:focus-visible, .stretched:focus-visible'))
        active.scrollIntoView({ block: 'nearest' })
    })
    return () => cancelAnimationFrame(frame)
  }, [slug])
  useLayoutEffect(() => {
    if (!revealResults.current || slug !== null) return
    const frame = requestAnimationFrame(() => {
      revealResults.current = false
      filterButton.current?.focus({ preventScroll: true })
      catalog.current?.scrollIntoView({ block: 'start' })
    })
    return () => cancelAnimationFrame(frame)
  }, [filters, slug])
  const select = useCallback(
    (t: string, role?: string | null) => {
      revealResults.current = true
      changeSection('companies')
      setFilters([{ tech: t, category: role ?? undefined }])
    },
    [changeSection],
  )
  const toggleFilter = (choice: TechFilter) => setFilters(current => toggleTechFilter(current, choice))
  return {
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
    reset: () => {
      reset()
      keepFocus(
        () => catalog.current?.querySelector<HTMLElement>('.cards a.stretched, .cards button.techcard') ?? undefined,
      )
    },
    select,
    catalog,
    filterButton,
  }
}
