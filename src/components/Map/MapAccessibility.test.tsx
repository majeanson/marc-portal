/**
 * What assistive tech gets from the map. Every layer keeps its links under a
 * labelled group (an img would hide them from a screen reader while they still
 * take focus), and the layer switcher is a radiogroup driven by all four
 * arrow keys.
 */

import { useState } from 'react'
import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import type { Lang } from '../../i18n'
import { MAP_DATA } from '../../lib/map/data'
import { filterForViewer } from '../../lib/map/filter'
import type { LayerId } from '../../lib/map/types'
import { MapCanvas } from './MapCanvas'
import { MapLegend } from './MapLegend'

const data = filterForViewer(MAP_DATA, false)
const journey = data.journeys[0]

function renderLayer(layer: LayerId, lang: Lang) {
  return render(
    <MemoryRouter>
      <MapCanvas layer={layer} data={data} lang={lang} isAdmin={false} onSelectFeature={() => {}} />
    </MemoryRouter>,
  )
}

describe('map layers', () => {
  it.each([
    ['pages', 'fr', 'Carte des pages'],
    ['pages', 'en', 'Pages map'],
    ['data', 'fr', 'Flux de données'],
    ['data', 'en', 'Data flow map'],
    ['journeys', 'fr', journey.label.fr],
    ['journeys', 'en', journey.label.en],
  ] as const)('%s (%s) exposes its links inside a labelled group', (layer, lang, name) => {
    const { container } = renderLayer(layer, lang)
    const map = screen.getByRole('group', { name })
    expect(map.tagName.toLowerCase()).toBe('svg')
    expect(within(map).getAllByRole('link').length).toBeGreaterThan(0)
    // Testing Library doesn't prune an img's children, so finding links by
    // role isn't enough on its own to prove no img wraps them.
    expect(container.querySelector('[role="img"] a')).toBeNull()
  })

  it.each([
    ['pages', 'Carte des pages (liste)'],
    ['data', 'Flux de données (liste)'],
  ] as const)('%s names its phone list', (layer, name) => {
    renderLayer(layer, 'fr')
    expect(screen.getByRole('group', { name })).toBeInTheDocument()
  })

  it.each(['pages', 'data'] as const)('%s hides its edges from assistive tech', (layer) => {
    const { container } = renderLayer(layer, 'fr')
    expect(container.querySelector('.map-edges')).toHaveAttribute('aria-hidden', 'true')
  })

  it('journeys hides the loose step badges and keeps the order in one list', () => {
    const { container } = renderLayer('journeys', 'fr')
    expect(container.querySelector('.map-journey')).toHaveAttribute('aria-hidden', 'true')

    const labels = journey.steps.flatMap(
      (s) => data.nodes.find((n) => n.id === s.nodeId)?.label.fr ?? [],
    )
    const lists = screen.getAllByRole('list', { name: journey.label.fr })
    expect(lists).toHaveLength(1)
    const steps = [...lists[0].querySelectorAll('.map-card__label')].map((el) => el.textContent)
    expect(steps).toEqual(labels)
  })
})

function Legend({ initial }: { initial: LayerId }) {
  const [layer, setLayer] = useState<LayerId>(initial)
  return (
    <MapLegend
      lang="fr"
      layer={layer}
      setLayer={setLayer}
      data={data}
      setActiveJourneyId={() => {}}
      realIsAdmin={false}
      previewAsUser={false}
      setPreviewAsUser={() => {}}
    />
  )
}

describe('layer switcher', () => {
  it('is a labelled radiogroup', () => {
    render(<Legend initial="vision" />)
    const group = screen.getByRole('radiogroup', { name: 'Couche de la carte' })
    expect(within(group).getAllByRole('radio')).toHaveLength(5)
  })

  it.each([
    ['ArrowRight', 'pages', 'Flux de données'],
    ['ArrowDown', 'pages', 'Flux de données'],
    ['ArrowLeft', 'pages', 'Vue d’ensemble'],
    ['ArrowUp', 'pages', 'Vue d’ensemble'],
    ['ArrowDown', 'admin', 'Vue d’ensemble'],
    ['ArrowUp', 'vision', 'Admin'],
  ] as const)('%s from %s selects and focuses « %s »', async (key, initial, expected) => {
    render(<Legend initial={initial} />)
    const current = screen.getByRole('radio', { checked: true })
    current.focus()
    // fireEvent returns false when the handler called preventDefault, which
    // is what stops Up/Down from scrolling the page.
    expect(fireEvent.keyDown(current, { key })).toBe(false)

    const next = screen.getByRole('radio', { name: expected })
    expect(next).toBeChecked()
    expect(screen.getAllByRole('radio', { checked: true })).toHaveLength(1)
    await waitFor(() => expect(next).toHaveFocus())
  })
})
