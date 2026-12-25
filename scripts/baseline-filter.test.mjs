import { describe, expect, it } from 'vitest'
import { grepFor, parsePages } from './baseline-filter.mjs'

const known = [
  'handoff',
  'en-handoff',
  'handoff-checklist',
  'en-handoff-checklist',
  'me-dossier',
  'app-me-dossier',
  'projects',
  'projects-error',
  'projects-empty',
]

describe('parsePages', () => {
  it.each([
    ['', []],
    ['   ', []],
    ['handoff', ['handoff']],
    ['handoff,en-handoff', ['handoff', 'en-handoff']],
    [' handoff , en-handoff ', ['handoff', 'en-handoff']],
    ['handoff,handoff', ['handoff']],
  ])('reads %j', (input, names) => {
    expect(parsePages(input, known)).toEqual(names)
  })

  it.each(['handof', 'hand', 'Handoff', 'app-handoff', 'handoff,nope'])(
    'refuses the unknown name in %j',
    (input) => {
      expect(() => parsePages(input, known)).toThrow(/no baseline named/)
    },
  )

  it.each([
    ',',
    'handoff,',
    'handoff,,en-handoff',
    'handoff en-handoff',
    'handoff.png',
    '../handoff',
    'handoff;ls',
    '$(whoami)',
    '`id`',
    'handoff|.*',
    '"handoff"',
    'handoff\n::warning::x',
  ])('refuses the malformed input %j', (input) => {
    expect(() => parsePages(input, known)).toThrow(/^malformed name/)
    // One line only, or the runner could read the rest as a command.
    expect(() => parsePages(input, known)).not.toThrow(/\n/)
  })
})

describe('grepFor', () => {
  // The strings Playwright matches --grep against, for each spec's titles.
  const tests = {
    handoff: 'phone screenshots.spec.ts page screenshots handoff',
    'en-handoff': 'phone screenshots.spec.ts page screenshots en-handoff',
    'handoff-checklist': 'phone screenshots.spec.ts page screenshots handoff-checklist',
    'en-handoff-checklist': 'phone screenshots.spec.ts page screenshots en-handoff-checklist',
    'me-dossier': 'phone screenshots.spec.ts page screenshots me-dossier',
    'app-me-dossier': 'phone app-screenshots.spec.ts app screenshots me-dossier',
    projects: 'phone screenshots.spec.ts page screenshots projects',
    'projects-error': 'phone error-states.spec.ts error + empty states projects — error',
    'projects-empty': 'phone error-states.spec.ts error + empty states projects — empty',
  }
  const selected = (names) => {
    const grep = new RegExp(grepFor(names))
    return Object.keys(tests).filter((name) => grep.test(tests[name]))
  }

  it('is empty without names', () => {
    expect(grepFor([])).toBe('')
  })

  it.each(known)('selects only %s', (name) => {
    expect(selected([name])).toEqual([name])
  })

  it('selects several names and none of their lookalikes', () => {
    expect(selected(['handoff', 'en-handoff'])).toEqual(['handoff', 'en-handoff'])
  })
})
