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

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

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

describe('Enter in the search field', () => {
  const field = () => screen.getByRole('searchbox')

  it.each([
    ['fr', '/intake'],
    ['en', '/en/intake'],
  ] as const)('%s: opens the first result and closes the panel', async (lang, href) => {
    searchRow(lang, false, 'intake', href)
    expect(document.querySelector('.site-search__result-main')).toHaveAttribute('href', href)
    fireEvent.keyDown(field(), { key: 'Enter' })
    await waitFor(() => expect(where()).toBe(href))
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it.each([
    ['question', '/question', '/question'],
    ['intake', '/intake', '/carte?layer=pages&node=page.intake'],
  ])('Ctrl+Enter on « %s » follows the rule for rows', async (query, href, expected) => {
    searchRow('fr', false, query, href)
    fireEvent.keyDown(field(), { key: 'Enter', ctrlKey: true })
    await waitFor(() => expect(where()).toBe(expected))
  })

  it.each(['', '   ', 'zzzzqqqq'])('does nothing on « %s »', (query) => {
    searchRow('fr', false, 'intake', '/intake')
    fireEvent.change(field(), { target: { value: query } })
    fireEvent.keyDown(field(), { key: 'Enter' })
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(where()).toBe('/')
  })

  it('leaves Enter to the IME while it is composing', () => {
    searchRow('fr', false, 'intake', '/intake')
    fireEvent.keyDown(field(), { key: 'Enter', isComposing: true })
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(where()).toBe('/')
  })

  // Not cancelling the keydown is what lets the browser click the control.
  // The row is focused first because `active` stays on it after Tab.
  it.each(['.site-search__close', '.site-search__on-map'])(
    'leaves Enter to %s, even after a row had focus',
    (selector) => {
      const { main } = searchRow('fr', false, 'intake', '/intake')
      const control = document.querySelector(selector)!
      expect(fireEvent.keyDown(control, { key: 'Enter' })).toBe(true)
      fireEvent.focus(main)
      expect(fireEvent.keyDown(control, { key: 'Enter' })).toBe(true)
      expect(where()).toBe('/')
    },
  )
})

describe('shortcut hints', () => {
  it.each([
    ['fr', 'MacIntel', '⌘K', 'Rechercher dans le site, ⌘K', '⌘↵ voir sur la carte'],
    ['fr', 'Win32', 'Ctrl K', 'Rechercher dans le site, Ctrl K', 'Ctrl ↵ voir sur la carte'],
    ['en', 'MacIntel', '⌘K', 'Search the site, ⌘K', '⌘↵ see on the map'],
    ['en', 'Win32', 'Ctrl K', 'Search the site, Ctrl K', 'Ctrl ↵ see on the map'],
  ] as const)('%s on %s', (lang, platform, keys, name, mapHint) => {
    vi.stubGlobal('navigator', { platform })
    searchRow(lang, false, 'intake', lang === 'fr' ? '/intake' : '/en/intake')
    expect(document.querySelector('.site-search__trigger')).toHaveAccessibleName(name)
    expect(document.querySelector('.site-search__trigger-hint')?.textContent).toBe(keys)
    expect(document.querySelector('.site-search__hint')).toHaveTextContent(mapHint)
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
