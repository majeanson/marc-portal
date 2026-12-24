/**
 * Which results may link to the atlas. Whether the map really renders those
 * nodes is checked against the DOM in SiteSearch.test.tsx.
 */

import { describe, expect, it } from 'vitest'
import { MAP_DATA } from '../map/data'
import type { MapData } from '../map/types'
import { SEARCH_CORPUS } from './corpus'
import { idsOnMap, mapHref } from './onMap'

function entry(id: string) {
  const found = SEARCH_CORPUS.find((e) => e.id === id)
  if (!found) throw new Error(`${id} is not in the search corpus`)
  return found
}

describe('idsOnMap', () => {
  it('has a public page the map draws, for both viewers', () => {
    expect(idsOnMap(false).has('page.intake')).toBe(true)
    expect(idsOnMap(true).has('page.intake')).toBe(true)
  })

  it('has page.question only if a pages group lists it', () => {
    entry('page.question')
    const listed = MAP_DATA.groups.some(
      (g) => g.layer === 'pages' && g.nodeIds.includes('page.question'),
    )
    expect(idsOnMap(false).has('page.question')).toBe(listed)
    expect(idsOnMap(true).has('page.question')).toBe(listed)
  })

  it('follows the groups: taking a node out of them takes it off the map', () => {
    const data: MapData = {
      ...MAP_DATA,
      groups: MAP_DATA.groups.map((g) => ({
        ...g,
        nodeIds: g.nodeIds.filter((id) => id !== 'page.intake'),
      })),
    }
    expect(idsOnMap(false, data).has('page.intake')).toBe(false)
  })

  it('keeps admin-only nodes from a visitor', () => {
    expect(idsOnMap(true).has('page.admin-inbox')).toBe(true)
    expect(idsOnMap(false).has('page.admin-inbox')).toBe(false)
  })

  it('ignores a node drawn only in a layer its link does not open', () => {
    // The Data layer lists some pages too, but a page's link opens Pages.
    const data: MapData = {
      ...MAP_DATA,
      groups: MAP_DATA.groups.filter((g) => g.layer === 'data'),
    }
    expect(data.groups.some((g) => g.nodeIds.includes('page.intake'))).toBe(true)
    expect(idsOnMap(false, data).has('page.intake')).toBe(false)
  })
})

describe('mapHref', () => {
  it('names the node only when it is drawn', () => {
    const e = entry('page.intake')
    expect(mapHref(e, 'fr', true)).toBe('/carte?layer=pages&node=page.intake')
    expect(mapHref(e, 'en', true)).toBe('/en/map?layer=pages&node=page.intake')
    expect(mapHref(e, 'fr', false)).toBe('/carte?layer=pages')
    expect(mapHref(entry('table.tenants'), 'en', false)).toBe('/en/map?layer=data')
  })
})
