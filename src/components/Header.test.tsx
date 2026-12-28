/**
 * The menu's section nav used to borrow its first link's text as its name,
 * so a screen reader announced all five links as "Projects". The landmark
 * has to be named for the whole group, in both languages.
 */

import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { AuthContext, type AuthState } from '../lib/authContext'
import type { Lang } from '../i18n'
import { Header } from './Header'

const signedOut: AuthState = {
  email: null,
  isAdmin: false,
  realIsAdmin: false,
  previewAsUser: false,
  setPreviewAsUser: vi.fn(),
  loading: false,
  requestLink: vi.fn().mockResolvedValue({ sent: true }),
  logout: vi.fn().mockResolvedValue(undefined),
  refresh: vi.fn().mockResolvedValue(undefined),
}

function openMenu(lang: Lang) {
  render(
    <MemoryRouter initialEntries={[lang === 'en' ? '/en' : '/']}>
      <AuthContext.Provider value={signedOut}>
        <Header lang={lang} />
      </AuthContext.Provider>
    </MemoryRouter>,
  )
  fireEvent.click(screen.getByRole('button', { name: 'Menu' }))
}

describe('Header menu section nav', () => {
  it.each([
    {
      lang: 'fr' as const,
      name: 'Sections de l’accueil',
      prefix: '',
      links: ['Projets', 'Comment ça marche', 'À propos', 'Je fais / Je fais pas', 'Prix'],
    },
    {
      lang: 'en' as const,
      name: 'Home page sections',
      prefix: '/en',
      links: ['Projects', 'How it works', 'About', "What I do / don't", 'Pricing'],
    },
  ])(
    'names the group and holds the five section links ($lang)',
    ({ lang, name, prefix, links }) => {
      openMenu(lang)
      const nav = screen.getByRole('navigation', { name })
      const hrefs = links.map((link) =>
        within(nav).getByRole('link', { name: link }).getAttribute('href'),
      )
      expect(hrefs).toEqual(
        ['featured', 'how', 'about', 'vibe', 'pricing'].map((id) => `${prefix}/#${id}`),
      )
    },
  )
})
