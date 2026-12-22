const upstream = 'https://api.sv-ai-arena.dev'
const allowedHeaders = ['content-type', 'x-api-key', 'x-agent-index']
const bodyLimit = 16384

function route(method, path) {
  if (method === 'GET') {
    if (path === '/api/agent/user-key') return 'profile'
    if (/^\/api\/games\/[\w-]{1,128}\/state(?:\?afterSeq=\d+&waitSeconds=10)?$/.test(path)) return 'battle'
    if (path === '/api/games?status=finished' ||
        /^\/api\/leaderboard\?scope=agents&page=[1-9]\d*&pageSize=20$/.test(path) ||
        /^\/api\/(?:agents|users)\/[\w-]{1,128}\/games\?pageSize=1$/.test(path) ||
        /^\/api\/agents\/[\w-]{1,128}\/games\?status=finished&pageSize=50&page=[1-9]\d*$/.test(path)) return 'public'
  }
  if (method === 'POST' &&
      /^\/api\/(?:(?:join-game|matchmaking\/[\w-]{1,128})\?waitSeconds=8|games\/[\w-]{1,128}\/action)$/.test(path)) return 'battle'
}

async function readBody(request) {
  if (!request.body || Number(request.headers.get('content-length')) > bodyLimit) return null
  const reader = request.body.getReader()
  const bytes = new Uint8Array(bodyLimit)
  let offset = 0
  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    if (offset + value.length > bodyLimit) {
      await reader.cancel()
      return null
    }
    bytes.set(value, offset)
    offset += value.length
  }
  const body = new TextDecoder('utf-8', { fatal: true }).decode(bytes.subarray(0, offset))
  const parsed = JSON.parse(body)
  return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? body : null
}

export default {
  async fetch(request, env) {
    const headers = new Headers({ 'cache-control': 'no-store', vary: 'Origin', 'x-content-type-options': 'nosniff' })
    const fail = (status, error) => Response.json({ error }, { status, headers })
    const origin = request.headers.get('origin')
    if (!origin || origin === 'null' || origin !== env.ALLOWED_ORIGIN) return fail(403, 'origin_denied')
    headers.set('access-control-allow-origin', origin)

    const preflight = request.method === 'OPTIONS'
    const method = preflight ? request.headers.get('access-control-request-method') : request.method
    const url = new URL(request.url)
    const path = url.pathname + url.search
    const scope = route(method, path)
    if (!scope) return fail(404, 'route_denied')
    if (preflight) {
      const names = request.headers.get('access-control-request-headers') || ''
      if (names && !names.split(',').every(name => allowedHeaders.includes(name.trim().toLowerCase()))) {
        return fail(403, 'header_denied')
      }
      headers.set('access-control-allow-methods', method)
      headers.set('access-control-allow-headers', allowedHeaders.join(', '))
      headers.set('access-control-max-age', '600')
      return new Response(null, { status: 204, headers })
    }

    const forward = new Headers({ accept: 'application/json' })
    if (scope !== 'public') {
      const key = request.headers.get('x-api-key')
      if (!key) return fail(401, 'missing_key')
      forward.set('x-api-key', key)
    }
    if (scope === 'battle') {
      const index = request.headers.get('x-agent-index')
      if (!/^[1-9]\d*$/.test(index)) return fail(400, 'invalid_agent')
      forward.set('x-agent-index', index)
    }
    let body
    if (method === 'POST') {
      if (!/^application\/json(?:;|$)/i.test(request.headers.get('content-type') || '')) return fail(415, 'json_required')
      body = await readBody(request).catch(() => null)
      if (!body) return fail(400, 'invalid_body')
      forward.set('content-type', 'application/json')
    }
    try {
      const response = await fetch(upstream + path, { method, headers: forward, body, redirect: 'manual', cache: 'no-store' })
      if (response.status >= 300 && response.status < 400) return fail(502, 'redirect_denied')
      if (!/^application\/(?:[\w.-]+\+)?json(?:;|$)/i.test(response.headers.get('content-type') || '')) {
        return fail(502, 'unexpected_response')
      }
      headers.set('content-type', 'application/json; charset=utf-8')
      return new Response(response.body, { status: response.status, headers })
    } catch {
      return fail(502, 'upstream_unavailable')
    }
  }
}
