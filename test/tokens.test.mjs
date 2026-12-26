import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'

const src = new URL('../src/', import.meta.url)
const read = name => readFileSync(new URL(name, src), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
const theme = read('tokens.css')
const entries = [...theme.matchAll(/(--[\w-]+)\s*:\s*([^;{}]+);/g)].map(([, name, value]) => [name, value])
const tokens = new Map(entries)
const references = css => [...css.matchAll(/var\(\s*(--[\w-]+)/g)].map(match => match[1])
const cssFiles = readdirSync(src, { recursive: true })
  .filter(path => path.endsWith('.css') && path !== 'tokens.css')
  .map(path => path.replaceAll('\\', '/'))

test('design tokens have unique names and resolve without cycles', () => {
  assert.match(read('index.css'), /@import ['"]\.\/tokens\.css['"]/)
  assert.equal(tokens.size, entries.length)
  const checked = new Set()
  function check(name, path = []) {
    if (checked.has(name)) return
    assert.ok(tokens.has(name), 'Missing ' + name)
    assert.ok(!path.includes(name), [...path, name].join(' -> '))
    for (const ref of references(tokens.get(name))) check(ref, [...path, name])
    checked.add(name)
  }
  for (const name of tokens.keys()) check(name)
  check('--brand')
})

test('component styles use defined variables and keep color literals in tokens.css', () => {
  for (const file of [...cssFiles, 'components/Avatar.jsx']) {
    const css = read(file)
    const local = new Set([...css.matchAll(/(--[\w-]+)\s*:/g)].map(match => match[1]))
    for (const name of references(css)) {
      assert.ok(tokens.has(name) || local.has(name), file + ' uses undefined ' + name)
    }
    assert.doesNotMatch(css, /#[0-9a-f]{3,8}\b|\b(?:rgba?|hsla?|oklch)\(/i, file)
  }
})
