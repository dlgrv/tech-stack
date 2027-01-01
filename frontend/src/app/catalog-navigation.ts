import { useCallback, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react'

import { uiMetrics } from '../ui'
import { type TechFilter, toggleTechFilter } from './catalog-results'

const compactLayout = matchMedia(`(max-width: ${uiMetrics.compactLayout}px)`)
function subscribeLayout(onChange: () => void) {
  compactLayout.addEventListener('change', onChange)
  return () => compactLayout.removeEventListener('change', onChange)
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
    reset,
    select,
    catalog,
    filterButton,
  }
}
