import { once } from 'node:events'

import { createServer } from 'vite'

const [api, auth, cacheDir] = process.argv.slice(2)
if (!/^http:\/\/127\.0\.0\.1:\d+$/.test(api) || !/^127\.0\.0\.1:\d+$/.test(auth) || !cacheDir) {
  throw new Error('Use make test-auth-ui')
}

const vite = await createServer({
  cacheDir,
  envDir: false,
  envPrefix: [],
  server: {
    host: '127.0.0.1',
    watch: null,
    hmr: false,
    fs: { allow: [process.cwd(), cacheDir] },
    proxy: {
      '/api/': { target: api },
      '/auth/': {
        target: `http://${auth}`,
        changeOrigin: true,
        rewrite: path => path.replace(/^\/auth/, ''),
      },
    },
  },
})
try {
  const server = vite.httpServer
  const listening = once(server, 'listening')
  server.listen(0, '127.0.0.1')
  await listening
  process.env.APP_URL = `http://127.0.0.1:${server.address().port}/`
  process.env.AUTH_ADDRESS = auth
  await import('./auth-ui.mjs')
} finally {
  await vite.close()
}
