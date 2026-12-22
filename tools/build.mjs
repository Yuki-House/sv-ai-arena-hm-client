import { cpSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { Script } from 'node:vm'

export function relayOrigin(value) {
  const raw = value?.trim()
  if (!/^https:\/\/[a-z0-9.-]+(?::\d+)?\/?$/i.test(raw || '')) {
    throw new Error('Set a trusted HTTPS Worker origin without path, query or credentials.')
  }
  const url = new URL(raw)
  if (url.origin === process.env.PAGES_ORIGIN) throw new Error('Use a separate Worker origin.')
  return url.origin
}

export function build(value) {
  const origin = relayOrigin(value)
  const input = 'public/home/scripts/common.js'
  const source = readFileSync(input, 'utf8')
  const token = 'const API_BASE = "";'
  if (source.split(token).length !== 2) throw new Error('Missing or duplicate API configuration')
  for (const entry of readdirSync('public', { withFileTypes: true, recursive: true })) {
    const path = entry.parentPath + '/' + entry.name
    if (entry.name.startsWith('.') || entry.isSymbolicLink()) throw new Error('Unexpected path: ' + path)
    if (entry.isDirectory()) continue
    if (!entry.isFile() || !/\.(css|js|html|svg|webp)$/.test(path)) throw new Error('Unexpected file: ' + path)
    if (path.endsWith('.webp')) continue
    const data = readFileSync(path, 'utf8')
    if (/sva_user_[\w-]{15,}|github_pat_|ghp_[\w]{20,}|CLOUDFLARE_API_TOKEN/.test(data)) {
      throw new Error('Unexpected release content: ' + path)
    }
    if (path.endsWith('.js')) new Script(data, { filename: path })
  }
  rmSync('dist', { recursive: true, force: true })
  cpSync('public', 'dist', { recursive: true })
  writeFileSync('dist/home/scripts/common.js', source.replace(token, 'const API_BASE = ' + JSON.stringify(origin) + ';'))
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  build(process.env.CLOUDFLARE_WORKER_URL?.trim() || process.env.RELAY_URL)
}
