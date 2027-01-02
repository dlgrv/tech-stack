import '@fontsource-variable/inter'
import './style.css'

import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { createRoot } from 'react-dom/client'

import { CatalogPage } from './catalog-page'
import { LanguageProvider } from './language'

const minuteMs = 60_000
const queryFreshnessMs = 5 * minuteMs
const unusedQueryRetentionMs = 15 * minuteMs
const retryDelayMs = 500
const maxRetries = 1

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: queryFreshnessMs,
      gcTime: unusedQueryRetentionMs,
      retry: (failures, error) => failures < maxRetries && (!('status' in error) || Number(error.status) >= 500),
      retryDelay: retryDelayMs,
    },
  },
})
createRoot(document.getElementById('root')!).render(
  <QueryClientProvider client={queryClient}>
    <LanguageProvider>
      <CatalogPage />
    </LanguageProvider>
  </QueryClientProvider>,
)
