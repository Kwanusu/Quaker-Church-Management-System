import { readFileSync } from 'node:fs'
import { loadEnv } from 'vite'
import { validateRelease } from './validate-release.mjs'

validateRelease(loadEnv('production', '.', 'VITE_'), readFileSync('wrangler.jsonc', 'utf8'))
