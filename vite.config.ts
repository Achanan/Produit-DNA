import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { defineConfig, loadEnv, type Plugin } from 'vite'
import { GET, POST } from './api/adapt.ts'

/** Serves api/adapt.ts during `npm run dev` and `npm run preview`. */
function api(): Plugin {
  const handle = async (req: IncomingMessage, res: ServerResponse, next: () => void) => {
    if (req.url?.split('?')[0] !== '/api/adapt') return next()
    try {
      let body = ''
      for await (const part of req) if (body.length <= 4000) body += part
      const headers = new Headers()
      for (const k of ['origin', 'host']) if (typeof req.headers[k] === 'string') headers.set(k, req.headers[k])
      const r = req.method === 'POST' ? await POST(new Request('http://localhost/api/adapt', { method: 'POST', body, headers })) : GET()
      res.writeHead(r.status, { 'content-type': 'application/json', 'cache-control': 'no-store' }).end(await r.text())
    } catch {
      res.writeHead(500).end('{}')
    }
  }
  return { name: 'api', configureServer: (s) => { s.middlewares.use(handle) }, configurePreviewServer: (s) => { s.middlewares.use(handle) } }
}

/** Any address that is not a page or a file answers with public/404.html and the status 404, as in production. */
function notFound(): Plugin {
  // Vite has already turned /velo into /velo.html when that page exists.
  const isPage = (root: string, url = '/') => {
    try { return url.split('?')[0].endsWith('.html') && statSync(join(root, decodeURIComponent(url.split('?')[0]))).isFile() } catch { return false }
  }
  const handle = (root: string, page: string) => (req: IncomingMessage, res: ServerResponse, next: () => void) => {
    if (isPage(root, req.url)) return next()
    res.writeHead(404, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' }).end(req.method === 'HEAD' ? undefined : readFileSync(page))
  }
  return {
    name: 'not-found',
    // Returned functions run after Vite's own file serving.
    configureServer: (s) => () => { s.middlewares.use(handle(s.config.root, join(s.config.publicDir, '404.html'))) },
    configurePreviewServer: (s) => () => {
      const dist = join(s.config.root, s.config.build.outDir)
      s.middlewares.use(handle(dist, join(dist, '404.html')))
    },
  }
}

export default defineConfig(({ mode }) => {
  const { ANTHROPIC_API_KEY } = loadEnv(mode, process.cwd(), 'ANTHROPIC_')
  if (ANTHROPIC_API_KEY) process.env.ANTHROPIC_API_KEY ||= ANTHROPIC_API_KEY
  return {
    base: './',
    // Several pages: an unknown address must not fall back to the home page.
    appType: 'mpa',
    plugins: [react(), tailwindcss(), api(), notFound()],
    build: {
      rollupOptions: {
        // One real page per product, plus the home page.
        input: ['index.html', 'chaussettes.html', 'velo.html'],
        output: { manualChunks: (id: string) => (id.includes('framer-motion') || id.includes('motion-dom') ? 'motion' : undefined) },
      },
    },
  }
})
