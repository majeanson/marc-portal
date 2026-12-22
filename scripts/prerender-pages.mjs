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
// `form` marks the pages whose form must be locked in the snapshot (lockForm).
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
  { path: '/question', out: 'question.html', lang: 'fr', waitFor: '#q-email', form: true },
  { path: '/en/question', out: 'en/question.html', lang: 'en', waitFor: '#q-email', form: true },
]

// Shown beside the locked form when JavaScript is off. The address is the one
// already public on /confidentialite. &nbsp; survives here: these strings never
// go through the Vite build, which is what flattens it in the app's own copy.
const MAIL_LINK = '<a href="mailto:marc@marcportal.com">marc@marcportal.com</a>'
const NO_SCRIPT = {
  fr: `Le formulaire a besoin de JavaScript. Tu peux aussi m’écrire directement&nbsp;: ${MAIL_LINK}.`,
  en: `The form needs JavaScript. You can also just email me: ${MAIL_LINK}.`,
}

/** Add `disabled` to the one tag in `form` that `re` finds. Throws when there is
 *  none, so a control we failed to lock can't ship. */
function disableControl(form, re, name) {
  if (!re.test(form)) throw new Error(`question form has no ${name}`)
  return form.replace(re, (tag) =>
    /\sdisabled(?=[\s=>])/.test(tag) ? tag : tag.replace(/\s*\/?>$/, ' disabled="">'),
  )
}

/**
 * Lock the question form in a snapshot, and give a visitor without JavaScript
 * the email address instead. Pages not marked `form` come back unchanged.
 *
 * Why lock it: main.tsx uses createRoot, which throws the snapshot away and
 * renders a new form. Text typed before that would vanish, and an early submit
 * would be a native one, reloading the page and losing the question. Why here
 * and not in Question.tsx: React's own first render has to be usable at once.
 *
 * The noscript is added here too because React renders none of its children on
 * the client, so one in the component would be captured empty.
 */
export function lockForm(html, { path, lang, form }) {
  if (!form) return html
  const found = html.match(/<form\b[\s\S]*?<\/form>/g)?.find((f) => /\bid="q-email"/.test(f))
  if (!found) throw new Error(`${path}: question form not found in the snapshot`)

  let locked = disableControl(found, /<input\b[^>]*\bid="q-email"[^>]*>/, 'email input')
  locked = disableControl(locked, /<textarea\b[^>]*>/, 'textarea')
  locked = disableControl(locked, /<button\b[^>]*\btype="submit"[^>]*>/, 'submit button')
  return html.replace(found, () => `<noscript><p>${NO_SCRIPT[lang]}</p></noscript>${locked}`)
}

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
