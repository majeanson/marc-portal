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
// attached). probePaths.test.ts walks every router path to prove none match.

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
]

export function isProbePath(pathname: string): boolean {
  // URL.pathname keeps `"` percent-encoded; the raw check covers callers that
  // hand us an already-decoded path.
  if (pathname.includes('"') || /%22/i.test(pathname)) return true

  const lower = pathname.toLowerCase()
  if (PROBE_PREFIXES.some((p) => lower.startsWith(p))) return true

  for (const segment of lower.split('/')) {
    if (!segment) continue
    // Dotfiles (/.env, /.git/config, /.aws/credentials). /.well-known/ is the
    // one legit dot-directory (ACME, security.txt), so it stays reachable.
    if (segment.startsWith('.') && segment !== '.well-known') return true
    if (segment === '_environment') return true
    // Editor backups: index.php~, config.js~.
    if (segment.endsWith('~')) return true
    if (PHP_FAMILY.test(segment)) return true
    if (PROBE_EXTENSIONS.some((ext) => segment.endsWith(ext))) return true
  }
  return false
}
