// Page prerender — npm `postbuild`, runs automatically after `vite build`.
//
// The app is a client-rendered SPA: nothing meaningful paints until the JS
// bundle loads, parses and renders. This script snapshots the real
// browser-rendered DOM of the homepage, the public gallery, the question form
// and a few static copy pages (PAGES in prerender-pages.mjs) to static HTML so
// content paints immediately (FCP/LCP) and crawlers see the page they asked
// for; the SPA then boots over it. Gallery data comes from a build-time fetch
// of the live /api/public/projects, injected into the home and gallery pages
// as a JSON seed the SPA also boots from (src/lib/prerenderSeed.ts) so
// snapshot and first render agree.
//
// Why a browser snapshot, not react-dom/server SSR: the app already runs
// perfectly in a browser, so this needs zero app refactor and risks no
// window/document-during-render crashes or hydration-mismatch debugging.
// `main.tsx` keeps `createRoot().render()` (not `hydrateRoot`) — the
// prerendered HTML gives the fast paint, then React re-renders `#root`.
//
// Render-blocking head resources are also folded out so the prerendered
// content paints on the first network response, with nothing blocking:
//
//   1. Critical CSS — `styles.css` builds into one ~236 KB stylesheet that
//      covers every route. A render-blocking <link> to it gates first paint
//      behind the whole bundle; inlining all of it just moves that weight
//      into the HTML. Instead `beasties` walks the prerendered DOM and
//      inlines ONLY the rules this page uses, then rewrites the <link> to
//      load the full sheet AFTER paint. Small first paint, the rest streams
//      in behind it.
//   2. theme-bootstrap.js — the render-blocking `<script src>` in <head> is
//      inlined too.
//
// The CSP `script-src` has no `'unsafe-inline'`, so every inlined script
// (theme-bootstrap, the CSS loader beasties injects) is authorised by its
// sha256 — computed here and patched into dist/_headers, self-maintaining.
//
// The SPA-fallback sharp edge: `public/_redirects` is `/* /index.html 200`,
// so every non-file route serves index.html, which is the prerendered FR
// homepage. Only the routes in PAGES have a file of their own; any other deep
// route still shows the homepage until the router boots. dist/app.html is
// the inlined clean shell — currently unused by routing (the `/app.html`
// fallback looped on Cloudflare's .html-stripping; see PLAN_PRERENDER.md),
// kept for the clean-shell follow-up.
//
// Fail-soft: if any snapshot fails or comes out wrong (snapshotProblems), none
// is written. dist/index.html is left as the Vite-built shell, every route
// falls back to it, and the script exits 0. A deploy must never be blocked by
// prerender — a slower-but-correct SPA homepage beats a failed deploy.

import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import Beasties from 'beasties'
import { chromium } from 'playwright'
import { preview } from 'vite'
import { PAGES, lockForm, snapshotProblems } from './prerender-pages.mjs'

const DIST = join(process.cwd(), 'dist')
const INDEX = join(DIST, 'index.html')
const APP_SHELL = join(DIST, 'app.html')
const HEADERS = join(DIST, '_headers')
const THEME_BOOTSTRAP = join(DIST, 'theme-bootstrap.js')

// The live gallery data, fetched from production at build time. With it, the
// prerendered pages carry the real cards (titles + taglines — the SEO
// content), and the same JSON is injected into the pages marked `seed` as
// <script id="projects-seed" type="application/json"> so React's first
// render (src/lib/prerenderSeed.ts) matches the snapshot exactly. Without it
// (first-ever deploy, prod unreachable from CI), everything falls back to
// the old skeleton-freeze behavior — fail-soft, never a blocked deploy.
// Two origins, tried in order. The custom domain sits behind the zone's bot
// protection, which 403'd the GitHub-runner fetch on the first deploy (Node
// default UA + datacenter IP); the pages.dev origin serves the same
// Functions outside those rules and is a seeded tenant domain. A browser-ish
// UA is sent either way — this is our own build fetching our own public
// endpoint, not a scraper.
const PROJECTS_API_ORIGINS = ['https://marcportal.com', 'https://marc-portal.pages.dev']

