import { appendFileSync, readFileSync } from 'node:fs'
import { relayOrigin } from './build.mjs'

const { CLOUDFLARE_ACCOUNT_ID: id, CLOUDFLARE_API_TOKEN: token, CLOUDFLARE_WORKER_URL: url, PAGES_ORIGIN } = process.env
if (!PAGES_ORIGIN?.startsWith('https://')) throw Error('HTTPS required for Pages')
if (!!id !== !!token) throw Error('Incomplete Cloudflare credentials')
if (url?.trim() || !token) relayOrigin(url)

if (token) {
  if (!/^[0-9a-f]{32}$/i.test(id) || /\s/.test(token)) throw Error('Invalid Cloudflare credentials')
  const name = readFileSync('wrangler.toml', 'utf8').match(/^name = "([a-z0-9-]+)"$/m)?.[1]
  if (!name) throw Error('Missing Worker name')
  const response = await fetch('https://api.cloudflare.com/client/v4/accounts/' + id + '/workers/scripts/' + name + '/deployments', {
    headers: { Authorization: 'Bearer ' + token }, redirect: 'error', signal: AbortSignal.timeout(15000)
  })
  if (!response.ok || !(await response.json()).success) throw Error('Worker access denied')
}
appendFileSync(process.env.GITHUB_OUTPUT, 'deploy_worker=' + Boolean(token) + '\n')
