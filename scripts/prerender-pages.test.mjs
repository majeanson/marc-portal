import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { PAGES, snapshotProblems } from './prerender-pages.mjs'

const shellTitle = /<title>([^<]*)<\/title>/.exec(readFileSync('index.html', 'utf8'))[1]

function html({
  lang = 'fr-CA',
  title = 'Parcours — Marc',
  body = '<h1 class="x">Le parcours</h1>',
  script = '<script type="module" crossorigin="" src="/assets/index-a.js"></script>',
} = {}) {
  return `<!doctype html>\n<html lang="${lang}"><head><title>${title}</title>${script}</head><body>${body}</body></html>`
}

const parcours = { path: '/parcours', lang: 'fr' }

describe('snapshotProblems', () => {
  it('accepts a page with its own title, h1, language and boot script', () => {
    expect(snapshotProblems(html(), parcours)).toEqual([])
  })

  it.each([
    ['the loading skeleton', { body: '<h1>x</h1><main class="page route-fallback">' }, /skeleton/],
    ['the homepage', { body: '<section id="hero"><h1>x</h1></section>' }, /hero/],
    ['the other language', { lang: 'en-CA' }, /lang/],
    // Reads the real index.html, so retitling the shell can't quietly
    // disarm the check.
    ['the shell title', { title: shellTitle }, /shell/],
    ['an empty title', { title: '' }, /no <title>/],
    ['an empty h1', { body: '<h1></h1>' }, /h1/],
    ['no boot script', { script: '<script>1</script>' }, /module script/],
  ])('rejects %s', (_name, parts, message) => {
    const problems = snapshotProblems(html(parts), parcours)
    expect(problems).toHaveLength(1)
    expect(problems[0]).toMatch(message)
  })

  it('allows the hero and the shell title on the homepage', () => {
    const home = html({ title: shellTitle, body: '<section id="hero"><h1>x</h1></section>' })
    expect(snapshotProblems(home, { path: '/', lang: 'fr' })).toEqual([])
  })

  it("does not mistake tier-0's hero__cta button for the homepage hero", () => {
    const page = html({ body: '<h1>x</h1><a class="hero__cta">y</a>' })
    expect(snapshotProblems(page, { path: '/tier-0', lang: 'fr' })).toEqual([])
  })
})

describe('PAGES', () => {
  it('only lists routes the router registers', () => {
    const router = readFileSync('src/router.tsx', 'utf8')
    for (const { path } of PAGES) expect(router).toContain(`path="${path}"`)
  })

  it('seeds only the pages that read the projects payload', () => {
    expect(PAGES.filter((p) => p.seed).map((p) => p.path)).toEqual([
      '/',
      '/en',
      '/projects',
      '/en/projects',
    ])
  })
})
