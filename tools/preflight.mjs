import { relayOrigin } from './build.mjs'
import { setTimeout as wait } from 'node:timers/promises'
import { fileURLToPath } from 'node:url'

export async function verifyRelay(endpoint, origin) {
  const headers = ['x-api-key', 'x-agent-index', 'content-type']
  const response = await fetch(relayOrigin(endpoint) + '/api/join-game?waitSeconds=8', {
    method: 'OPTIONS', redirect: 'error', signal: AbortSignal.timeout(6000),
    headers: { Origin: origin, 'Access-Control-Request-Method': 'POST', 'Access-Control-Request-Headers': headers.join(', ') }
  })
  const values = name => (response.headers.get('access-control-allow-' + name) || '').toLowerCase().split(/,\s*/)
  if (!response.ok || response.headers.get('access-control-allow-origin') !== origin ||
      !values('methods').includes('post') || !headers.every(h => values('headers').includes(h))) {
    throw Error('Relay preflight failed. Check the Worker URL and Pages origin.')
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const endpoint = process.env.CLOUDFLARE_WORKER_URL?.trim() || process.env.RELAY_URL
  for (let attempt = 1; ; attempt++) {
    try {
      await verifyRelay(endpoint, process.env.PAGES_ORIGIN)
      break
    } catch (error) {
      if (attempt >= 6) throw error
      await wait(5000)
    }
  }
}
