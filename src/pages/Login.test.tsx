/**
 * Coverage for the anti-enumeration / transport-failure distinction in
 * onSubmit. The server always 200s a request-link call (so a visitor can't
 * probe which emails have accounts) — but requestLink() itself returns
 * false when the *request never reached the server* (offline, DNS, server
 * down). Before this fix, onSubmit navigated to "check your email"
 * unconditionally, which told an offline visitor their email was sent when
 * it never left the browser.
 *
 * useNavigate is mocked at the react-router-dom module boundary so the test
 * asserts the state-logic decision (navigate vs. stay + show error), not a
 * router-internals round trip.
 */

import { afterEach, describe, expect, it, vi } from 'vitest'
import { act, render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import type * as ReactRouterDom from 'react-router-dom'
import { AuthContext, type AuthState } from '../lib/authContext'
import type { Lang } from '../i18n'
import { Login } from './Login'

const { mockNavigate } = vi.hoisted(() => ({ mockNavigate: vi.fn() }))
vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal<typeof ReactRouterDom>()
  return { ...actual, useNavigate: () => mockNavigate }
})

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

function renderLogin(auth: AuthState, path = '/en/login', lang: Lang = 'en') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AuthContext.Provider value={auth}>
        <Login lang={lang} />
      </AuthContext.Provider>
    </MemoryRouter>,
  )
}

afterEach(() => {
  mockNavigate.mockClear()
})

describe('Login onSubmit', () => {
  it('stays on the form and shows a transport error when requestLink resolves sent:false', async () => {
    const requestLink = vi.fn().mockResolvedValue({ sent: false })
    renderLogin(authValue({ requestLink }))
    fireEvent.change(screen.getByLabelText(/your email/i), {
      target: { value: 'v@example.com' },
    })
    fireEvent.click(screen.getByRole('button', { name: /send the link/i }))

    expect(await screen.findByText(/didn't send/i)).toBeInTheDocument()
    await waitFor(() => expect(requestLink).toHaveBeenCalledWith('v@example.com', 'en'))
    // Never navigated — the request never reached the server, so telling
    // the visitor "check your email" would be a lie.
    expect(mockNavigate).not.toHaveBeenCalled()
    // Re-enabled so the visitor can retry without reloading.
    expect(screen.getByRole('button', { name: /send the link/i })).not.toBeDisabled()
  })

  it('navigates to the sent page when requestLink resolves sent:true', async () => {
    const requestLink = vi.fn().mockResolvedValue({ sent: true })
    renderLogin(authValue({ requestLink }))
    fireEvent.change(screen.getByLabelText(/your email/i), {
      target: { value: 'v@example.com' },
    })
    fireEvent.click(screen.getByRole('button', { name: /send the link/i }))

    await waitFor(() =>
      expect(mockNavigate).toHaveBeenCalledWith('/en/login/sent?email=v%40example.com'),
    )
    expect(screen.queryByText(/didn't send/i)).not.toBeInTheDocument()
  })

  it('threads a suppressed reason through to the sent-page URL', async () => {
    // Doesn't leak enumeration: this only ever reaches the visitor who just
    // typed this exact address, and only says whether mail delivers to it.
    const requestLink = vi.fn().mockResolvedValue({ sent: true, suppressed: 'hard-bounce' })
    renderLogin(authValue({ requestLink }))
    fireEvent.change(screen.getByLabelText(/your email/i), {
      target: { value: 'v@example.com' },
    })
    fireEvent.click(screen.getByRole('button', { name: /send the link/i }))

    await waitFor(() =>
      expect(mockNavigate).toHaveBeenCalledWith(
        '/en/login/sent?email=v%40example.com&suppressed=hard-bounce',
      ),
    )
  })
})

describe('Login focus after a send', () => {
  const LABELS = {
    fr: { path: '/login', email: /ton courriel/i, send: 'Envoyer le lien', sent: '/login/sent' },
    en: { path: '/en/login', email: /your email/i, send: 'Send the link', sent: '/en/login/sent' },
  }

  // Submits and leaves the request pending, so focus can be moved while the
  // button is disabled.
  function startSend(lang: Lang) {
    const l = LABELS[lang]
    let resolve!: (result: { sent: boolean }) => void
    const requestLink = vi.fn().mockReturnValue(
      new Promise((r) => {
        resolve = r
      }),
    )
    renderLogin(authValue({ requestLink }), l.path, lang)
    // A plain visit must leave focus where the browser put it.
    expect(document.body).toHaveFocus()
    const emailInput = screen.getByLabelText(l.email)
    const send = screen.getByRole('button', { name: l.send })
    fireEvent.change(emailInput, { target: { value: 'v@example.com' } })
    send.focus()
    fireEvent.click(send)
    expect(send).toBeDisabled()
    return { emailInput, send, settle: (sent: boolean) => act(async () => resolve({ sent })) }
  }

  // Chrome drops focus to the body when the focused button gets disabled.
  // happy-dom keeps it there and ignores blur() on a disabled control, so reach
  // the same state by way of the field.
  function dropFocus(emailInput: HTMLElement) {
    emailInput.focus()
    emailInput.blur()
    expect(document.body).toHaveFocus()
  }

  it.each(['fr', 'en'] as const)(
    'gives the submit button its focus back after a transport failure (%s)',
    async (lang) => {
      const { emailInput, send, settle } = startSend(lang)
      dropFocus(emailInput)
      await settle(false)
      expect(screen.getByRole('alert')).toBeInTheDocument()
      expect(send).toBeEnabled()
      expect(send).toHaveFocus()
    },
  )

  it.each(['fr', 'en'] as const)(
    'leaves focus alone after a failure when the visitor already moved on (%s)',
    async (lang) => {
      const { emailInput, send, settle } = startSend(lang)
      emailInput.focus()
      await settle(false)
      expect(send).toBeEnabled()
      expect(emailInput).toHaveFocus()
    },
  )

  it.each(['fr', 'en'] as const)(
    'navigates without touching focus when the request lands (%s)',
    async (lang) => {
      const { emailInput, settle } = startSend(lang)
      dropFocus(emailInput)
      await settle(true)
      expect(mockNavigate).toHaveBeenCalledWith(`${LABELS[lang].sent}?email=v%40example.com`)
      expect(document.body).toHaveFocus()
    },
  )
})

describe('Login email seeding from ?email=', () => {
  it('pre-fills the email field from a valid ?email= param', () => {
    renderLogin(authValue(), '/en/login?email=v%40example.com')
    expect(screen.getByLabelText(/your email/i)).toHaveValue('v@example.com')
  })

  it('ignores a junk ?email= param and leaves the field blank', () => {
    renderLogin(authValue(), '/en/login?email=not-an-email')
    expect(screen.getByLabelText(/your email/i)).toHaveValue('')
  })
})
