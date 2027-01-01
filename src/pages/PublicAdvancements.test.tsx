/**
 * The public share page repeats the same two build controls on every step. A
 * screen reader listing buttons or links heard « Voir ce build » over and over
 * with no way to tell the steps apart, so each name now ends with its step.
 * A failed load also has to say what failed, not reuse the admin form's line.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { PublicAdvancements } from './PublicAdvancements'
import { listPublicAdvancements, type PublicAdvancementRow } from '../lib/advancementsApi'
import { listPublicVouches } from '../lib/vouchesApi'
import { listPublicProjects } from '../lib/sessionsApi'

vi.mock('../lib/advancementsApi', () => ({ listPublicAdvancements: vi.fn() }))
vi.mock('../lib/vouchesApi', () => ({ listPublicVouches: vi.fn() }))
vi.mock('../lib/sessionsApi', () => ({ listPublicProjects: vi.fn() }))
// Chrome that needs AuthProvider/Tenant is irrelevant to what is asserted here.
vi.mock('../components/Header', () => ({ Header: () => null }))
vi.mock('../components/Footer', () => ({ Footer: () => null }))
vi.mock('../components/ShareModal', () => ({ ShareModal: () => null }))
// The scrubber has build controls of its own; only the list is under test.
vi.mock('../components/TimeTravelScrubber', () => ({ TimeTravelScrubber: () => null }))
const mockList = vi.mocked(listPublicAdvancements)

beforeEach(() => {
  vi.mocked(listPublicVouches).mockResolvedValue({ vouches: [] })
  vi.mocked(listPublicProjects).mockResolvedValue({ projects: [] })
})

afterEach(() => {
  mockList.mockReset()
})

function row(id: string, label: string): PublicAdvancementRow {
  return {
    id,
    session_id: 's1',
    date: 1_700_000_000_000,
    label,
    body: '',
    build_url: `https://${id}.example.com`,
    commit_sha: null,
    iframe_path: null,
  }
}
const advancements = [row('a', 'Alpha'), row('b', 'Beta')]

function renderPage(lang: 'fr' | 'en') {
  const router = createMemoryRouter(
    [{ path: '/share/:id', element: <PublicAdvancements lang={lang} /> }],
    { initialEntries: ['/share/s1'] },
  )
  return render(<RouterProvider router={router} />)
}

// position:absolute makes the sr-only span block-level, so the name
// computation may pad it with a space before the comma.
const named = (visible: string, label: string) => new RegExp(`^${visible} ?, ${label}$`)

describe.each([
  {
    lang: 'fr' as const,
    view: 'Voir ce build →',
    hide: 'Cacher l’aperçu',
    tab: 'Ouvrir dans un onglet ↗',
    loadError: 'Impossible de charger les avancées.',
    retry: 'Réessayer',
  },
  {
    lang: 'en' as const,
    view: 'View this build →',
    hide: 'Hide preview',
    tab: 'Open in new tab ↗',
    loadError: "Couldn't load the advancements.",
    retry: 'Try again',
  },
])('PublicAdvancements ($lang)', ({ lang, view, hide, tab, loadError, retry }) => {
  it('names each build button and link by its step', async () => {
    mockList.mockResolvedValue({ advancements })
    renderPage(lang)
    await screen.findByText('Alpha')
    expect(screen.getAllByRole('button', { name: new RegExp(`^${view}`) })).toHaveLength(2)
    expect(screen.getAllByRole('link', { name: new RegExp(`^${tab}`) })).toHaveLength(2)
    for (const { id, label } of advancements) {
      const button = screen.getByRole('button', { name: named(view, label) })
      const link = screen.getByRole('link', { name: named(tab, label) })
      expect(link).toHaveAttribute('href', `https://${id}.example.com`)
      for (const control of [button, link]) expect(control).not.toHaveAttribute('aria-label')
      // Visible text is untouched: the step lives only in the sr-only span.
      expect(button.firstChild?.textContent).toBe(view)
      expect(link.firstChild?.textContent).toBe(tab)
      expect(button.querySelector('.sr-only')?.textContent).toBe(`, ${label}`)
      expect(link.querySelector('.sr-only')?.textContent).toBe(`, ${label}`)
    }
  })

  it('keeps the step in the name once its preview is open', async () => {
    mockList.mockResolvedValue({ advancements })
    renderPage(lang)
    const button = await screen.findByRole('button', { name: named(view, 'Alpha') })
    expect(button).toHaveAttribute('aria-expanded', 'false')
    fireEvent.click(button)
    expect(screen.getByRole('button', { name: named(hide, 'Alpha') })).toHaveAttribute(
      'aria-expanded',
      'true',
    )
    expect(screen.getByRole('button', { name: named(view, 'Beta') })).toHaveAttribute(
      'aria-expanded',
      'false',
    )
  })

  it('says what failed to load, and retry brings the list back', async () => {
    mockList.mockRejectedValueOnce(new Error('offline'))
    mockList.mockResolvedValueOnce({ advancements })
    renderPage(lang)
    expect(await screen.findByRole('alert')).toHaveTextContent(loadError)
    fireEvent.click(screen.getByRole('button', { name: retry }))
    expect(await screen.findByText('Alpha')).toBeInTheDocument()
    expect(screen.queryByRole('alert')).toBeNull()
  })
})
