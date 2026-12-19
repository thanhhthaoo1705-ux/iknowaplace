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

/**
 * The line under each zone on "Where to?" and on the map's zone labels: its three neighbourhoods with the
 * most places for the occasion, most first (ties A–Z), joined with " · ". Only places whose main zone it is
 * count, so a borderline neighbourhood is named by its own zone. No numbers are shown.
 */
export function zoneTeaser(places: Place[], zone: Zone, occasion?: Occasion): string {
  const counts = new Map<string, number>()
  for (const p of places) {
    if (p.zone === zone && matchesOccasion(p, occasion)) counts.set(p.neighbourhood, (counts.get(p.neighbourhood) ?? 0) + 1)
  }
  return [...counts]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'en-GB'))
    .slice(0, 3)
    .map(([n]) => n)
    .join(' · ')
}
