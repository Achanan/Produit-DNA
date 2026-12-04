import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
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

export default defineConfig(({ mode }) => {
  const { ANTHROPIC_API_KEY } = loadEnv(mode, process.cwd(), 'ANTHROPIC_')
  if (ANTHROPIC_API_KEY) process.env.ANTHROPIC_API_KEY ||= ANTHROPIC_API_KEY
  return {
    base: './',
    plugins: [react(), tailwindcss(), api()],
    build: {
      rollupOptions: {
        // One real page per product, plus the home page.
        input: ['index.html', 'chaussettes.html', 'velo.html', 'tente.html'],
        output: { manualChunks: (id: string) => (id.includes('framer-motion') || id.includes('motion-dom') ? 'motion' : undefined) },
      },
    },
  }
})
