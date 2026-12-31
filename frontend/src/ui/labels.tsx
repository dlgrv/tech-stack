import { createContext, useContext, useMemo, type ReactNode } from 'react'

const english = {
  theme: 'Theme',
  light: 'Light',
  dark: 'Dark',
  system: 'System',
  clearSearch: 'Clear search',
  close: 'Close',
  notifications: 'Notifications',
  showLess: 'Show less',
  clear: 'Clear',
  loading: 'Loading',
}

export type UiLabels = typeof english
const LabelsContext = createContext(english)

export function useUiLabels() {
  return useContext(LabelsContext)
}

export function UiLabelsProvider({ labels, children }: { labels: Partial<UiLabels>, children: ReactNode }) {
  const inherited = useUiLabels()
  const value = useMemo(() => ({ ...inherited, ...labels }), [inherited, labels])
  return <LabelsContext.Provider value={value}>{children}</LabelsContext.Provider>
}
