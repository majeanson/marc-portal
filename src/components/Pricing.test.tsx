/**
 * Screen-reader coverage for the home price ladder. Two things a sighted
 * visitor gets that assistive tech used to miss: which tier is the
 * recommended one (the visible stamp sits outside the link, aria-hidden), and
 * what the « −20 % OBNL » chip means (its aria-label sat on a role-less span,
 * which ARIA forbids and screen readers drop).
 */

import { describe, expect, it } from 'vitest'
import { render } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { Pricing } from './Pricing'
import { DICT, type Lang } from '../i18n'

function renderLadder(lang: Lang) {
  render(
    <MemoryRouter>
      <Pricing lang={lang} />
    </MemoryRouter>,
  )
  return Array.from(document.querySelectorAll<HTMLAnchorElement>('a.tier--link'))
}

describe.each(['fr', 'en'] as const)('Pricing (%s)', (lang) => {
  const t = DICT[lang].pricing

  it('names the recommended tier inside its link, with no aria-label', () => {
    const links = renderLadder(lang)
    const anchor = links.find((a) => a.classList.contains('tier--anchor'))
    expect(anchor).toBeDefined()
    expect(anchor!.textContent).toContain(t.recoLabel)
    expect(anchor!.querySelector('.sr-only')?.textContent).toContain(t.recoLabel)
    expect(anchor).not.toHaveAttribute('aria-label')
    // The other tiers don't claim it.
    for (const link of links.filter((a) => a !== anchor)) {
      expect(link.textContent).not.toContain(t.recoLabel)
    }
    // The visible stamp stays outside the link and hidden from AT.
    const stamp = document.querySelector('.tier__stamp')
    expect(stamp).toHaveAttribute('aria-hidden', 'true')
    expect(stamp!.closest('a')).toBeNull()
  })

  it('explains the OBNL chip in text on paid tiers only', () => {
    const links = renderLadder(lang)
    expect(links).toHaveLength(t.tiers.length)
    for (const chip of document.querySelectorAll('.tier__community-chip')) {
      expect(chip).not.toHaveAttribute('aria-label')
      expect(chip.textContent).toBe(t.communityChip)
    }
    const [tier0, ...paid] = links
    expect(tier0.getAttribute('href')).toMatch(/\/tier-0$/)
    expect(tier0.textContent).not.toContain(t.communityChipSr)
    expect(paid.length).toBeGreaterThan(0)
    for (const link of paid) {
      expect(link.textContent).toContain(t.communityChipSr)
    }
  })
})
