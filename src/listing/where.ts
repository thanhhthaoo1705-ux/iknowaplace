// The "Where?" screen: zones and neighbourhoods with counts for the chosen occasion.

import type { Place } from '../data/types.ts'
import { ZONES, type Occasion, type Zone } from '../data/vocabulary.ts'
import { isInArea, matchesOccasion } from './listing.ts'

/** Neighbourhoods with fewer places than this are hidden (still reachable via their zone). */
export const MIN_PLACES_PER_NEIGHBOURHOOD = 3

export type NeighbourhoodChoice = { neighbourhood: string; count: number }

export type ZoneChoice = {
  zone: Zone
  count: number
  /** A–Z. A borderline neighbourhood appears under each of its zones. */
  neighbourhoods: NeighbourhoodChoice[]
}

export type WhereChoices = {
  anywhereCount: number
  /** In the locked order (Central, North, East, South, West); empty zones are left out. */
  zones: ZoneChoice[]
}

export function whereChoices(places: Place[], occasion?: Occasion): WhereChoices {
  const matching = places.filter((p) => matchesOccasion(p, occasion))

  // Count each neighbourhood once, across all its places.
  const neighbourhoodCounts = new Map<string, number>()
  for (const p of matching) {
    neighbourhoodCounts.set(p.neighbourhood, (neighbourhoodCounts.get(p.neighbourhood) ?? 0) + 1)
  }

  const zones = ZONES.map((zone): ZoneChoice => {
    const inZone = matching.filter((p) => isInArea(p, { kind: 'zone', zone }))
    const names = [...new Set(inZone.map((p) => p.neighbourhood))]
    const neighbourhoods = names
      .map((neighbourhood) => ({ neighbourhood, count: neighbourhoodCounts.get(neighbourhood) ?? 0 }))
      .filter((n) => n.count >= MIN_PLACES_PER_NEIGHBOURHOOD)
      .sort((a, b) => a.neighbourhood.localeCompare(b.neighbourhood, 'en-GB'))
    return { zone, count: inZone.length, neighbourhoods }
  }).filter((z) => z.count > 0)

  return { anywhereCount: matching.length, zones }
}
