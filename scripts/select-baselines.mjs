// Validates the `pages` input of e2e-snapshots.yml (read from $PAGES) and
// hands the later steps two outputs:
//   names — the selected baselines, comma-separated; empty means all of them
//   grep  — the matching Playwright --grep; empty when names is
//
// Exits 1 on a malformed or unknown name, before anything is regenerated.
// No dependencies: the workflow runs it ahead of `npm ci` so a typo fails fast.

import { appendFileSync, readdirSync } from 'node:fs'
import { basename, join } from 'node:path'
import { grepFor, parsePages } from './baseline-filter.mjs'

const SHOTS_DIR = join('e2e', '__screenshots__')

const known = readdirSync(SHOTS_DIR, { recursive: true })
  .filter((file) => file.endsWith('.png'))
  .map((file) => basename(file, '.png'))

let names
try {
  names = parsePages(process.env.PAGES ?? '', known)
} catch (err) {
  console.error(`::error title=Invalid pages input::${err.message}`)
  process.exit(1)
}

const outputs = `names=${names.join(',')}\ngrep=${grepFor(names)}\n`
if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, outputs)
console.log(outputs)
