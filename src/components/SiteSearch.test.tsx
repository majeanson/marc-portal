/**
 * The "on the map" link is a promise that something lights up on /carte. The
 * guard renders the real map layers and looks for the element Map.tsx would
 * scroll to, so a node dropped from a group, or a change in how a layer draws,
 * fails here instead of leaving a link that does nothing.
 */

import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter, useLocation } from 'react-router-dom'
import { AuthContext, type AuthState } from '../lib/authContext'
import type { Lang } from '../i18n'
import { MAP_DATA } from '../lib/map/data'
import { filterForViewer } from '../lib/map/filter'
import { visibleEntries } from '../lib/search/corpus'
import { idsOnMap, mapLayerFor } from '../lib/search/onMap'
import { MapCanvas } from './Map/MapCanvas'
import { SiteSearch } from './SiteSearch'

function authValue(isAdmin: boolean): AuthState {
  return {
    email: null,
    isAdmin,
    realIsAdmin: isAdmin,
    previewAsUser: false,
    setPreviewAsUser: vi.fn(),
    loading: false,
    requestLink: vi.fn().mockResolvedValue({ sent: true }),
    logout: vi.fn().mockResolvedValue(undefined),
    refresh: vi.fn().mockResolvedValue(undefined),
  }
}

function Where() {
  const { pathname, search } = useLocation()
  return <output data-testid="where">{pathname + search}</output>
}

/** Open the panel, type a query, return the row whose main link is `href`. */
function searchRow(lang: Lang, isAdmin: boolean, query: string, href: string) {
  render(
    <MemoryRouter>
      <AuthContext.Provider value={authValue(isAdmin)}>
        <SiteSearch lang={lang} />
        <Where />
      </AuthContext.Provider>
    </MemoryRouter>,
  )
  fireEvent.click(screen.getByRole('button'))
  const dialog = screen.getByRole('dialog')
  fireEvent.change(within(dialog).getByRole('searchbox'), { target: { value: query } })
  const main = dialog.querySelector<HTMLElement>(`.site-search__result-main[href="${href}"]`)
  if (!main) throw new Error(`no result links to ${href}`)
  return { main, onMap: main.parentElement!.querySelector('.site-search__on-map') }
}

const where = () => screen.getByTestId('where').textContent

afterEach(cleanup)

describe('on-map link', () => {
  it.each([
    ['fr', '/question', '/intake', '/carte'],
    ['en', '/en/question', '/en/intake', '/en/map'],
  ] as const)('%s: absent on /question, present on Intake', (lang, question, intake, map) => {
    expect(searchRow(lang, false, 'question', question).onMap).toBeNull()
    cleanup()
    expect(searchRow(lang, false, 'intake', intake).onMap).toHaveAttribute(
      'href',
      `${map}?layer=pages&node=page.intake`,
    )
  })

  it.each([
    ['question', '/question', '/question'],
    ['intake', '/intake', '/carte?layer=pages&node=page.intake'],
  ])('Ctrl+Enter on « %s » goes where the row can take you', async (query, href, expected) => {
    const { main } = searchRow('fr', false, query, href)
    fireEvent.focus(main)
    fireEvent.keyDown(main, { key: 'Enter', ctrlKey: true })
    await waitFor(() => expect(where()).toBe(expected))
  })

  it('a result with no page and no drawn node still opens its layer', async () => {
    const { main, onMap } = searchRow('fr', true, 'tenant_domains', '/carte?layer=data')
    expect(onMap).toBeNull()
    fireEvent.click(main)
    await waitFor(() => expect(where()).toBe('/carte?layer=data'))
  })
})

describe('every offered link has something to highlight', () => {
  it.each([
    ['visitor', false],
    ['admin', true],
  ] as const)('%s', (_, isAdmin) => {
    const data = filterForViewer(MAP_DATA, isAdmin)
    const ids = idsOnMap(isAdmin)
    const offered = visibleEntries(isAdmin).filter((e) => ids.has(e.id))
    expect(offered.length).toBeGreaterThan(0)

    const missing: string[] = []
    for (const layer of new Set(offered.map((e) => mapLayerFor(e.kind)))) {
      const { container, unmount } = render(
        <MemoryRouter>
          <MapCanvas
            layer={layer}
            data={data}
            lang="fr"
            isAdmin={isAdmin}
            onSelectFeature={() => {}}
          />
        </MemoryRouter>,
      )
      for (const e of offered.filter((o) => mapLayerFor(o.kind) === layer)) {
        // Both renderings: CSS shows the card on phones, the SVG node above.
        for (const box of ['svg', '.map-cards']) {
          if (!container.querySelector(`${box} [data-search-node="${e.id}"]`)) {
            missing.push(`${e.id} (${layer}, ${box})`)
          }
        }
      }
      unmount()
    }
    expect(missing).toEqual([])
  })
})
