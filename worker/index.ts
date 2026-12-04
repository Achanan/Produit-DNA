import { GET, POST } from '../api/adapt.ts'

/** Cloudflare Worker: static files come from dist, this only answers /api/adapt. */
export default {
  async fetch(request: Request, env: { ASSETS: { fetch(r: Request): Promise<Response> } }): Promise<Response> {
    if (new URL(request.url).pathname !== '/api/adapt') return env.ASSETS.fetch(request) // the French 404 page
    if (request.method === 'GET') return GET()
    if (request.method === 'POST') return POST(request)
    return new Response(null, { status: 405, headers: { allow: 'GET, POST' } })
  },
}
