// A control's outline is what says it can be pressed, so WCAG 1.4.11 wants 3:1
// between it and the surface behind it. The quiet --border never reached that
// at night; --border-control does, barely. This reads the shipped values so a
// later palette tweak can't slip back under the line unnoticed (BACKLOG U5).

import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const css = readFileSync('src/styles.css', 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')

/** The custom properties declared in the first block with exactly this selector. */
function tokens(selector: string): Record<string, string> {
  const start = css.indexOf(`${selector} {`)
  if (start === -1) throw new Error(`no "${selector}" block in styles.css`)
  const block = css.slice(start, css.indexOf('}', start))
  return Object.fromEntries(
    [...block.matchAll(/(--[\w-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]),
  )
}

function luminance(hex: string): number {
  if (!/^#[0-9a-f]{6}$/i.test(hex)) throw new Error(`expected a #rrggbb colour, got "${hex}"`)
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

const THEMES = {
  sage: tokens(":root[data-theme='night']"),
  violet: tokens(":root[data-theme='night'][data-accent='violet']"),
}

describe('--border-control', () => {
  for (const [accent, theme] of Object.entries(THEMES)) {
    for (const surface of ['--bg', '--bg-section', '--bg-card', '--bg-hover']) {
      it(`reaches 3:1 on ${surface} in night ${accent}`, () => {
        expect(contrast(theme['--border-control'], theme[surface])).toBeGreaterThanOrEqual(3)
      })
    }
  }

  it('stays the plain --border by day', () => {
    expect(tokens(':root')['--border-control']).toBe('var(--border)')
  })
})
