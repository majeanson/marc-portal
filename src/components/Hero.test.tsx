/**
 * The hero's quiet no-account link. A visitor not ready to open a request
 * gets a path to the anonymous /question page right under the CTA; a
 * signed-in visitor gets "my requests" there instead, so the hero never
 * stacks both. getCapacityLive is mocked at the module boundary because the
 * capacity pill isn't what this asserts.
 */

import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { AuthContext, type AuthState } from '../lib/authContext'
import type { Lang } from '../i18n'
import { Hero } from './Hero'

vi.mock('../lib/sessionsApi', () => ({
  getCapacityLive: vi.fn(() => new Promise(() => {})),
}))

function authValue(overrides: Partial<AuthState> = {}): AuthState {
  return {
    email: null,
    isAdmin: false,
    realIsAdmin: false,
    previewAsUser: false,
    setPreviewAsUser: vi.fn(),
    loading: false,
    requestLink: vi.fn().mockResolvedValue({ sent: true }),
    logout: vi.fn().mockResolvedValue(undefined),
    refresh: vi.fn().mockResolvedValue(undefined),
    ...overrides,
  }
}

function renderHero(lang: Lang, auth: AuthState = authValue()) {
  return render(
    <MemoryRouter>
      <AuthContext.Provider value={auth}>
        <Hero lang={lang} />
      </AuthContext.Provider>
    </MemoryRouter>,
  )
}

afterEach(cleanup)

describe('Hero ask-a-question link', () => {
  it('points FR visitors to /question', () => {
    renderHero('fr')
    const link = screen.getByRole('link', { name: /Pose-moi une question/ })
    expect(link.getAttribute('href')).toBe('/question')
  })

  it('points EN visitors to /en/question', () => {
    renderHero('en')
    const link = screen.getByRole('link', { name: /Ask me a question/ })
    expect(link.getAttribute('href')).toBe('/en/question')
  })

  it('gives way to "my requests" when signed in', () => {
    renderHero('en', authValue({ email: 'a@example.com' }))
    expect(screen.queryByRole('link', { name: /Ask me a question/ })).toBeNull()
    expect(screen.getByRole('link', { name: 'View my requests' }).getAttribute('href')).toBe(
      '/en/me',
    )
  })
})

describe('Hero free-offer link', () => {
  it('points FR visitors to /tier-0', () => {
    renderHero('fr')
    const link = screen.getByRole('link', { name: 'Je te montre comment, gratuitement.' })
    expect(link.getAttribute('href')).toBe('/tier-0')
  })

  it('points EN visitors to /en/tier-0', () => {
    renderHero('en')
    const link = screen.getByRole('link', { name: 'I’ll walk you through it, free.' })
    expect(link.getAttribute('href')).toBe('/en/tier-0')
  })
})
