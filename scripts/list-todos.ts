// Lists every TODO value left in the content file, plus local asset paths ("/screens/x.webp")
// whose file is missing from public/. Exits 1 if any remain (launch gate, step 12.1).
// Run: node scripts/list-todos.ts
import { existsSync } from 'node:fs'
import * as data from '../src/data/portfolio.ts'
import { isTodo } from '../src/lib/todo.ts'

const publicDir = new URL('../public', import.meta.url)
const found: string[] = []

const walk = (value: unknown, path: string): void => {
  if (isTodo(value)) found.push(path)
  else if (typeof value === 'string' && /^\/[\w/.-]+\.\w+$/.test(value) && !existsSync(new URL(`.${value}`, `${publicDir.href}/`)))
    found.push(`${path} (missing file public${value})`)
  else if (Array.isArray(value)) value.forEach((v, i) => walk(v, `${path}[${i}]`))
  else if (value && typeof value === 'object')
    for (const [k, v] of Object.entries(value)) walk(v, `${path}.${k}`)
}

for (const [name, value] of Object.entries(data)) walk(value, name)

console.log(found.length ? found.join('\n') : 'No TODOs left.')
process.exitCode = found.length ? 1 : 0
