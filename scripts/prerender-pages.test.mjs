import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { PAGES, lockForm, snapshotProblems } from './prerender-pages.mjs'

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

describe('lockForm', () => {
  // Same shape as the outerHTML Chromium returns for src/pages/Question.tsx.
  const email = '<input id="q-email" type="email" class="input" required="" value="">'
  const area = '<textarea id="q-body" placeholder="Ex : un club" rows="6" required=""></textarea>'
  const send = '<button type="submit" class="hero__cta">Envoyer</button>'
  const search = '<form role="search"><input type="search"><button type="submit">x</button></form>'
  const page = (...controls) =>
    html({ body: `${search}<h1>x</h1><form class="form">${controls.join('')}</form>` })
  const fr = { path: '/question', lang: 'fr', form: true }
  const en = { path: '/en/question', lang: 'en', form: true }

  it('disables the email, textarea and submit button of the question form only', () => {
    const locked = lockForm(page(email, area, send), fr)
    const doc = new DOMParser().parseFromString(locked, 'text/html')
    const off = [...doc.querySelectorAll('[disabled]')].map((el) => el.localName)
    expect(off).toEqual(['input', 'textarea', 'button'])
    expect(doc.querySelectorAll('form[role="search"] [disabled]')).toHaveLength(0)
  })

  it.each([
    [fr, 'Le formulaire a besoin de JavaScript.', 'The form needs'],
    [en, 'The form needs JavaScript.', 'Le formulaire'],
  ])('puts the email line before the form, in the page language: %o', (entry, copy, other) => {
    const out = lockForm(page(email, area, send), entry)
    const line = /<noscript>(.*?)<\/noscript><form class="form">/.exec(out)?.[1]
    expect(line).toContain(copy)
    expect(line).toContain('href="mailto:marc@marcportal.com"')
    expect(out).not.toContain(other)
  })

  it('leaves every page not marked `form` untouched', () => {
    const before = page(email, area, send)
    for (const entry of PAGES.filter((p) => !p.form)) expect(lockForm(before, entry)).toBe(before)
    expect(PAGES.filter((p) => p.form).map((p) => p.path)).toEqual(['/question', '/en/question'])
  })

  it('fails clearly when the form or one of its controls is missing', () => {
    expect(() => lockForm(html({ body: search }), fr)).toThrow('/question: question form not found')
    expect(() => lockForm(page(area, send), fr)).toThrow(/form not found/)
    expect(() => lockForm(page(email, send), fr)).toThrow(/no textarea/)
    expect(() => lockForm(page(email, area), fr)).toThrow(/no submit button/)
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
