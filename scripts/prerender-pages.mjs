// What scripts/prerender.mjs snapshots, and the check each snapshot must pass
// before it is allowed into dist/. Kept apart from the script because that one
// launches a browser and exits the process on import, so nothing in it can be
// unit-tested. See prerender-pages.test.mjs.

/** Title baked into index.html. A page still carrying it was captured before
 *  its own usePageMeta effect ran (or is the homepage under another URL). */
const SHELL_TITLE = 'Marc — dev québécois, async, problèmes du quotidien'

// URL path → the file in dist/ that holds its snapshot.
//
// `waitFor` proves the page itself rendered. `.app` is enough for the first
// four, but the rest name an element only that page has: they are lazy chunks,
// and a selector shared with the skeleton or another page would let us freeze
// the wrong thing.
//
// `seed` marks the pages that read the projects seed (src/lib/prerenderSeed.ts).
// Anywhere else it is several KB of JSON nobody parses.
//
// The newer pages are flat files (tier-0.html, not tier-0/index.html) because
// Cloudflare Pages serves the flat form at /tier-0 directly, while a directory
// index answers /tier-0 with a redirect to /tier-0/.
export const PAGES = [
  { path: '/', out: 'index.html', lang: 'fr', waitFor: '.app', seed: true },
  { path: '/en', out: 'en/index.html', lang: 'en', waitFor: '.app', seed: true },
  { path: '/projects', out: 'projects/index.html', lang: 'fr', waitFor: '.app', seed: true },
  { path: '/en/projects', out: 'en/projects/index.html', lang: 'en', waitFor: '.app', seed: true },
  { path: '/tier-0', out: 'tier-0.html', lang: 'fr', waitFor: '.patterns .pattern' },
  { path: '/en/tier-0', out: 'en/tier-0.html', lang: 'en', waitFor: '.patterns .pattern' },
  { path: '/parcours', out: 'parcours.html', lang: 'fr', waitFor: 'h1.journey__title' },
  { path: '/en/journey', out: 'en/journey.html', lang: 'en', waitFor: 'h1.journey__title' },
  { path: '/handoff', out: 'handoff.html', lang: 'fr', waitFor: '.handoff .handoff__modes' },
  { path: '/en/handoff', out: 'en/handoff.html', lang: 'en', waitFor: '.handoff .handoff__modes' },
]

/**
 * Everything wrong with a finished snapshot, as readable strings; empty when
 * it is fit to ship. A snapshot is served with a 200 to visitors and crawlers,
 * so a bad one (skeleton, homepage under the wrong URL, no script to boot the
 * app) is worse than the plain SPA shell, and nothing downstream would notice.
 */
export function snapshotProblems(html, { path, lang }) {
  const problems = []
  const isHome = path === '/' || path === '/en'

  if (html.includes('route-fallback')) problems.push('contains the route-fallback skeleton')
  // The id, not a `hero` class: /tier-0 borrows .hero__cta for its own button.
  if (!isHome && /\bid="hero"/.test(html)) problems.push('contains the homepage hero')
  if (!new RegExp(`<html\\b[^>]*\\blang="${lang}-CA"`).test(html)) {
    problems.push(`<html lang> is not ${lang}-CA`)
  }
  const title = /<title>([^<]*)<\/title>/.exec(html)?.[1].trim()
  if (!title) problems.push('has no <title>')
  else if (path !== '/' && title === SHELL_TITLE) problems.push('still has the shell <title>')
  if (!/<h1\b[^>]*>(?!\s*<\/h1>)/.test(html)) problems.push('has no h1 content')
  // Without it the snapshot is a dead page: links work, nothing else does.
  if (!/<script\b(?=[^>]*\btype="module")(?=[^>]*\bsrc=)/.test(html)) {
    problems.push('lost the module script that boots the app')
  }
  return problems
}
