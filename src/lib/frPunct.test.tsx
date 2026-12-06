import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { frPunct } from './frPunct'

describe('frPunct', () => {
  it('passes strings with no tight pair straight through', () => {
    expect(frPunct('Rather do it? From $750.')).toBe('Rather do it? From $750.')
  })

  it('keeps "mot ?" together in a nowrap span', () => {
    const { container } = render(<p>{frPunct('Tu aimes mieux le faire toi-même ? Oui.')}</p>)
    const tight = container.querySelectorAll('.fr-tight')
    expect([...tight].map((s) => s.textContent)).toEqual(['toi-même ?'])
    expect(container.textContent).toBe('Tu aimes mieux le faire toi-même ? Oui.')
  })

  // The home h1 ends on the FR entry price; "$" alone on the next line
  // reads like a typo.
  it('keeps "750 $" together in a nowrap span', () => {
    const { container } = render(<p>{frPunct('À partir de 750 $.')}</p>)
    const tight = container.querySelectorAll('.fr-tight')
    expect([...tight].map((s) => s.textContent)).toEqual(['750 $'])
    expect(container.textContent).toBe('À partir de 750 $.')
  })
})
