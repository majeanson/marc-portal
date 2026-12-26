// Scanner-probe filter, run by _middleware.ts before the tenant lookup.
//
// Why this exists: public/_redirects ends in `/*  /index.html  200` (the SPA
// fallback), so every path that isn't a real file answers 200 with a copy of
// the homepage. Scanners hit /.env, /wp-admin/…, /phpinfo.php~,
// /webroot/index.php/_environment every day, and each one got a soft-404:
// a 200 that pollutes Cloudflare analytics and tells the scanner something
// answered. The middleware now turns these into a terse 404 instead, and
// does it before the D1 tenant query so a probe doesn't cost a read.
//
// Why a deny-list and not an allow-list of real routes: FR and EN routes are
// registered in parallel in src/router.tsx (no /:lang? param, on purpose), so
// a second list here would have to be kept in sync with ~100 paths and would
// drift the first time someone adds a page. Instead we only match shapes that
// can never be a page or a real asset of this app: dotfiles, server-side
// script/config extensions, the usual CMS/framework prefixes, and a raw quote
// (a scanner that scraped `"/assets/…"` out of our HTML with the quote still
// attached). Cloudflare's real-visitor top pages later showed more of the same
// still getting the 200 shell: /internal/config, bare /wp, /bk, /main, /new,
// and a literal route-pattern string /:id. None is a route in router.tsx, and
// real URLs never carry `:` or `*` in a segment, so those are denied too (the
// one-segment names stay exact, so a future /new-thing page is unaffected).
// The 2026-12-12 top pages added /phpinfo, /_profiler/phpinfo, /info and
// /config.json.save: a phpinfo page, the Symfony profiler, and a saved copy of
// a config file, none of them anything this app serves.
// The 2026-12-14/15 top pages added /files/, /images/, /uploads/,
// /sites/default/files/ and /admin/controller/extension/extension/ (OpenCart);
// that last rule stays narrow because the operator's real pages live in /admin.
// The 2026-12-26 top pages added /geoserver/wfs (9 views in 24 h): scanners
// looking for an exposed GeoServer, a Java map server this app never runs.
// probePaths.test.ts walks every router path to prove none match.

// Server-side script, backup and config extensions. Nothing in public/ or the
// Vite build output uses any of these; the app only ships .html/.js/.css/
// fonts/images/.json/.xml/.txt/.webmanifest. PHP is matched separately below.
const PROBE_EXTENSIONS: readonly string[] = [
  '.asp',
  '.aspx',
  '.jsp',
  '.cgi',
  '.env',
  '.bak',
  '.old',
  '.sql',
  '.ini',
  '.yml',
  '.yaml',
  '.log',
  '.git',
  '.save',
  '.orig',
  '.swp',
  '.backup',
]

// The PHP family as one pattern, not a list. Scanners rotate extension
// variants to slip past exact lists: after the first filter shipped with an
// exact `.php`, Cloudflare still counted /gecko.phpa and /alfa-rex2.php7 as
// page views. Apache/nginx setups map .php3/.php5/.php7/.phps/.phtml/.phar
// to the interpreter, so webshell droppers try all of them. We never ship
// any, so the whole family is safe to refuse. Anchored to the end of a
// segment: `/x.php.bak` is already caught by `.bak`.
const PHP_FAMILY = /\.(php[0-9a-z]*|phtml|phar)$/

// WordPress, cgi, CakePHP/Symfony webroot, Composer vendor dir. None of
// these is a route here, in either language.
const PROBE_PREFIXES: readonly string[] = [
  '/wp-admin',
  '/wp-login',
  '/wp-content',
  '/wp-includes',
  '/cgi-bin',
  '/webroot',
  '/vendor/',
  '/_profiler',
]

// Directories refused whole: the bare path and everything below it. Matched on
// the segment boundary, unlike PROBE_PREFIXES, because these are ordinary words
// and a future /filesystem or /sites-web page must not be caught.
const PROBE_TREES: readonly string[] = [
  '/wp',
  '/files',
  '/images',
  '/uploads',
  '/sites',
  '/admin/controller',
  '/geoserver',
]

// Exact one-segment names scanners and stale links hit. Exact, not prefix:
// none is a route today; if one becomes a page, drop it here (the router-walk
// test will fail and say so).
const PROBE_SEGMENTS: readonly string[] = ['/bk', '/main', '/new', '/info']

export function isProbePath(pathname: string): boolean {
  // URL.pathname keeps `"` percent-encoded; the raw check covers callers that
  // hand us an already-decoded path.
  if (pathname.includes('"') || /%22/i.test(pathname)) return true

  const lower = pathname.toLowerCase()
  if (PROBE_PREFIXES.some((p) => lower.startsWith(p))) return true
  if (PROBE_TREES.some((t) => lower === t || lower.startsWith(`${t}/`))) return true
  if (lower.startsWith('/internal/')) return true
  if (PROBE_SEGMENTS.includes(lower.replace(/\/+$/, ''))) return true

  for (const segment of lower.split('/')) {
    if (!segment) continue
    // Literal route patterns (/:id, /api/*) and their encoded forms.
    if (/[:*]|%3a|%2a/.test(segment)) return true
    // Dotfiles (/.env, /.git/config, /.aws/credentials). /.well-known/ is the
    // one legit dot-directory (ACME, security.txt), so it stays reachable.
    if (segment.startsWith('.') && segment !== '.well-known') return true
    if (segment === '_environment') return true
    if (segment.startsWith('phpinfo')) return true
    // Editor backups: index.php~, config.js~.
    if (segment.endsWith('~')) return true
    if (PHP_FAMILY.test(segment)) return true
    if (PROBE_EXTENSIONS.some((ext) => segment.endsWith(ext))) return true
  }
  return false
}
