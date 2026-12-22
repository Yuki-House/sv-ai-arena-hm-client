import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { build, relayOrigin } from '../tools/build.mjs'

test('require an HTTPS relay origin', () => {
  assert.equal(relayOrigin(' https://relay.example/ '), 'https://relay.example')
  for (const url of ['', 'http://relay.example', 'https://u:p@relay.example', 'https://relay.example/api',
    'https://relay.example/?key=x', 'https://relay.example#x']) assert.throws(() => relayOrigin(url))
})

test('only release assets are built, with a single configured API endpoint', () => {
  build('https://relay.example')
  assert.match(readFileSync('dist/home/scripts/common.js', 'utf8'), /const API_BASE = "https:\/\/relay\.example";/)
  assert.match(readFileSync('public/home/scripts/common.js', 'utf8'), /const API_BASE = "";/)
  assert.ok(!existsSync('dist/worker.mjs'))
  for (const entry of readdirSync('dist', { recursive: true }).filter(p => p.endsWith('.html'))) {
    const html = readFileSync('dist/' + entry, 'utf8')
    for (const [, ref] of html.matchAll(/(?:src|href)="([^"#]+)"/g)) {
      if (!/^https:|^data:/.test(ref)) assert.ok(existsSync(new URL(ref, 'file://' + process.cwd() + '/dist/' + entry)), ref)
    }
  }
})
