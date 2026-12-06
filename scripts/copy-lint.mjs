// Copy lint: checks every visitor-, client- and email-facing string with Vale.
//
// Why: most of this site's text is written with Claude, and readers spot
// AI-sounding copy (em dashes, "not X, it's Y", "seamless", "au cœur de") in
// a second. The rules live in .vale/styles; VOICE.md explains them.
//
// How: Vale lints prose files, not TypeScript, so this reads the code with
// the TypeScript parser, writes each string as its own paragraph to
// .copylint/copy.{fr,en}.txt, runs Vale on both, and maps every alert back
// to its file and line. It reads:
//   1. src/i18n.ts, the FR and EN objects (where all UI copy belongs);
//   2. text that stays in place on purpose, in src/ and functions/:
//      - `{ fr: …, en: … }` objects (bilingual data records, server copy),
//      - `bi('fr…', 'en…')` calls (the site map's node labels),
//      - `lang === 'fr' ? … : …` and `isEn ? … : …` ternaries (emails, meta),
//      - JSX text inside components named …Fr / …En (Pia, a legal document
//        kept as JSX so a juriste can read it straight).
//
// Usage: node scripts/copy-lint.mjs [--only handoff,hero,functions/] [--json]
// Exits 1 on any error or warning. Suggestions are printed but never fail.
// Vale: on PATH, or VALE_BIN=path/to/vale.

import { execFileSync } from 'node:child_process'
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, relative, sep } from 'node:path'
import ts from 'typescript'

const CATALOG = 'src/i18n.ts'
const IN_PLACE_DIRS = ['src', 'functions']
const OUT = '.copylint'
const args = process.argv.slice(2)
const only = args.includes('--only') ? args[args.indexOf('--only') + 1].split(',') : null
const asJson = args.includes('--json')

// Template literals keep their text; ${…} becomes "N" so Vale sees a sentence.
function textOf(node, sf) {
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) return node.text
  if (ts.isTemplateExpression(node))
    return node.head.text + node.templateSpans.map((s) => 'N' + s.literal.text).join('')
  if (ts.isJsxText(node)) return node.getText(sf)
  return null
}

