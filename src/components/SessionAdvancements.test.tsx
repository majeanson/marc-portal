/**
 * Coverage for the loadError flag on the build-advancements timeline. Before
 * this fix, SessionPage's listAdvancements catch set the list to `[]` on any
 * failure — indistinguishable from a session that genuinely has zero
 * advancements yet. `loadError` (threaded from SessionPage's own fetch
 * effect) lets this component render "couldn't load" instead of the silently
 * wrong empty state.
 */

import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { SessionAdvancements } from './SessionAdvancements'
import type { AdvancementRow } from '../lib/advancementsApi'

const noop = vi.fn()

describe('SessionAdvancements loadError', () => {
  it('renders the empty state when items is [] and there is no load error', () => {
    render(
      <SessionAdvancements
        sessionId="s1"
        isAdmin={false}
        lang="en"
        items={[]}
        loading={false}
        loadError={false}
        onCreated={noop}
        onPatched={noop}
        onDeleted={noop}
      />,
    )
    expect(screen.getByText(/no advancements posted yet/i)).toBeInTheDocument()
  })

  it('renders a load-error line instead of the empty state when loadError is true', () => {
    render(
      <SessionAdvancements
        sessionId="s1"
        isAdmin={false}
        lang="en"
        items={[]}
        loading={false}
        loadError={true}
        onCreated={noop}
        onPatched={noop}
        onDeleted={noop}
      />,
    )
    expect(screen.queryByText(/no advancements posted yet/i)).not.toBeInTheDocument()
    expect(screen.getByRole('alert')).toHaveTextContent(/couldn.t load the advancements/i)
  })

  it('renders the FR load-error copy when lang=fr', () => {
    render(
      <SessionAdvancements
        sessionId="s1"
        isAdmin={false}
        lang="fr"
        items={[]}
        loading={false}
        loadError={true}
        onCreated={noop}
        onPatched={noop}
        onDeleted={noop}
      />,
    )
    expect(screen.getByRole('alert')).toHaveTextContent(/impossible de charger les avancées/i)
  })
})

describe('SessionAdvancements build controls', () => {
  it('names each build button and link by its step', () => {
    const row = (id: string, label: string): AdvancementRow => ({
      id,
      session_id: 's1',
      date: 1_700_000_000_000,
      author: 'marc',
      label,
      body: '',
      build_url: `https://${id}.example.com`,
      commit_sha: null,
      iframe_path: null,
      flags_json: '{}',
      flags: {},
      created_at: 1_700_000_000_000,
      updated_at: 1_700_000_000_000,
    })
    render(
      <SessionAdvancements
        sessionId="s1"
        isAdmin={false}
        lang="en"
        items={[row('a', 'Alpha'), row('b', 'Beta')]}
        loading={false}
        onCreated={noop}
        onPatched={noop}
        onDeleted={noop}
      />,
    )
    expect(screen.getAllByRole('button')).toHaveLength(2)
    expect(screen.getAllByRole('link')).toHaveLength(2)
    for (const label of ['Alpha', 'Beta']) {
      // The name computation may pad the sr-only span with a space.
      expect(
        screen.getByRole('button', { name: new RegExp(`^View this build → ?, ${label}$`) }),
      ).toBeInTheDocument()
      expect(
        screen.getByRole('link', { name: new RegExp(`^Open in new tab ↗ ?, ${label}$`) }),
      ).toBeInTheDocument()
    }
  })
})
