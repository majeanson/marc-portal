/**
 * Which search results can promise a highlight on the /carte atlas.
 *
 * The corpus holds every node the map knows about, but a layer only draws the
 * ones a group lists. The rest (page.question for visitors, some 50 API, table
 * and operator nodes for Marc) used to get an "on the map" link too: it opened
 * the atlas, highlighted nothing and gave no error. So the answer is read from
 * the layout the map renders. A list of ids kept here would drift the first
 * time a group changes.
 */

import type { Lang } from '../../i18n'
import { MAP_DATA } from '../map/data'
import { filterForViewer } from '../map/filter'
import { drawnNodeIds } from '../map/layout'
import type { LayerId, MapData, NodeKind } from '../map/types'
import type { SearchEntry } from './corpus'

/** Which atlas layer best shows a node of this kind. */
export function mapLayerFor(kind: NodeKind): LayerId {
  if (kind === 'page' || kind === 'section') return 'pages'
  if (kind === 'admin-tile') return 'admin'
  return 'data'
}

/** Ids of the nodes this viewer would see drawn in the layer their link opens. */
export function idsOnMap(isAdmin: boolean, data: MapData = MAP_DATA): Set<string> {
  const seen = filterForViewer(data, isAdmin)
  const drawn = new Map<LayerId, Set<string>>()
  const ids = new Set<string>()
  for (const node of seen.nodes) {
    const layer = mapLayerFor(node.kind)
    const inLayer = drawn.get(layer) ?? drawnNodeIds(seen, layer)
    drawn.set(layer, inLayer)
    if (inLayer.has(node.id)) ids.add(node.id)
  }
  return ids
}

/** Atlas URL for an entry. Without a drawn node it stops at the layer, so the
 *  address never names a node the page can't show. */
export function mapHref(entry: SearchEntry, lang: Lang, onMap: boolean): string {
  const base = lang === 'en' ? '/en/map' : '/carte'
  const layer = `${base}?layer=${mapLayerFor(entry.kind)}`
  return onMap ? `${layer}&node=${encodeURIComponent(entry.id)}` : layer
}
