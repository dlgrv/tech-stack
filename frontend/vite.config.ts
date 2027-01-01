import { execFileSync } from 'node:child_process'
import { readFileSync, readdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { applyPatch } from 'diff'
import { defineConfig, normalizePath, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

function liquidGlass(): Plugin {
  const dir = resolve('patches/liquid-glass')
  const patches = new Map(readdirSync(dir).filter(f => f.endsWith('.patch')).map(f => [
    normalizePath(resolve('src/vendor/liquid-glass', f.slice(0, -6))), resolve(dir, f),
  ]))
  return {
    name: 'tech-stack:liquid-glass',
    enforce: 'pre',
    load(id) {
      const patch = patches.get(id)
      if (!patch) return
      this.addWatchFile(patch)
      const code = applyPatch(readFileSync(id, 'utf8'), readFileSync(patch, 'utf8'))
      if (code === false) this.error(`Liquid Glass patch no longer applies: ${patch}`)
      return code
    },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'liquid-glass.LICENSE.txt', source: readFileSync('src/vendor/liquid-glass/LICENSE') })
    },
  }
}

// Only ship product names from reviewed applications, not research or full profiles.
function productSearch(): Plugin {
  type Profile = { slug: string, sources: { uses?: { product?: string }[] }[] }
  return {
    name: 'tech-stack:product-search',
    config(_, { command, isPreview }) {
      if (isPreview) return
      let companies: Profile[]
      try {
        companies = JSON.parse(execFileSync('go', ['run', './cmd/export-catalog'], {
          cwd: '../backend', encoding: 'utf8', maxBuffer: 16 * 1024 * 1024,
        }))
      } catch (error) {
        if (command !== 'serve' || (error as NodeJS.ErrnoException).code !== 'ENOENT') throw error
        console.warn('Go unavailable: local search will not include product names.')
        companies = []
      }
      const products = companies.map(({ slug, sources }) => {
        const names = sources.flatMap(s => (s.uses ?? []).map(u => u.product).filter(Boolean))
        return [slug, [...new Set(names)]]
      })
      return { define: { __COMPANY_PRODUCTS__: JSON.stringify(products) } }
    },
  }
}

export default defineConfig({
  plugins: [productSearch(), liquidGlass(), react(), tailwindcss()],
  server: {
    proxy: {
      '/api/': 'http://127.0.0.1:8080',
      '/auth/': { target: 'http://127.0.0.1:9999', changeOrigin: true, rewrite: path => path.slice('/auth'.length) },
    },
  },
  build: { rollupOptions: { output: { manualChunks(id) {
    if (id.includes('/@ui-sdk/')) return 'ui-sdk'
    if (id.includes('/src/vendor/liquid-glass/')) return 'liquid-glass'
  } } } }
})
