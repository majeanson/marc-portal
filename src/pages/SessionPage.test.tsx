/**
 * Coverage for the U2 fix to onStatusChange's 409 handling. Before this fix,
 * every 409 from PATCH /api/sessions/:id set the same `staleConflict` flag —
 * but the atomic ACTIVE_CAP guard (functions/api/sessions/[id].ts) also 409s
 * with a message containing "at capacity" when promoting into `active` would
 * push past the two-build cap. That's a capacity wall, not a stale row:
 * "refresh and reapply" is the wrong advice since reloading won't free a
 * slot. These tests pin the discrimination: a capacity 409 renders the
 * capacity copy and does NOT re-fetch; any other 409 refetches (the stale-row
 * path) and does not render the capacity copy. A third test covers the
 * in-flight guard added alongside it (double-click can't fire two PATCHes).
 *
 * SessionShowcase and OperatorNotesPanel are stubbed out — they live on the
 * admin-only "Opérateur" tab, are irrelevant to the statut-tab behaviour
 * under test, and would otherwise make real (unmocked) fetch calls in this
 * environment.
 */

import { afterEach, describe, expect, it, vi } from 'vitest'
import { act, render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { AuthContext, type AuthState } from '../lib/authContext'
import { ApiError } from '../lib/api'
import * as sessionsApi from '../lib/sessionsApi'
import type { SessionRow } from '../lib/sessionsApi'
import * as advancementsApi from '../lib/advancementsApi'
import * as paymentsApi from '../lib/paymentsApi'
import * as attachmentsApi from '../lib/attachmentsApi'
import { MAX_ATTACHMENTS_PER_MESSAGE } from '../../functions/_lib/attachments'
import { SessionPage } from './SessionPage'

vi.mock('../components/SessionShowcase', () => ({
  SessionShowcase: () => null,
}))
vi.mock('../components/OperatorNotesPanel', () => ({
  OperatorNotesPanel: () => null,
}))

function authValue(overrides: Partial<AuthState> = {}): AuthState {
  return {
    email: 'marc@example.com',
    isAdmin: true,
    realIsAdmin: true,
    previewAsUser: false,
    setPreviewAsUser: vi.fn(),
    loading: false,
    requestLink: vi.fn().mockResolvedValue(true),
    logout: vi.fn().mockResolvedValue(undefined),
    refresh: vi.fn().mockResolvedValue(undefined),
    ...overrides,
  }
}

function makeSession(overrides: Partial<SessionRow> = {}): SessionRow {
  return {
    id: 'session-1234',
    email: 'visitor@example.com',
    intake_json: null,
    status: 'triage',
    created_at: 0,
    updated_at: 0,
    deleted_at: null,
    status_history: null,
    showcased_at: null,
    showcase_title: null,
    showcase_tagline: null,
    tier: null,
    tier4_amount_cents: null,
    tier3_split: null,
    custodian_status: null,
    custodian_plan: null,
    all_yours_acknowledged_at: null,
    decline_note: null,
    community_discount: 0,
    napkin_attachment_id: null,
    ...overrides,
  }
}

function renderSessionPage(lang: 'fr' | 'en' = 'en', hash = '') {
  window.location.hash = hash
  const prefix = lang === 'en' ? '/en' : ''
  return render(
    <MemoryRouter initialEntries={[`${prefix}/session/session-1234`]}>
      <AuthContext.Provider value={authValue()}>
        <Routes>
          <Route path={`${prefix}/session/:id`} element={<SessionPage lang={lang} />} />
          <Route path={`${prefix}/login`} element={<p>login page</p>} />
        </Routes>
      </AuthContext.Provider>
    </MemoryRouter>,
  )
}

afterEach(() => {
  vi.restoreAllMocks()
})

describe('SessionPage onStatusChange 409 discrimination', () => {
  it('renders the capacity copy (not stale-conflict) and does not refetch on an "at capacity" 409', async () => {
    const getSession = vi
      .spyOn(sessionsApi, 'getSession')
      .mockResolvedValue({ session: makeSession() })
    vi.spyOn(sessionsApi, 'listMessages').mockResolvedValue({ messages: [] })
    vi.spyOn(advancementsApi, 'listAdvancements').mockResolvedValue({ advancements: [] })
    vi.spyOn(paymentsApi, 'getPaymentSummary').mockRejectedValue(new Error('no summary'))
    vi.spyOn(sessionsApi, 'patchSession').mockRejectedValue(
      new ApiError(409, 'active at capacity — ship or reject a current build first'),
    )

    renderSessionPage()

    fireEvent.click(await screen.findByRole('button', { name: /in progress/i }))

    expect(await screen.findByText(/already two active builds/i)).toBeInTheDocument()
    expect(screen.queryByText(/changed somewhere else/i)).not.toBeInTheDocument()
    // Capacity is a wall, not a stale row — refetching wouldn't free a slot,
    // so the initial load should be the only getSession call.
    expect(getSession).toHaveBeenCalledTimes(1)
  })

  it('refetches and does not render the capacity copy on a generic (stale-row) 409', async () => {
    const getSession = vi
      .spyOn(sessionsApi, 'getSession')
      .mockResolvedValue({ session: makeSession() })
    vi.spyOn(sessionsApi, 'listMessages').mockResolvedValue({ messages: [] })
    vi.spyOn(advancementsApi, 'listAdvancements').mockResolvedValue({ advancements: [] })
    vi.spyOn(paymentsApi, 'getPaymentSummary').mockRejectedValue(new Error('no summary'))
    vi.spyOn(sessionsApi, 'patchSession').mockRejectedValue(
      new ApiError(409, 'session has changed since you loaded it'),
    )

    renderSessionPage()

    fireEvent.click(await screen.findByRole('button', { name: /in progress/i }))

    await waitFor(() => expect(getSession).toHaveBeenCalledTimes(2))
    expect(screen.queryByText(/already two active builds/i)).not.toBeInTheDocument()
  })
})

describe('SessionPage onStatusChange in-flight guard', () => {
  it('disables the status pills while a PATCH is in flight, then re-enables them', async () => {
    vi.spyOn(sessionsApi, 'getSession').mockResolvedValue({ session: makeSession() })
    vi.spyOn(sessionsApi, 'listMessages').mockResolvedValue({ messages: [] })
    vi.spyOn(advancementsApi, 'listAdvancements').mockResolvedValue({ advancements: [] })
    vi.spyOn(paymentsApi, 'getPaymentSummary').mockRejectedValue(new Error('no summary'))
    let resolvePatch: (v: { session: SessionRow }) => void = () => {}
    vi.spyOn(sessionsApi, 'patchSession').mockReturnValue(
      new Promise((resolve) => {
        resolvePatch = resolve
      }),
    )

    renderSessionPage()

    const activeBtn = await screen.findByRole('button', { name: /in progress/i })
    fireEvent.click(activeBtn)

    // In flight: every pill in the strip (not just the one clicked) is
    // disabled — a double-click on a different pill must not fire a second
    // PATCH (the server emails the visitor on every status transition).
    await waitFor(() => expect(activeBtn).toBeDisabled())
    const rejectBtn = screen.getByRole('button', { name: /declined/i })
    expect(rejectBtn).toBeDisabled()

    resolvePatch({ session: makeSession({ status: 'active', updated_at: 1 }) })

    await waitFor(() => expect(rejectBtn).not.toBeDisabled())
  })
})

// A first load that died on anything but 401/403/404 used to leave the page on
// "Loading…" forever. It now gets its own screen with a retry.
describe('SessionPage failed first load', () => {
  function mockLoad() {
    vi.spyOn(sessionsApi, 'listMessages').mockResolvedValue({ messages: [] })
    vi.spyOn(paymentsApi, 'getPaymentSummary').mockRejectedValue(new Error('no summary'))
    return {
      getSession: vi.spyOn(sessionsApi, 'getSession'),
      listAdvancements: vi
        .spyOn(advancementsApi, 'listAdvancements')
        .mockResolvedValue({ advancements: [] }),
    }
  }

  // happy-dom reports the document as visible, so the event alone is a tab return.
  function returnToTab() {
    fireEvent(document, new Event('visibilitychange'))
  }

  it.each([
    ['a network rejection', new TypeError('Failed to fetch')],
    ['a 500', new ApiError(500, 'boom')],
    ['a 429', new ApiError(429, 'slow down')],
  ])('shows the message and a retry on %s (EN)', async (_name, err) => {
    mockLoad().getSession.mockRejectedValue(err)
    renderSessionPage()

    expect(
      await screen.findByRole('heading', { name: "This request couldn't load." }),
    ).toBeInTheDocument()
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Nothing is lost. Check your connection and try again.',
    )
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument()
    expect(screen.queryByText('Loading…')).not.toBeInTheDocument()
    expect(screen.queryByText(/don't have access/i)).not.toBeInTheDocument()
  })

  it.each([
    ['a network rejection', new TypeError('Failed to fetch')],
    ['a 500', new ApiError(500, 'boom')],
  ])('shows the message and a retry on %s (FR)', async (_name, err) => {
    mockLoad().getSession.mockRejectedValue(err)
    renderSessionPage('fr')

    expect(
      await screen.findByRole('heading', { name: 'La demande n’a pas pu charger.' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Rien n’est perdu. Vérifie ta connexion, pis réessaie.',
    )
    expect(screen.getByRole('button', { name: 'Réessayer' })).toBeInTheDocument()
    expect(screen.queryByText('Chargement…')).not.toBeInTheDocument()
  })

  it('shows a busy state while retrying, then the session, and refetches the advancements', async () => {
    const { getSession, listAdvancements } = mockLoad()
    let resolveRetry: (v: { session: SessionRow }) => void = () => {}
    getSession.mockRejectedValueOnce(new TypeError('Failed to fetch')).mockReturnValueOnce(
      new Promise((resolve) => {
        resolveRetry = resolve
      }),
    )
    listAdvancements.mockRejectedValueOnce(new TypeError('Failed to fetch'))
    renderSessionPage()

    const retry = await screen.findByRole('button', { name: 'Try again' })
    fireEvent.click(retry)

    expect(screen.getByRole('alert')).toHaveTextContent('Loading…')
    expect(retry).toHaveAttribute('aria-disabled', 'true')
    // A second tap while busy must not start a second load.
    fireEvent.click(retry)
    expect(getSession).toHaveBeenCalledTimes(2)
    expect(listAdvancements).toHaveBeenCalledTimes(1)

    resolveRetry({ session: makeSession() })

    expect(await screen.findByRole('button', { name: /in progress/i })).toBeInTheDocument()
    expect(screen.queryByText("This request couldn't load.")).not.toBeInTheDocument()
    await waitFor(() => expect(listAdvancements).toHaveBeenCalledTimes(2))
  })

  it('brings the message back and keeps focus on the button when the retry fails', async () => {
    const { getSession } = mockLoad()
    getSession.mockRejectedValue(new ApiError(503, 'down'))
    renderSessionPage()

    const retry = await screen.findByRole('button', { name: 'Try again' })
    retry.focus()
    fireEvent.click(retry)
    expect(screen.getByRole('alert')).toHaveTextContent('Loading…')
    // happy-dom keeps focus on a disabled button where a browser drops it, so
    // pin the attribute too.
    expect(retry).not.toHaveAttribute('disabled')

    expect(await screen.findByText(/nothing is lost/i)).toBeInTheDocument()
    expect(getSession).toHaveBeenCalledTimes(2)
    expect(retry).toHaveFocus()
    expect(retry).toHaveAttribute('aria-disabled', 'false')
  })

  it('goes to login when the retry answers 401', async () => {
    mockLoad()
      .getSession.mockRejectedValueOnce(new TypeError('Failed to fetch'))
      .mockRejectedValueOnce(new ApiError(401, 'signed out'))
    renderSessionPage()

    fireEvent.click(await screen.findByRole('button', { name: 'Try again' }))

    expect(await screen.findByText('login page')).toBeInTheDocument()
  })

  it.each([
    [404, 'Session not found.'],
    [403, "You don't have access to this session."],
  ])('keeps the %i screen, without a retry', async (status, heading) => {
    mockLoad().getSession.mockRejectedValue(new ApiError(status, 'no'))
    renderSessionPage()

    expect(await screen.findByRole('heading', { name: heading })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Try again' })).not.toBeInTheDocument()
  })

  it('recovers when a tab-return refresh succeeds', async () => {
    mockLoad()
      .getSession.mockRejectedValueOnce(new TypeError('Failed to fetch'))
      .mockResolvedValue({ session: makeSession() })
    renderSessionPage()

    await screen.findByRole('button', { name: 'Try again' })
    returnToTab()

    expect(await screen.findByRole('button', { name: /in progress/i })).toBeInTheDocument()
  })

  it('keeps the loaded session on screen when a tab-return refresh fails', async () => {
    const { getSession } = mockLoad()
    getSession
      .mockResolvedValueOnce({ session: makeSession() })
      .mockRejectedValue(new TypeError('Failed to fetch'))
    renderSessionPage()

    await screen.findByRole('button', { name: /in progress/i })
    returnToTab()

    expect(screen.getByText('Refreshing…')).toBeInTheDocument()
    await waitFor(() => expect(screen.queryByText('Refreshing…')).not.toBeInTheDocument())
    expect(getSession).toHaveBeenCalledTimes(2)
    expect(screen.getByRole('button', { name: /in progress/i })).toBeInTheDocument()
    expect(screen.queryByText("This request couldn't load.")).not.toBeInTheDocument()
  })

  it('ignores a first load that fails after a tab-return refresh already landed', async () => {
    let rejectFirst: (e: Error) => void = () => {}
    mockLoad()
      .getSession.mockReturnValueOnce(
        new Promise((_resolve, reject) => {
          rejectFirst = reject
        }),
      )
      .mockResolvedValue({ session: makeSession() })
    renderSessionPage()
    returnToTab()
    await screen.findByRole('button', { name: /in progress/i })

    await act(async () => rejectFirst(new TypeError('Failed to fetch')))

    expect(screen.getByRole('button', { name: /in progress/i })).toBeInTheDocument()
    expect(screen.queryByText("This request couldn't load.")).not.toBeInTheDocument()
  })
})

async function openComposer(lang: 'fr' | 'en' = 'en') {
  vi.spyOn(sessionsApi, 'getSession').mockResolvedValue({ session: makeSession() })
  vi.spyOn(sessionsApi, 'listMessages').mockResolvedValue({ messages: [] })
  vi.spyOn(advancementsApi, 'listAdvancements').mockResolvedValue({ advancements: [] })
  vi.spyOn(paymentsApi, 'getPaymentSummary').mockRejectedValue(new Error('no summary'))
  const upload = vi
    .spyOn(attachmentsApi, 'uploadAttachment')
    .mockImplementation(async (sessionId, file) => ({
      attachment: {
        id: `att-${file.name}`,
        session_id: sessionId,
        message_id: null,
        uploaded_by: 'marc@example.com',
        filename: file.name,
        content_type: file.type,
        size: file.size,
        r2_key: file.name,
        created_at: 0,
        kind: 'file',
        transcript: null,
      },
    }))
  renderSessionPage(lang, '#session-conversation')
  const input = await screen.findByLabelText(lang === 'fr' ? /joindre un fichier/i : /attach file/i)
  return { upload, input }
}

// Files are named <prefix>1.txt, <prefix>2.txt… in the order chosen.
async function choose(input: HTMLElement, prefix: string, count: number) {
  const files = Array.from(
    { length: count },
    (_, i) => new File(['x'], `${prefix}${i + 1}.txt`, { type: 'text/plain' }),
  )
  // act flushes the whole sequential loop, so a missing message below means
  // "never shown", not "not shown yet".
  await act(async () => {
    fireEvent.change(input, { target: { files } })
  })
}

const chips = () => screen.queryAllByText(/^[a-z]\d\.txt$/).map((el) => el.textContent)

// The server keeps the first five attachment ids of a message and ignores the
// rest without an error, so the composer must never stage a sixth: the visitor
// would see its chip, hit Send, and believe it went through.
describe('SessionPage attachment limit', () => {
  const OVER_LIMIT = {
    fr: 'Maximum 5 fichiers par message. Envoie les autres dans un deuxième message.',
    en: '5 files per message, max. Send the rest in a second message.',
  }

  it.each(['fr', 'en'] as const)(
    'uploads the first five of seven files and says so (%s)',
    async (lang) => {
      const { upload, input } = await openComposer(lang)
      await choose(input, 'a', 7)

      expect(await screen.findByRole('alert')).toHaveTextContent(OVER_LIMIT[lang])
      expect(upload).toHaveBeenCalledTimes(MAX_ATTACHMENTS_PER_MESSAGE)
      expect(chips()).toEqual(['a1.txt', 'a2.txt', 'a3.txt', 'a4.txt', 'a5.txt'])
    },
  )

  it('only fills the room left by files already pending', async () => {
    const { upload, input } = await openComposer()
    await choose(input, 'a', 3)
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    await choose(input, 'b', 4)

    expect(await screen.findByRole('alert')).toHaveTextContent(OVER_LIMIT.en)
    expect(upload).toHaveBeenCalledTimes(5)
    expect(chips()).toEqual(['a1.txt', 'a2.txt', 'a3.txt', 'b1.txt', 'b2.txt'])
  })

  it.each([1, 5])('shows no message when %i file(s) fit', async (count) => {
    const { upload, input } = await openComposer()
    await choose(input, 'a', count)

    expect(upload).toHaveBeenCalledTimes(count)
    expect(chips()).toHaveLength(count)
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('keeps an upload error visible when the same batch is over the limit', async () => {
    const { upload, input } = await openComposer()
    upload.mockRejectedValueOnce(new ApiError(415, 'file type not allowed'))
    await choose(input, 'a', 7)

    expect(await screen.findByRole('alert')).toHaveTextContent('file type not allowed')
    expect(screen.queryByText(OVER_LIMIT.en)).not.toBeInTheDocument()
    expect(upload).toHaveBeenCalledTimes(1)
  })

  it('sends exactly the attachments shown', async () => {
    const { input } = await openComposer()
    const post = vi.spyOn(sessionsApi, 'postMessage').mockRejectedValue(new Error('offline'))
    await choose(input, 'a', 7)
    const shown = chips()
    expect(shown).toHaveLength(5)

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Send' }))
    })

    expect(post).toHaveBeenCalledTimes(1)
    expect(post).toHaveBeenCalledWith(
      'session-1234',
      '',
      shown.map((name) => `att-${name}`),
    )
  })
})

describe('SessionPage message form names and file removal', () => {
  const COPY = {
    fr: {
      message: 'Ton message',
      list: 'Fichiers prêts à envoyer',
      remove: 'Retirer a1.txt',
      removeError: 'Le fichier a pas pu être retiré. Réessaie.',
    },
    en: {
      message: 'Your message',
      list: 'Files ready to send',
      remove: 'Remove a1.txt',
      removeError: "Couldn't remove that file. Try again.",
    },
  }

  it.each(['fr', 'en'] as const)('names the message box and the file list (%s)', async (lang) => {
    const { input } = await openComposer(lang)
    await choose(input, 'a', 1)

    const message = screen.getByRole('textbox', { name: COPY[lang].message })
    expect(message).toHaveAttribute('placeholder')
    expect(screen.getByRole('list', { name: COPY[lang].list })).toHaveTextContent('a1.txt')
    // Staging a file must not pull focus: only the × does.
    expect(message).not.toHaveFocus()
  })

  it.each(['fr', 'en'] as const)(
    'puts the file back once and says so when the removal fails (%s)',
    async (lang) => {
      const { input } = await openComposer(lang)
      const del = vi
        .spyOn(attachmentsApi, 'deleteAttachment')
        .mockRejectedValue(new TypeError('Failed to fetch'))
      await choose(input, 'a', 2)

      await act(async () => {
        fireEvent.click(screen.getByRole('button', { name: COPY[lang].remove }))
      })

      expect(del).toHaveBeenCalledWith('session-1234', 'att-a1.txt')
      expect(screen.getByRole('alert')).toHaveTextContent(COPY[lang].removeError)
      expect(chips().sort()).toEqual(['a1.txt', 'a2.txt'])
      expect(screen.getByRole('textbox', { name: COPY[lang].message })).toHaveFocus()
    },
  )

  it('clears the earlier error as a removal starts, then drops the file quietly', async () => {
    const { input } = await openComposer()
    let resolveDelete: () => void = () => {}
    vi.spyOn(attachmentsApi, 'deleteAttachment')
      .mockRejectedValueOnce(new ApiError(500, 'boom'))
      .mockReturnValueOnce(
        new Promise((resolve) => {
          resolveDelete = () => resolve({ ok: true })
        }),
      )
    await choose(input, 'a', 2)
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: COPY.en.remove }))
    })
    expect(screen.getByRole('alert')).toBeInTheDocument()

    const again = screen.getByRole('button', { name: COPY.en.remove })
    again.focus()
    fireEvent.click(again)

    // Still waiting on the server: chip gone, old alert gone, focus moved.
    expect(chips()).toEqual(['a2.txt'])
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: COPY.en.message })).toHaveFocus()

    await act(async () => resolveDelete())

    expect(chips()).toEqual(['a2.txt'])
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })
})
