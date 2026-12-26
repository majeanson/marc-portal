import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { isProbePath } from './probePaths'

// Every route path in src/router.tsx, read from the file itself so a page
// added later is covered without anyone remembering to update this table.
// Relative paths are the nested /admin children, mounted under both the FR
// and EN admin roots. `:param` segments get a realistic id.
function routerPaths(): string[] {
  const src = readFileSync(resolve(__dirname, '../../src/router.tsx'), 'utf8')
  const paths = new Set<string>()
  for (const m of src.matchAll(/path="([^"]+)"/g)) {
    const p = m[1]
    if (p === '*' || p === '/:lang?/admin') continue
    const withIds = (s: string) => s.replace(/:[A-Za-z]+/g, 'abcDEF_123-xyz')
    if (p.startsWith('/')) {
      paths.add(withIds(p))
    } else {
      paths.add(withIds(`/admin/${p}`))
      paths.add(withIds(`/en/admin/${p}`))
    }
  }
  return [...paths]
}

describe('isProbePath', () => {
  const routes = routerPaths()

  it('found the router paths (guards the parser itself)', () => {
    expect(routes).toContain('/')
    expect(routes).toContain('/en')
    expect(routes).toContain('/en/privacy')
    expect(routes).toContain('/admin/runbook')
    expect(routes).toContain('/en/admin/email-outbox')
    expect(routes.length).toBeGreaterThan(60)
  })

  it.each(routes)('never matches the app route %s', (path) => {
    expect(isProbePath(path)).toBe(false)
    expect(isProbePath(`${path}/`.replace('//', '/'))).toBe(false)
  })

  it.each([
    '/robots.txt',
    '/sitemap.xml',
    '/version.json',
    '/manifest.webmanifest',
    '/favicon.svg',
    '/marc.jpg',
    '/og-image.png',
    '/og-image-en.png',
    '/og-image.hash.json',
    '/theme-bootstrap.js',
    '/index.html',
    '/en/index.html',
    '/assets/index-B4x9_kQz.js',
    '/assets/index-Dq3f.css',
    '/assets/Meta-a1b2c3.js',
    '/fonts/webfonts.css',
    '/fonts/inter-latin-400.woff2',
    '/api/capacity',
    '/api/sessions/abc123',
    '/api/auth/request-link',
    '/api/payments/webhook',
    '/og/home',
    '/og/share/abcdef1234',
    '/og/ping',
    '/share/abcdef1234',
    '/en/share/abcdef1234',
    '/.well-known/security.txt',
    '/.well-known/acme-challenge/token-abc',
    '/some-unknown-page',
  ])('lets the real path %s through', (path) => {
    expect(isProbePath(path)).toBe(false)
  })

  it.each([
    '/_environment',
    '/webroot/index.php/_environment',
    '/app/_environment',
    '/phpinfo.php',
    '/phpinfo.php~',
    '/index.PHP',
    '/config.js~',
    '/.env',
    '/.env.production',
    '/config.env',
    '/api/.env',
    '/.git/config',
    '/.aws/credentials',
    '/.DS_Store',
    '/wp-admin/setup-config.php',
    '/wp-admin/',
    '/wp-login.php',
    '/wp-content/plugins/x/readme.txt',
    '/wp-includes/wlwmanifest.xml',
    '/cgi-bin/luci',
    '/vendor/phpunit/phpunit/src/Util/PHP/eval-stdin.php',
    '/default.asp',
    '/login.aspx',
    '/index.jsp',
    '/test.cgi',
    '/backup.bak',
    '/site.old',
    '/dump.sql',
    '/php.ini',
    '/docker-compose.yml',
    '/config.yaml',
    '/error.log',
    '/repo.git',
    '/%22/assets/index-B4x9_kQz.js',
    '/%22/assets/:id',
    '/"/assets/x.js',
  ])('flags the probe %s', (path) => {
    expect(isProbePath(path)).toBe(true)
  })

  // The variants Cloudflare still logged as page views after the exact-.php
  // filter shipped, plus the rest of the family scanners rotate through.
  it.each([
    '/gecko.phpa',
    '/alfa-rex2.php7',
    '/x.php5',
    '/x.phtml',
    '/x.phar',
    '/x.php.bak',
    '/x.PHP7',
  ])('flags the PHP-variant probe %s', (path) => {
    expect(isProbePath(path)).toBe(true)
  })

  it.each([
    '/',
    '/projects',
    '/en/question',
    '/tier-0',
    '/.well-known/security.txt',
    '/assets/index-abc123.js',
    '/bc',
  ])('keeps %s out of the PHP-family match', (path) => {
    expect(isProbePath(path)).toBe(false)
  })

  // Cloudflare real-visitor top pages that still got the 200 shell.
  it.each([
    '/internal/config',
    '/Internal/x/y',
    '/wp',
    '/wp/',
    '/WP/feed',
    '/wp/wp-json',
    '/:id',
    '/%3Aid',
    '/%3aid',
    '/en/:slug',
    '/api/*',
    '/%2A',
    '/x/%2a/y',
    '/bk',
    '/bk/',
    '/BK',
    '/main',
    '/new',
  ])('flags the Cloudflare top-page probe %s', (path) => {
    expect(isProbePath(path)).toBe(true)
  })

  // Top pages from Cloudflare's last 24 h (2026-12-12).
  it.each([
    '/phpinfo',
    '/_profiler/phpinfo',
    '/_profiler',
    '/_profiler/',
    '/PHPInfo/x',
    '/info',
    '/info/',
    '/INFO',
    '/config.json.save',
    '/x.orig',
    '/.x.swp',
    '/db.backup',
  ])('flags the 2026-12-12 probe %s', (path) => {
    expect(isProbePath(path)).toBe(true)
  })

  it.each(['/infos-pratiques', '/info/x', '/information', '/profiler'])(
    'does not block the lookalike %s',
    (path) => {
      expect(isProbePath(path)).toBe(false)
    },
  )

  // Cloudflare top pages, 2026-12-14/15.
  it.each([
    '/files',
    '/files/',
    '/files/shell.txt',
    '/images',
    '/images/',
    '/images/2026/logo.png',
    '/uploads',
    '/uploads/',
    '/uploads/a/b.jpg',
    '/sites',
    '/sites/',
    '/sites/default/files',
    '/sites/default/files/',
    '/admin/controller',
    '/admin/controller/',
    '/admin/controller/extension/extension/',
    '/Files/',
    '/ADMIN/Controller/x',
  ])('flags the 2026-12-14/15 probe %s', (path) => {
    expect(isProbePath(path)).toBe(true)
  })

  // Whole segments at the root only. The operator's other /admin pages are
  // covered by the router walk above.
  it.each([
    '/filesystem',
    '/imagesque',
    '/uploads-guide',
    '/sites-web',
    '/admin',
    '/admin/',
    '/en/admin',
    '/admin/controllers',
    '/en/projects',
    '/atelier',
    '/en/atelier',
    '/api/files',
    '/og/images',
    '/assets/images/x.png',
    '/fonts/files/x.woff2',
    '/walkthrough/frames/home__default.png',
  ])('does not block the 2026-12-14/15 lookalike %s', (path) => {
    expect(isProbePath(path)).toBe(false)
  })

  it.each([
    '/',
    '/en',
    '/carte',
    '/projects',
    '/parcours',
    '/tier-0',
    '/question',
    '/share/abc123',
    '/engagement/some-slug',
    '/meta',
    '/.well-known/security.txt',
    '/wpa',
    '/internal',
    '/new-thing',
    '/bk/x',
  ])('still lets the real path %s through', (path) => {
    expect(isProbePath(path)).toBe(false)
  })

  // Cloudflare top pages, 2026-12-26.
  it.each([
    '/geoserver',
    '/geoserver/',
    '/geoserver/wfs',
    '/geoserver/web/',
    '/geoserver/ows',
    '/GeoServer/WFS',
  ])('flags the GeoServer probe %s', (path) => {
    expect(isProbePath(path)).toBe(true)
  })

  it('does not block the GeoServer lookalike /geoserver-notes', () => {
    expect(isProbePath('/geoserver-notes')).toBe(false)
  })

  it('agrees with what URL.pathname produces for a raw quote', () => {
    expect(isProbePath(new URL('https://x.test/"/assets/x.js').pathname)).toBe(true)
  })
})
