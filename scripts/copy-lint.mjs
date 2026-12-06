// Copy lint: checks every visitor-facing string in src/i18n.ts with Vale.
//
// Why: most of this site's text is written with Claude, and readers spot
// AI-sounding copy (em dashes, "not X, it's Y", "seamless", "au cœur de") in
// a second. The rules live in .vale/styles; VOICE.md explains them.
//
// How: Vale lints prose files, not TypeScript, so this reads the FR and EN
// objects in i18n.ts with the TypeScript parser, writes each string as its
// own paragraph to .copylint/copy.{fr,en}.txt, runs Vale on both, and maps every
// alert back to its key and line in i18n.ts.
//
// Usage: node scripts/copy-lint.mjs [--only handoff,hero] [--json]
// Exits 1 on any error or warning. Suggestions are printed but never fail.
// Vale: on PATH, or VALE_BIN=path/to/vale.

import { execFileSync } from 'node:child_process'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import ts from 'typescript'

const CATALOG = 'src/i18n.ts'
const OUT = '.copylint'
const args = process.argv.slice(2)
const only = args.includes('--only') ? args[args.indexOf('--only') + 1].split(',') : null
const asJson = args.includes('--json')

const src = readFileSync(CATALOG, 'utf8')
const sf = ts.createSourceFile(CATALOG, src, ts.ScriptTarget.Latest, true)

// Template literals keep their text; ${…} becomes "N" so Vale sees a sentence.
function textOf(node) {
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) return node.text
  if (ts.isTemplateExpression(node))
    return node.head.text + node.templateSpans.map((s) => 'N' + s.literal.text).join('')
  return null
}

// Strings that are not prose: paths, URLs, ids, CSS-ish tokens.
const notProse = (s) =>
  !/[a-zà-ÿ]/i.test(s) ||
  /^(\/|https?:|#|mailto:)/.test(s) ||
  (/^[\w.-]+$/.test(s) && /[-_.]/.test(s))

function collect(lang, obj) {
  const out = []
  const walk = (node, path) => {
    if (ts.isObjectLiteralExpression(node)) {
      for (const p of node.properties)
        if (ts.isPropertyAssignment(p))
          walk(p.initializer, [...path, p.name.getText(sf).replace(/['"]/g, '')])
    } else if (ts.isArrayLiteralExpression(node)) {
      node.elements.forEach((e, i) => walk(e, [...path, String(i)]))
    } else if (
      ts.isAsExpression(node) ||
      ts.isSatisfiesExpression?.(node) ||
      ts.isParenthesizedExpression(node)
    ) {
      walk(node.expression, path)
    } else {
      const text = textOf(node)
      if (text == null || notProse(text)) return
      // `id` values are anchors, not copy.
      if (path.at(-1) === 'id') return
      const key = path.join('.')
      if (only && !only.some((o) => key === o || key.startsWith(o + '.'))) return
      out.push({
        lang,
        key,
        line: sf.getLineAndCharacterOfPosition(node.getStart(sf)).line + 1,
        text: text.replace(/\s+/g, ' ').trim(),
      })
    }
  }
  walk(obj, [])
  return out
}

const roots = {}
sf.forEachChild((n) => {
  if (!ts.isVariableStatement(n)) return
  for (const d of n.declarationList.declarations) {
    const name = d.name.getText(sf)
    if ((name === 'FR' || name === 'EN') && d.initializer) roots[name.toLowerCase()] = d.initializer
  }
})
if (!roots.fr || !roots.en)
  throw new Error(`${CATALOG}: expected top-level const FR and const EN objects`)

mkdirSync(OUT, { recursive: true })
const entries = { fr: collect('fr', roots.fr), en: collect('en', roots.en) }
const lineMap = {}
for (const lang of ['fr', 'en']) {
  // One string per paragraph (blank line between), so no rule matches across two strings.
  // Line 2i+1 of the file is entry i.
  writeFileSync(join(OUT, `copy.${lang}.txt`), entries[lang].map((e) => e.text).join('\n\n') + '\n')
  lineMap[lang] = entries[lang]
}

const vale = process.env.VALE_BIN || 'vale'
let raw
try {
  raw = execFileSync(
    vale,
    ['--output=JSON', '--no-exit', join(OUT, 'copy.fr.txt'), join(OUT, 'copy.en.txt')],
    { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 },
  )
} catch (e) {
  if (e.code === 'ENOENT') {
    console.error('copy-lint: Vale not found. Install it (see VOICE.md) or set VALE_BIN.')
    process.exit(2)
  }
  throw e
}

const alerts = []
for (const [file, list] of Object.entries(JSON.parse(raw || '{}'))) {
  const lang = /fr\.txt$/.test(file) ? 'fr' : 'en'
  for (const a of list) {
    const entry = lineMap[lang][(a.Line - 1) / 2]
    if (!entry) continue
    alerts.push({
      lang,
      key: entry.key,
      line: entry.line,
      level: a.Severity,
      rule: a.Check,
      match: a.Match,
      message: a.Message,
      text: entry.text,
    })
  }
}
alerts.sort((a, b) => a.line - b.line)

if (asJson) {
  console.log(JSON.stringify({ checked: entries.fr.length + entries.en.length, alerts }, null, 2))
} else {
  const icon = { error: '✖', warning: '▲', suggestion: '·' }
  for (const a of alerts)
    console.log(
      `${icon[a.level]} ${CATALOG}:${a.line} [${a.lang}] ${a.key}\n    ${a.rule}: ${a.message}`,
    )
  const count = (l) => alerts.filter((a) => a.level === l).length
  console.log(
    `\n${entries.fr.length + entries.en.length} strings checked: ${count('error')} errors, ${count('warning')} warnings, ${count('suggestion')} suggestions`,
  )
}
process.exit(alerts.some((a) => a.level !== 'suggestion') ? 1 : 0)
