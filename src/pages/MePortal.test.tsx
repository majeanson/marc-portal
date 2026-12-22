/**
 * The request card's link used to carry aria-label={title}, which replaced
 * everything inside it: a screen reader never heard that a request had news,
 * when a reply was due or what state it was in. These pin the spoken name.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import type { Lang } from '../i18n'
import { AuthContext, type AuthState } from '../lib/authContext'
import * as sessionsApi from '../lib/sessionsApi'
import type { SessionRow } from '../lib/sessionsApi'
import { markSeen } from '../lib/unread'
import { MePortal } from './MePortal'

const auth: AuthState = {
  email: 'visitor@example.com',
  isAdmin: false,
  realIsAdmin: false,
  previewAsUser: false,
  setPreviewAsUser: vi.fn(),
  loading: false,
  requestLink: vi.fn().mockResolvedValue({ sent: true }),
  logout: vi.fn().mockResolvedValue(undefined),
  refresh: vi.fn().mockResolvedValue(undefined),
}

const now = Math.floor(Date.now() / 1000)
// No intake payload: the title falls back to the page's own « sans titre »
// copy. Triage, so the reply countdown shows and PaymentActions doesn't.
const session = {
  id: 'abcd1234-0000',
  email: 'visitor@example.com',
  intake_json: null,
  status: 'triage',
  created_at: now - 3600,
  updated_at: now,
} as SessionRow

async function cardLink(lang: Lang) {
  vi.spyOn(sessionsApi, 'listSessions').mockResolvedValue({ sessions: [session] })
  render(
    <MemoryRouter>
      <AuthContext.Provider value={auth}>
        <MePortal lang={lang} />
      </AuthContext.Provider>
    </MemoryRouter>,
  )
  return screen.findByRole('link', { name: /abcd1234/ })
}

beforeEach(() => {
  window.localStorage.clear()
  // The account cards under the list load their own prefs; leave those pending
  // so the test never reaches for a real server.
  vi.spyOn(globalThis, 'fetch').mockReturnValue(new Promise(() => {}))
})
afterEach(() => vi.restoreAllMocks())

describe('MePortal request card name', () => {
  it('speaks the title, unread badge, due date and status in French', async () => {
    markSeen({ id: session.id, updated_at: session.updated_at - 60 })
    const link = await cardLink('fr')
    expect(link).toHaveAccessibleName(
      /^abcd1234 ?, NOUVEAU ?, Je te réponds .+, Demande sans titre Statut : en triage ?, Ouvrir/,
    )
    expect(link).not.toHaveAccessibleName(/new activity/i)
  })

  it('speaks the same parts in English, without the badge once seen', async () => {
    markSeen(session)
    const link = await cardLink('en')
    expect(link).toHaveAccessibleName(
      /^abcd1234 ?, I reply .+, Untitled request Status: in triage ?, Open/,
    )
    expect(link).not.toHaveAccessibleName(/NEW/)
  })
})
