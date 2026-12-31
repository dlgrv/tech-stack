import { defineConfig } from 'orval'

export default defineConfig({
  catalog: {
    input: '../backend/internal/transport/api/spec/api.yaml',
    output: {
      target: 'src/lib/api/generated/catalog.ts',
      client: 'react-query',
      httpClient: 'fetch',
      formatter: 'prettier',
      urlEncodeParameters: true,
      override: {
        fetch: { includeHttpResponseReturnType: false, forceSuccessResponse: true },
      },
    },
  },
})
