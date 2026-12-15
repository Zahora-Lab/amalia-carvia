#!/usr/bin/env node
// Comprueba que `.env.example` está al día y no contiene secretos:
//  1. Cada variable PUBLIC_ usada en el frontend está documentada (y viceversa).
//  2. Las variables que parecen secretos (KEY, SECRET, TOKEN, PASSWORD, DSN) están vacías.
// La coherencia de las variables del backend la comprueba backend/tests/test_config.py.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const example = readFileSync(join(root, '.env.example'), 'utf8')

const entries = [...example.matchAll(/^([A-Z][A-Z0-9_]*)=(.*)$/gm)].map(
  ([, key = '', value = '']) => ({
    key,
    value: value.trim(),
  }),
)
const documented = new Set(
  entries.map((entry) => entry.key).filter((key) => key.startsWith('PUBLIC_')),
)

/** @type {Map<string, string>} */
const used = new Map()
const SKIP = new Set(['node_modules', 'dist', '.astro', 'coverage'])
/** @param {string} dir */
function walk(dir) {
  for (const name of readdirSync(dir)) {
    if (SKIP.has(name)) continue
    const path = join(dir, name)
    if (statSync(path).isDirectory()) walk(path)
    else if (/\.(ts|tsx|astro|mjs|js)$/.test(name)) {
      for (const [, key] of readFileSync(path, 'utf8').matchAll(/\b(PUBLIC_[A-Z0-9_]+)\b/g)) {
        if (key && !used.has(key)) used.set(key, relative(root, path))
      }
    }
  }
}
if (existsSync(join(root, 'frontend'))) walk(join(root, 'frontend'))

/** @type {string[]} */
const errors = []
for (const [key, file] of used) {
  if (!documented.has(key)) errors.push(`${key} se usa en ${file} pero no está en .env.example`)
}
for (const key of documented) {
  if (!used.has(key)) errors.push(`${key} está en .env.example pero ningún frontend la usa`)
}
for (const { key, value } of entries) {
  if (/(KEY|SECRET|TOKEN|PASSWORD|DSN)/.test(key) && value !== '') {
    errors.push(`${key} tiene un valor en .env.example: los secretos deben quedar vacíos`)
  }
}

if (errors.length > 0) {
  console.error(`✖ .env.example no está al día:\n  - ${errors.join('\n  - ')}`)
  process.exit(1)
}
console.log(`✔ .env.example al día (${documented.size} variables públicas, sin secretos)`)