async function fetchProjectsSeed() {
  for (const origin of PROJECTS_API_ORIGINS) {
    try {
      const res = await fetch(`${origin}/api/public/projects`, {
        signal: AbortSignal.timeout(15_000),
        headers: {
          'user-agent': 'Mozilla/5.0 (prerender; +https://marcportal.com) marc-portal-build',
          accept: 'application/json',
        },
      })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const body = await res.text()
      const parsed = JSON.parse(body)
      if (!Array.isArray(parsed?.projects)) throw new Error('unexpected shape')
      console.log(
        `prerender: projects seed fetched from ${origin} (${parsed.projects.length} cards)`,
      )
      return body
    } catch (err) {
      console.warn(
        `prerender: projects seed fetch from ${origin} failed:`,
        err instanceof Error ? err.message : String(err),
      )
    }
  }
  console.warn('prerender: no seed origin answered, falling back to skeleton freeze')
  return null
}

/** Inject the seed as a non-executable JSON script tag. `<` is escaped so
 *  payload content can never close the tag; application/json is inert, so
 *  no CSP hash is needed (inlineScriptHashes skips non-JS types). */
function injectProjectsSeed(html, payload) {
  if (!payload) return html
  const tag = `<script id="projects-seed" type="application/json">${payload.replace(/</g, '\\u003c')}</script>`
  return html.replace('</body>', `${tag}</body>`)
}

/**
 * Replace every same-origin `<link rel="stylesheet">` with an inline
 * `<style>` carrying the file's contents. Used only for the app.html clean
 * shell — the real prerendered pages get critical-CSS treatment instead.
 * A stylesheet that can't be read locally is left as a <link> untouched.
 */
