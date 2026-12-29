/**
 * Coverage for the Loi 25 right-of-access page's failure path. Before this
 * fix, a rejected exportMyData() call was caught and replaced with a
 * fabricated empty bundle — so an outage rendered "I hold no sessions in
 * your name" on the one page whose entire job is telling a visitor the
 * truth about their data. These tests pin the honest behaviour: a fetch
 * failure shows a retryable error, never the empty state. Same rule for a
 * single thread that failed: it is named as missing, never counted as zero.
 */

import { afterEach, describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import { fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { AuthContext, type AuthState } from '../lib/authContext'
import * as exportLib from '../lib/export'
import type { ExportBundle } from '../lib/export'
import type { Lang } from '../i18n'
import type { MessageRow, SessionRow } from '../lib/sessionsApi'
import { MyData } from './MyData'

function authValue(overrides: Partial<AuthState> = {}): AuthState {
  return {
    email: 'visitor@example.com',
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

function renderMyData(auth: AuthState, lang: Lang = 'en') {
  return render(
    <MemoryRouter initialEntries={[lang === 'en' ? '/en/me/data' : '/me/data']}>
      <AuthContext.Provider value={auth}>
        <MyData lang={lang} />
      </AuthContext.Provider>
    </MemoryRouter>,
  )
}

afterEach(() => {
  vi.restoreAllMocks()
})

describe('MyData load failure', () => {
  it('shows a retryable error, not the fabricated empty state, when exportMyData rejects', async () => {
    vi.spyOn(exportLib, 'exportMyData').mockRejectedValue(new Error('network down'))
    renderMyData(authValue())

    expect(await screen.findByRole('alert')).toHaveTextContent(/couldn.t load your data/i)
    expect(screen.getByRole('button', { name: /retry/i })).toBeInTheDocument()
    // The old fabricated-bundle behaviour rendered this exact empty-state
    // copy on any failure — it must never appear on a genuine outage.
    expect(screen.queryByText(/i hold no sessions in your name/i)).not.toBeInTheDocument()
  })

  it('retry re-fetches and renders the real bundle once it succeeds', async () => {
    const bundle: ExportBundle = {
      exportFormat: 'marc-portal-export-v1',
      exportedAt: '2026-07-01T00:00:00.000Z',
      exportedBy: 'visitor@example.com',
      sessions: [],
    }
    vi.spyOn(exportLib, 'exportMyData')
      .mockRejectedValueOnce(new Error('network down'))
      .mockResolvedValueOnce(bundle)
    renderMyData(authValue())

    fireEvent.click(await screen.findByRole('button', { name: /retry/i }))

    await waitFor(() =>
      expect(screen.getByText(/prepared for visitor@example.com/i)).toBeInTheDocument(),
    )
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })
})

const session = (id: string) =>
  ({
    id,
    status: 'active',
    intake_json: null,
    showcase_title: `Request ${id}`,
    napkin_attachment_id: null,
    created_at: 1_780_000_000,
    updated_at: 1_780_000_000,
  }) as unknown as SessionRow

const message = (id: string) =>
  ({ id, author: 'marc', body: `body ${id}`, created_at: 1_780_000_000 }) as unknown as MessageRow

const bundleOf = (sessions: ExportBundle['sessions']): ExportBundle => ({
  exportFormat: 'marc-portal-export-v1',
  exportedAt: '2026-07-01T00:00:00.000Z',
  exportedBy: 'visitor@example.com',
  sessions,
})

describe('MyData partial failure', () => {
  const cases = [
    {
      lang: 'en',
      notice: /this copy is incomplete/i,
      missing: /couldn.t load the messages for this request\. they still exist/i,
      zero: 'No messages exchanged.',
      one: '1 message exchanged',
      retry: 'Retry',
      download: 'Download as JSON',
      print: 'Print',
    },
    {
      lang: 'fr',
      notice: /cette copie est incomplète/i,
      missing: /pas réussi à charger les messages de cette demande\. ils existent encore/i,
      zero: 'Aucun message échangé.',
      one: '1 message échangé',
      retry: 'Réessayer',
      download: 'Télécharger en JSON',
      print: 'Imprimer',
    },
  ] as const

  it.each(cases)('$lang: names the missing thread, and retry clears the notice', async (c) => {
    const ok = { session: session('ok'), messages: [message('m1')] }
    vi.spyOn(exportLib, 'exportMyData')
      .mockResolvedValueOnce(
        bundleOf([ok, { session: session('bad'), messages: [], messagesUnavailable: true }]),
      )
      .mockResolvedValueOnce(bundleOf([ok, { session: session('bad'), messages: [message('m2')] }]))
    renderMyData(authValue(), c.lang)

    expect(await screen.findByRole('alert')).toHaveTextContent(c.notice)
    expect(screen.getByText(c.missing)).toBeInTheDocument()
    expect(screen.queryByText(c.zero)).not.toBeInTheDocument()
    expect(screen.getByRole('heading', { name: c.one })).toBeInTheDocument()
    // A partial copy is still theirs to take.
    expect(screen.getByRole('button', { name: c.download })).toBeEnabled()
    expect(screen.getByRole('button', { name: c.print })).toBeEnabled()

    fireEvent.click(screen.getByRole('button', { name: c.retry }))

    expect(await screen.findByText('body m2')).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(screen.queryByText(c.missing)).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: c.retry })).not.toBeInTheDocument()
  })

  it.each(cases)('$lang: a genuinely empty thread keeps its zero heading, no notice', async (c) => {
    vi.spyOn(exportLib, 'exportMyData').mockResolvedValue(
      bundleOf([{ session: session('quiet'), messages: [] }]),
    )
    renderMyData(authValue(), c.lang)

    expect(await screen.findByRole('heading', { name: c.zero })).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: c.retry })).not.toBeInTheDocument()
  })
})
