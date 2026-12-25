import test from 'node:test'
import assert from 'node:assert/strict'
import { validateRelease } from '../validate-release.mjs'

const env = { VITE_TENANT_BASE_DOMAIN: 'example.org', VITE_API_URL: 'https://api.example.org' }
const routes = JSON.stringify({ routes: [
  { pattern: 'example.org/*', zone_name: 'example.org' },
  { pattern: '*.example.org/*', zone_name: 'example.org' },
] })

test('accepts matching apex and wildcard routes', () => validateRelease(env, routes))
test('rejects missing or mismatched routes', () => {
  assert.throws(() => validateRelease(env, routes.replace('*.example.org', '*.wrong.org')))
  assert.throws(() => validateRelease(env, routes.replace('example.org"', 'wrong.org"')))
  assert.throws(() => validateRelease({ ...env, VITE_TENANT_BASE_DOMAIN: 'yourdomain.com' }, routes))
})
test('rejects missing, insecure or incorrect API origins', () => {
  for (const VITE_API_URL of ['', 'http://api.example.org', 'https://example.org', 'https://api.example.org/api']) {
    assert.throws(() => validateRelease({ ...env, VITE_API_URL }, routes))
  }
})
