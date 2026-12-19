// Between the site's areas and addresses and the street engine's names for them.
import type { Occasion, Zone } from '../../data/vocabulary.ts'
import { NO_FILTERS, type Area } from '../../listing/listing.ts'
import { queryToParams } from '../../listing/url.ts'
import type { StreetArea } from './engine.js'

/** The engine's name for an area: a zone, or the whole city ("London"). */
export function toStreetArea(area: Area): StreetArea {
  return area.kind === 'zone' ? { kind: 'zone', name: area.zone } : { kind: 'all', name: 'London' }
}

/** The site's area for the engine's. */
export function fromStreetArea(area: StreetArea): Area {
  return area.kind === 'zone' ? { kind: 'zone', zone: area.name as Zone } : { kind: 'anywhere' }
}

/** The web address of an area's street, e.g. /street?occasion=date-night&zone=east. */
export function streetPath(occasion: string, area: StreetArea): string {
  return `/street?${queryToParams({ occasion: occasion as Occasion, area: fromStreetArea(area), filters: NO_FILTERS })}`
}