// Strings that are not prose: paths, URLs, ids, CSS classes, single tokens.
const notProse = (s) =>
  !/[a-zà-ÿ]/i.test(s) ||
  /^(\/|https?:|#|mailto:|\?|&)/.test(s) ||
  (/^[\w.-]+$/.test(s) && /[-_.]/.test(s)) ||
  (/^[a-z0-9-]+( [a-z0-9-]+)*$/.test(s.trim()) && /--|__/.test(s))

// Code-ish tokens aren't prose: `code`, paths, file names, addresses, and an
// English UI label quoted inside French text (« Email me when… », Stripe's
// own button) would trip the word rules. Vale sees "X" in their place.
const ENGLISH_LABEL = /^[A-Za-z0-9 '’.,→>-]+$/
const mask = (s) =>
  s
    .replace(/`[^`]*`|<code>.*?<\/code>/g, 'X')
    .replace(/«\s*([^«»]+?)\s*»/g, (m, inner) => (ENGLISH_LABEL.test(inner) ? '« X »' : m))
    .replace(/\S+[/@]\S*|\S*[/@]\S+|\b[\w-]+\.(?:tsx?|mjs|js|json|md|toml|com|ca|dev)\b/g, 'X')

const entries = { fr: [], en: [] }
function add(lang, file, sf, node, key) {
  const raw = textOf(node, sf)
  if (raw == null) return
  const text = mask(raw.replace(/\s+/g, ' ').trim())
  if (!text || notProse(text)) return
  const line = sf.getLineAndCharacterOfPosition(node.getStart(sf)).line + 1
  if (only && !only.some((o) => key === o || key.startsWith(o + '.') || file.startsWith(o))) return
  entries[lang].push({ lang, file, line, key, text })
}

const isText = (n) =>
  ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n) || ts.isTemplateExpression(n)

// Every string literal under `node`, skipping property names, import paths,
// and arguments of calls that take ids or class names.
function eachText(node, fn) {
  const visit = (n) => {
    if (isText(n)) {
      const p = n.parent
      if (ts.isPropertyAssignment(p) && p.name === n) return
      if (ts.isImportDeclaration(p) || ts.isExportDeclaration(p)) return
      if (ts.isElementAccessExpression(p)) return
      if (ts.isBinaryExpression(p) && /^={2,3}|!={1,2}$/.test(p.operatorToken.getText())) return
      if (ts.isJsxAttribute(p) && !/^(title|alt|aria-label|placeholder)$/.test(p.name.getText()))
        return
      fn(n)
    }
    if (ts.isTemplateExpression(n)) return
    ts.forEachChild(n, visit)
  }
  visit(node)
}

// --- 1. the catalog --------------------------------------------------------
{
  const sf = ts.createSourceFile(
    CATALOG,
    readFileSync(CATALOG, 'utf8'),
    ts.ScriptTarget.Latest,
    true,
  )
  const walk = (lang, node, path) => {
    if (ts.isObjectLiteralExpression(node)) {
      for (const p of node.properties)
        if (ts.isPropertyAssignment(p))
          walk(lang, p.initializer, [...path, p.name.getText(sf).replace(/['"]/g, '')])
    } else if (ts.isArrayLiteralExpression(node)) {
      node.elements.forEach((e, i) => walk(lang, e, [...path, String(i)]))
    } else if (
      ts.isAsExpression(node) ||
      ts.isSatisfiesExpression(node) ||
      ts.isParenthesizedExpression(node)
    ) {
      walk(lang, node.expression, path)
    } else if (path.at(-1) !== 'id') {
      // Plain strings, and the strings inside small functions (plurals, dates).
      if (isText(node)) add(lang, CATALOG, sf, node, path.join('.'))
      else eachText(node, (n) => add(lang, CATALOG, sf, n, path.join('.')))
    }
  }
  let found = 0
  sf.forEachChild((n) => {
    if (!ts.isVariableStatement(n)) return
    for (const d of n.declarationList.declarations) {
      const name = d.name.getText(sf)
      if ((name === 'FR' || name === 'EN') && d.initializer) {
        walk(name.toLowerCase(), d.initializer, [])
        found++
      }
    }
  })
  if (found !== 2) throw new Error(`${CATALOG}: expected top-level const FR and const EN objects`)
}

// --- 2. text kept in place -------------------------------------------------
const files = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((d) => {
    const p = join(dir, d.name)
    if (d.isDirectory()) return d.name === 'node_modules' ? [] : files(p)
    return /\.tsx?$/.test(d.name) && !/\.(test|spec)\.tsx?$/.test(d.name) ? [p] : []
  })
const langOf = (cond) => {
  // `isEn`, `isFr`
  if (ts.isIdentifier(cond) && /^is(En|Fr)$/.test(cond.text))
    return cond.text.slice(2).toLowerCase()
  // `lang === 'fr'`, `x.lang === "en"`, `'fr' === lang`
  if (
    !ts.isBinaryExpression(cond) ||
    cond.operatorToken.kind !== ts.SyntaxKind.EqualsEqualsEqualsToken
  )
    return null
  const lit = [cond.left, cond.right].find((s) => ts.isStringLiteral(s))
  const other = [cond.left, cond.right].find((s) => !ts.isStringLiteral(s))
  if (!lit || !other || !/\blang(uage)?$/i.test(other.getText())) return null
  return lit.text === 'fr' || lit.text === 'en' ? lit.text : null
}
for (const abs of IN_PLACE_DIRS.flatMap((d) => files(d))) {
  const file = relative('.', abs).split(sep).join('/')
  if (file === CATALOG) continue
  const src = readFileSync(abs, 'utf8')
  if (!/\bfr\b|lang|Fr\b|En\b/.test(src)) continue
  const sf = ts.createSourceFile(
    abs,
    src,
    ts.ScriptTarget.Latest,
    true,
    abs.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS,
  )
  const visit = (n) => {
    // { fr: …, en: … }
    if (ts.isObjectLiteralExpression(n)) {
      const props = n.properties.filter(ts.isPropertyAssignment)
      const fr = props.find((p) => p.name.getText(sf) === 'fr')
      const en = props.find((p) => p.name.getText(sf) === 'en')
      if (fr && en) {
        eachText(fr.initializer, (t) => add('fr', file, sf, t, 'fr/en'))
        eachText(en.initializer, (t) => add('en', file, sf, t, 'fr/en'))
        return
      }
    }
    // bi('fr…', 'en…')
    if (ts.isCallExpression(n) && n.expression.getText(sf) === 'bi' && n.arguments.length === 2) {
      eachText(n.arguments[0], (t) => add('fr', file, sf, t, 'bi'))
      eachText(n.arguments[1], (t) => add('en', file, sf, t, 'bi'))
      return
    }
    // lang === 'fr' ? A : B
    if (ts.isConditionalExpression(n)) {
      const l = langOf(n.condition)
      if (l) {
        const other = l === 'fr' ? 'en' : 'fr'
        eachText(n.whenTrue, (t) => add(l, file, sf, t, 'ternary'))
        eachText(n.whenFalse, (t) => add(other, file, sf, t, 'ternary'))
        return
      }
    }
    // function PiaSentryFr() { … JSX … }
    if (ts.isFunctionDeclaration(n) && n.name && /[a-z](Fr|En)$/.test(n.name.text)) {
      const l = n.name.text.endsWith('Fr') ? 'fr' : 'en'
      const jsx = (m) => {
        if (ts.isJsxText(m)) add(l, file, sf, m, n.name.text)
        ts.forEachChild(m, jsx)
      }
      jsx(n)
      eachText(n, (t) => add(l, file, sf, t, n.name.text))
      return
    }
    ts.forEachChild(n, visit)
  }
  visit(sf)
}

// --- Vale ------------------------------------------------------------------
mkdirSync(OUT, { recursive: true })
for (const lang of ['fr', 'en']) {
  // One string per paragraph (blank line between), so no rule matches across
  // two strings. Line 2i+1 of the file is entry i.
  writeFileSync(join(OUT, `copy.${lang}.txt`), entries[lang].map((e) => e.text).join('\n\n') + '\n')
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
for (const [path, list] of Object.entries(JSON.parse(raw || '{}'))) {
  const lang = /fr\.txt$/.test(path) ? 'fr' : 'en'
  for (const a of list) {
    const entry = entries[lang][(a.Line - 1) / 2]
    if (!entry) continue
    alerts.push({ ...entry, level: a.Severity, rule: a.Check, match: a.Match, message: a.Message })
  }
}
alerts.sort((a, b) => a.file.localeCompare(b.file) || a.line - b.line)

const checked = entries.fr.length + entries.en.length
if (asJson) {
  console.log(JSON.stringify({ checked, alerts }, null, 2))
} else {
  const icon = { error: '✖', warning: '▲', suggestion: '·' }
  for (const a of alerts)
    console.log(
      `${icon[a.level]} ${a.file}:${a.line} [${a.lang}] ${a.key}\n    ${a.rule}: ${a.message}`,
    )
  const count = (l) => alerts.filter((a) => a.level === l).length
  console.log(
    `\n${checked} strings checked: ${count('error')} errors, ${count('warning')} warnings, ${count('suggestion')} suggestions`,
  )
}
process.exit(alerts.some((a) => a.level !== 'suggestion') ? 1 : 0)