function inlineStylesheets(html) {
  return html.replace(/<link\b[^>]*>/gi, (tag) => {
    if (!/\brel\s*=\s*["']?stylesheet\b/i.test(tag)) return tag
    const href = /\bhref\s*=\s*["']([^"']+)["']/i.exec(tag)?.[1]
    // Only same-origin, root-absolute asset paths map to a dist file.
    if (!href || !href.startsWith('/')) return tag
    try {
      const css = readFileSync(join(DIST, href.split('?')[0]), 'utf8')
      return `<style>${css}</style>`
    } catch {
      return tag
    }
  })
}

/** Replace the render-blocking `<script src="/theme-bootstrap.js">` with an
 *  inline copy. Returns the html unchanged if the tag isn't present. */
function inlineThemeBootstrap(html, js) {
  return html.replace(
    /<script\b[^>]*\bsrc=["']\/theme-bootstrap\.js["'][^>]*><\/script>/i,
    () => `<script>${js}</script>`,
  )
}

/**
 * Inline the page's critical CSS and defer the full stylesheet.
 *
 * webfonts.css is inlined whole, up front, as critical: it is only ~3 KB of
 * @font-face and gates text paint. Beasties can't tell those families are
 * used — the app reaches them through CSS variables (var(--display) etc.) —
 * so left to itself it would defer the entire font layer. We inline it and
 * pass `reduceInlineStyles: false` so beasties leaves that <style> alone.
 *
 * Beasties then walks the prerendered DOM, inlines only the app-CSS rules
 * the page actually uses, and (preload: 'js-lazy') rewrites the <link> to
 * load the rest after paint via a tiny injector <script> — the loaded sheet
 * starts at `media="print"` so it never blocks, then swaps to `media="all"`.
 *
 * allowRules force-keeps the night-theme rules: the snapshot is captured in
 * day mode, so `[data-theme="night"]` selectors match nothing in the DOM —
 * without this a night-mode visitor would flash cream before the deferred
 * sheet lands. Same for the scroll-direction header states.
 */
async function applyCriticalCss(html) {
  const withFonts = html.replace(/<link\b[^>]*\bhref=["']\/fonts\/webfonts\.css["'][^>]*>/i, () => {
    try {
      return `<style>${readFileSync(join(DIST, 'fonts', 'webfonts.css'), 'utf8')}</style>`
    } catch {
      return '' // fail-soft: drop the tag rather than ship a dangling ref
    }
  })
  const beasties = new Beasties({
    path: DIST,
    publicPath: '',
    preload: 'js-lazy',
    reduceInlineStyles: false,
    pruneSource: false,
    allowRules: [/\[data-theme/, /\[data-scroll-direction/],
    logLevel: 'warn',
  })
  return beasties.process(withFonts)
}

/**
 * Load `url` in a real browser, wait until the page has fully painted,
 * and return its complete static HTML (doctype + rendered <html>). The
 * stylesheet <link> is left intact for applyCriticalCss to process.
 */
async function snapshot(browser, url, { waitFor, projectsPayload }) {
  const page = await browser.newPage()
  const origin = new URL(url).origin
  try {
    // One route handler owns all request policy:
    //
    //   1. Cross-origin → abort. With seeded cards, the gallery pages mount
    //      live iframes to the showcased builds; a prerender must not fan
    //      out network calls to eight external apps (slow, nondeterministic,
    //      and a CI leak). Aborted frames fail fast; the cards keep their
    //      OG-image layer, which is the state a crawler should see anyway.
    //   2. /api/public/projects → fulfilled with the build-time payload, so
    //      the snapshot carries the real cards. When the seed fetch failed,
    //      the request is held pending instead (never fulfilled/aborted):
    //      that freezes FeaturedProjects/Projects in their *loading*
    //      skeleton — matching React's seedless first render — rather than
    //      the backendless error panel. (This hold is also why
    //      waitUntil:'networkidle' can't be used below.)
    //   3. Everything else same-origin → continue; the other backendless
    //      fetches (/capacity, /vouches, /tenant) fail fast into their
    //      neutral frozen states.
    await page.route('**/*', (route) => {
      const reqUrl = new URL(route.request().url())
      if (reqUrl.origin !== origin) return route.abort()
      if (reqUrl.pathname.startsWith('/api/public/projects')) {
        if (projectsPayload) {
          return route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: projectsPayload,
          })
        }
        return // hold pending — see above
      }
      return route.continue()
    })
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30_000 })
    await page.waitForSelector(waitFor, { timeout: 30_000 })
    // Webfonts resolved, so the snapshot reflects the final layout.
    await page.evaluate(() => document.fonts.ready)
    // Let the other backendless fetches (/capacity, /vouches, /tenant) reject
    // and settle into their neutral frozen states before we read the DOM —
    // networkidle used to give us this for free.
    await page.waitForTimeout(600)
    // outerHTML omits the doctype — prepend it so the file is a valid
    // standards-mode document. The <script type="module"> tag stays in the
    // captured markup, so the SPA still boots and re-renders over the
    // snapshot. The post-useEffect <head> (title, meta description, og tags)
    // is baked in too — an SEO bonus for crawlers that don't run JS.
    const outer = await page.evaluate(() => document.documentElement.outerHTML)
    return '<!doctype html>\n' + outer
  } finally {
    await page.close()
  }
}

/** Write `html` to `out` atomically — a temp file renamed into place, so a
 *  crash mid-write can never leave a half-written HTML file in dist/.
 *
 *  Windows (the CI e2e runner) throws EPERM/EACCES/EBUSY on rename-over-existing
 *  when a scanner or file watcher is briefly holding the destination handle.
 *  That is a transient lock, not a corrupt build — but an unretried throw here
 *  bubbles to the fail-soft in snapshot() and leaves the PLAIN Vite shell in
 *  dist, which renders different page heights and flaked the visual-regression
 *  gate (projects-error.png, a11y) with no real change. Retry the rename
 *  briefly; if the lock never clears, write directly — non-atomic but correct,
 *  which beats silently shipping the stale shell. A genuine (non-lock) error
 *  still throws, so a real failure keeps fail-softing as before. */
function writeAtomic(out, html) {
  mkdirSync(join(out, '..'), { recursive: true })
  const tmp = out + '.tmp'
  writeFileSync(tmp, html, 'utf8')
  const transient = new Set(['EPERM', 'EACCES', 'EBUSY'])
  for (let attempt = 0; ; attempt++) {
    try {
      renameSync(tmp, out)
      return
    } catch (err) {
      if (!transient.has(err?.code)) throw err
      if (attempt >= 9) {
        writeFileSync(out, html, 'utf8')
        rmSync(tmp, { force: true })
        return
      }
      sleepSync(100) // let the scanner/watcher release the handle, then retry
    }
  }
}

/** Block the thread for `ms`. This is a build script with no event loop to keep
 *  responsive, so a synchronous wait between Windows rename retries is fine. */
function sleepSync(ms) {
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms)
}

/** sha256-… for every inline, executable `<script>` in `html`. The strict
 *  CSP `script-src` has no `'unsafe-inline'`, so each inlined script —
 *  theme-bootstrap and the CSS loader beasties injects — must be hash-listed.
 *  Skips `src=` scripts (`'self'` covers them) and non-JS data blocks like
 *  `application/ld+json`, which `script-src` does not gate. */
