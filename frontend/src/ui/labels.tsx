import { createContext, type ReactNode, useContext, useMemo } from 'react'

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

export function UiLabelsProvider({ labels, children }: { labels: Partial<UiLabels>; children: ReactNode }) {
  const inherited = useUiLabels()
  const value = useMemo(() => ({ ...inherited, ...labels }), [inherited, labels])
  return <LabelsContext.Provider value={value}>{children}</LabelsContext.Provider>
}

export function StableLabel({ reserve, children }: { reserve: string | string[]; children: ReactNode }) {
  const labels = typeof reserve === 'string' ? [reserve] : reserve
  return (
    <span className="ui-stable-label">
      {labels.map((label, index) => (
        <span key={index} aria-hidden data-reserve={label} />
      ))}
      <span>{children}</span>
    </span>
  )
}
