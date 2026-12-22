import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { Footer } from './Footer'

// The footer's StudioSign reads /api/capacity; keep it off the network.
vi.mock('../lib/sessionsApi', () => ({
  getCapacityLive: vi.fn(() => new Promise(() => {})),
}))

/**
 * The footer's "copy link" used to be an <a href="/"> with aria-live on
 * itself: a screen reader announced a link to the homepage, and a blocked
 * clipboard did nothing at all. These pin the button role and the two
 * outcomes the visitor (sighted or not) now hears about. navigator.share is
 * stubbed away so every click takes the clipboard path.
 */
function renderFooter(lang: 'fr' | 'en') {
  return render(
    <MemoryRouter>
      <Footer lang={lang} />
    </MemoryRouter>,
  )
}

function stubClipboard(writeText: (text: string) => Promise<void>) {
  Object.defineProperty(navigator, 'clipboard', {
    value: { writeText },
    configurable: true,
  })
}

describe('Footer share control', () => {
  beforeEach(() => {
    Object.defineProperty(navigator, 'share', { value: undefined, configurable: true })
  })
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('is a button named for the copy action, not a homepage link', () => {
    renderFooter('fr')
    expect(screen.getByRole('button', { name: '→ copier le lien' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /copier le lien/ })).toBeNull()
  })

  it('announces the copied text when the clipboard write succeeds', async () => {
    const writeText = vi.fn(() => Promise.resolve())
    stubClipboard(writeText)
    renderFooter('en')
    fireEvent.click(screen.getByRole('button', { name: '→ copy link' }))
    await vi.waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Link copied ✓'))
    expect(screen.getByRole('button', { name: 'Link copied ✓' })).toBeInTheDocument()
    expect(writeText).toHaveBeenCalledWith(`${window.location.origin}/en`)
  })

  it('tells the visitor when the clipboard write is refused', async () => {
    stubClipboard(() => Promise.reject(new Error('NotAllowedError')))
    renderFooter('fr')
    fireEvent.click(screen.getByRole('button', { name: '→ copier le lien' }))
    const failed = 'Copie impossible ici, prends l’adresse dans la barre du haut.'
    await vi.waitFor(() => expect(screen.getByRole('status')).toHaveTextContent(failed))
    expect(screen.getByRole('button', { name: failed })).toBeInTheDocument()
  })
})