function inlineScriptHashes(html) {
  const hashes = []
  const re = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi
  let m
  while ((m = re.exec(html))) {
    const attrs = m[1]
    if (/\bsrc=/i.test(attrs)) continue
    const type = /\btype=["']?([^"'\s>]+)/i.exec(attrs)?.[1]?.toLowerCase()
    if (type && !['module', 'text/javascript', 'application/javascript'].includes(type)) {
      continue
    }
    hashes.push('sha256-' + createHash('sha256').update(m[2]).digest('base64'))
  }
  return hashes
}

/** Add any not-yet-present `'sha256-…'` to the CSP `script-src` in
 *  dist/_headers so the inlined scripts pass the strict policy. */
function addCspHashes(hashes) {
  let headers
  try {
    headers = readFileSync(HEADERS, 'utf8')
  } catch {
    return
  }
  const missing = [...new Set(hashes)].filter((h) => !headers.includes(h))
  if (missing.length === 0) return
  const inject = missing.map((h) => `'${h}'`).join(' ') + ' '
  writeFileSync(HEADERS, headers.replace(/(script-src )/, `$1${inject}`), 'utf8')
}

async function main() {
  // Phase 1a — write the clean shell FIRST: the Vite-built index.html with
  // stylesheets inlined, empty #root. Done before anything else so a later
  // failure can't leave it missing.
  writeAtomic(APP_SHELL, inlineStylesheets(readFileSync(INDEX, 'utf8')))
  console.log('prerender: dist/app.html written (inlined clean shell)')

  let server
  let browser
  try {
    // `vite preview` serves dist/ exactly as built, with the SPA fallback —
    // so a route with no file yet serves index.html and the router renders the
    // page, just as Cloudflare Pages does for any route we don't prerender.
    //
    // Port 0 (OS-assigned), never 4173: this script runs as `postbuild` INSIDE
    // Playwright's webServer command (`npm run build && npm run preview`).
    // Playwright polls 4173 for readiness while the build runs, so a prerender
    // preview on 4173 answered that probe, the suite started, then this server
    // closed and the first specs died with ERR_CONNECTION_REFUSED until the
    // real preview came up (the en-atelier / en-goodbye a11y reds on #62).
    // `base` below reads the real port from resolvedUrls, so any port works.
    server = await preview({
      preview: { port: 0, strictPort: true },
      logLevel: 'warn',
    })
    const base = server.resolvedUrls?.local?.[0]?.replace(/\/$/, '')
    if (!base) throw new Error('vite preview did not resolve a local URL')

    browser = await chromium.launch()

    const projectsPayload = await fetchProjectsSeed()

    // Capture every page first; only write once ALL succeed, so a failure on
    // one route never leaves a half-updated set of prerendered shells.
    const captured = []
    for (const entry of PAGES) {
      const { path, waitFor, seed } = entry
      let html = await snapshot(browser, base + path, { waitFor, projectsPayload })
      if (seed) html = injectProjectsSeed(html, projectsPayload)
      // Before the critical-CSS pass, so beasties sees the final markup.
      html = lockForm(html, entry)
      captured.push({ entry, html })
      console.log(`prerender: captured ${path} (${html.length} bytes)`)
    }

    // Inline critical CSS + theme-bootstrap. Done only here, on the success
    // path: a fail-soft shell keeps the external <link>/<script src>, which
    // the CSP already allows.
    const themeJs = readFileSync(THEME_BOOTSTRAP, 'utf8')
    const processed = []
    for (const { entry, html } of captured) {
      let page = await applyCriticalCss(html)
      page = inlineThemeBootstrap(page, themeJs)
      // Checked on the final HTML and before the first write, so one bad page
      // takes the fail-soft path below instead of shipping.
      const problems = snapshotProblems(page, entry)
      if (problems.length > 0) throw new Error(`${entry.path}: ${problems.join('; ')}`)
      processed.push({ out: join(DIST, entry.out), html: page })
      console.log(`prerender: processed ${entry.out} (${page.length} bytes, critical CSS inlined)`)
    }

    // Authorise every inlined script (theme-bootstrap + the beasties CSS
    // loader) in the CSP before the HTML that depends on it goes live.
    addCspHashes(processed.flatMap((p) => inlineScriptHashes(p.html)))
    for (const { out, html } of processed) writeAtomic(out, html)
    const paths = PAGES.map((p) => p.path).join(', ')
    console.log(`prerender: ${PAGES.length} page shells written (${paths})`)
  } catch (err) {
    // Fail-soft. dist/index.html is still the Vite-built shell (we only
    // overwrite it at the very end, after every snapshot succeeds), so the
    // site stays correct as a plain SPA. Never block the deploy.
    console.warn('prerender: snapshot failed, leaving the Vite-built shell in place')
    console.warn(err instanceof Error ? err.stack : String(err))
  } finally {
    if (browser) await browser.close()
    if (server) await new Promise((resolve) => server.httpServer.close(resolve))
  }
}

await main()
process.exit(0)
