import { verifyRelay } from "../tools/preflight.mjs"
import { test } from 'node:test'
import assert from 'node:assert/strict'
import worker from '../worker.mjs'

const env = { ALLOWED_ORIGIN: 'https://site.example' }
const auth = { 'X-Api-Key': 'test', 'X-Agent-Index': '1', 'content-type': 'application/json' }
const call = (path, method = 'GET', headers = {}, body) => worker.fetch(new Request('https://relay.example/api/' + path, {
  method, headers: { origin: env.ALLOWED_ORIGIN, ...headers }, body
}), env)

test('preflight validates the browser origin, request headers and route', async () => {
  const options = { 'access-control-request-method': 'POST', 'access-control-request-headers': 'X-Api-Key, Content-Type, X-Agent-Index' }
  const run = extra => call('join-game?waitSeconds=8', 'OPTIONS', { ...options, ...extra })
  const res = await run()
  assert.equal(res.status, 204)
  assert.equal(res.headers.get('access-control-allow-origin'), env.ALLOWED_ORIGIN)
  const other = await run({ origin: 'https://site.example.evil.invalid' })
  assert.equal(other.status, 403)
  assert.equal(other.headers.get('access-control-allow-origin'), null)
  assert.equal((await run({ 'access-control-request-headers': 'authorization' })).status, 403)
  assert.equal((await run({ 'access-control-request-method': 'GET' })).status, 404)
})

test('read routes only forward the credentials they require', async t => {
  const fn = t.mock.method(globalThis, 'fetch', async (url, init) => {
    assert.equal(new URL(url).origin, 'https://api.sv-ai-arena.dev')
    assert.equal(init.headers.has('cookie'), false)
    assert.equal(init.headers.has('authorization'), false)
    assert.equal(init.headers.has('x-agent-index'), false)
    assert.equal(init.headers.has('x-api-key'), url.endsWith('/agent/user-key'))
    return Response.json([], { headers: { 'set-cookie': 'a=b' } })
  })
  const paths = ['agent/user-key', 'leaderboard?scope=agents&page=1&pageSize=20', 'games?status=finished',
    'agents/test/games?pageSize=1', 'users/test/games?pageSize=1', 'agents/test/games?status=finished&pageSize=50&page=1']
  for (const path of paths) {
    const res = await call(path, 'GET', { ...auth, cookie: 'a=b', authorization: 'ignored' })
    assert.equal(res.status, 200)
    assert.equal(res.headers.get('cache-control'), 'no-store')
    assert.equal(res.headers.get('set-cookie'), null)
  }
  assert.equal(fn.mock.callCount(), paths.length)
})

test('battle paths preserve the request, agent and upstream action errors', async t => {
  const body = JSON.stringify({ expectedSeq: 1, actionType: 'end_turn' })
  t.mock.method(globalThis, 'fetch', async (url, init) => {
    assert.equal(init.redirect, 'manual')
    assert.equal(init.headers.get('x-api-key'), 'test')
    assert.equal(init.headers.get('x-agent-index'), '1')
    assert.equal(init.body, init.method === 'POST' ? body : undefined)
    return Response.json({ code: 'conflict' }, { status: 409 })
  })
  for (const path of ['join-game?waitSeconds=8', 'matchmaking/ticket_1?waitSeconds=8', 'games/g/state',
    'games/g/state?afterSeq=42&waitSeconds=10', 'games/g/action']) {
    const res = path.includes('/state') ? await call(path, 'GET', auth) : await call(path, 'POST', auth, body)
    assert.equal(res.status, 409)
    assert.equal((await res.json()).code, 'conflict')
  }
})

test('invalid requests never reach the API', async t => {
  const fn = t.mock.method(globalThis, 'fetch', async () => Response.json({}))
  for (const path of ['agent/user-key/1/archive', 'agent/user-key/1/rotate-key', 'games/a/resign',
    'join-game?waitSeconds=8&url=https://other.example', 'matchmaking/a%2fb?waitSeconds=8']) {
    assert.equal((await call(path, 'POST', auth, '{}')).status, 404)
  }
  assert.equal((await call('agent/user-key')).status, 401)
  assert.equal((await call('games/g/state', 'GET', { 'x-api-key': 'test' })).status, 400)
  for (const body of ['[0]', '{', JSON.stringify({ text: 'a'.repeat(16384) })]) {
    assert.equal((await call('games/g/action', 'POST', auth, body)).status, 400)
  }
  assert.equal(fn.mock.callCount(), 0)
})

test('block redirects, HTML and network failures', async t => {
  for (const response of [Response.redirect('https://other.example'), new Response('html'), null]) {
    const fn = t.mock.method(globalThis, 'fetch', async () => {
      if (!response) throw Error('network')
      return response
    })
    const res = await call('agent/user-key', 'GET', auth)
    assert.equal(res.status, 502)
    assert.equal(res.headers.get('location'), null)
    fn.mock.restore()
  }
})

test('deployment check sends only an unauthenticated OPTIONS request', async t => {
  t.mock.method(globalThis, 'fetch', async (url, init) => {
    assert.equal(init.method, 'OPTIONS')
    assert.equal(new Headers(init.headers).has('x-api-key'), false)
    return worker.fetch(new Request(url, init), env)
  })
  await verifyRelay('https://relay.example', env.ALLOWED_ORIGIN)
  await assert.rejects(verifyRelay('https://relay.example', 'https://wrong.example'), /preflight failed/)
})
