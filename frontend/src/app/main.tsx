import '@fontsource-variable/inter'
import './style.css'

import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { createRoot } from 'react-dom/client'

import { CatalogPage } from './catalog-page'
import { LanguageProvider } from './language'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60_000,
      gcTime: 15 * 60_000,
      retry: (failures, error) => failures < 1 && (!('status' in error) || Number(error.status) >= 500),
      retryDelay: 500,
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
