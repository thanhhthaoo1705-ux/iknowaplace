// Choosing which candidates are worth reading: skip places we already have, then rank the
// rest by how well they'd fill the site's gaps (see Question 4 in docs/PRODUCT.md).

import type { Zone } from '../../src/data/vocabulary.ts'
import { websiteKey, type OsmAmenity, type RawCandidate } from './osm.ts'

export type Candidate = RawCandidate & {
  neighbourhood: string
  zone: Zone
  alsoInZone?: Zone
}

export type ScoredCandidate = Candidate & { gapScore: number }

/** What we already know about, so it isn't discovered again. */
export type KnownPlace = { name: string; websiteUrl?: string; bookingUrl?: string; osmId?: string }

const simpleName = (name: string) =>
  name
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/^the\s+/, '')
    .replace(/[^a-z0-9]/g, '')

/** Removes candidates already on the site or in the answer key (same OSM id, website or name). */
export function removeKnown(candidates: Candidate[], known: KnownPlace[]): Candidate[] {
  const osmIds = new Set(known.map((k) => k.osmId).filter(Boolean))
  const sites = new Set(
    known.flatMap((k) => [k.websiteUrl, k.bookingUrl]).filter((u): u is string => !!u).map(websiteKey),
  )
  const names = new Set(known.map((k) => simpleName(k.name)))
  return candidates.filter(
    (c) => !osmIds.has(c.osmId) && !sites.has(websiteKey(c.website)) && !names.has(simpleName(c.name)),
  )
}

/** OSM sometimes lists the same venue twice (e.g. as a point and a building): keep the first. */
export function removeDuplicates(candidates: Candidate[]): Candidate[] {
  const seen = new Set<string>()
  return candidates.filter((c) => {
    const keys = [`site:${websiteKey(c.website)}`, `name:${simpleName(c.name)}:${c.neighbourhood}`]
    if (keys.some((k) => seen.has(k))) return false
    keys.forEach((k) => seen.add(k))
    return true
  })
}

export type SiteCounts = {
  zones: Record<Zone, number>
  neighbourhoods: Map<string, number>
}

export function countSite(places: { zone: Zone; alsoInZone?: Zone; neighbourhood: string }[]): SiteCounts {
  const zones: Record<Zone, number> = { Central: 0, North: 0, East: 0, South: 0, West: 0 }
  const neighbourhoods = new Map<string, number>()
  for (const p of places) {
    zones[p.zone]++
    if (p.alsoInZone) zones[p.alsoInZone]++
    neighbourhoods.set(p.neighbourhood, (neighbourhoods.get(p.neighbourhood) ?? 0) + 1)
  }
  return { zones, neighbourhoods }
}

const TYPE_BONUS: Record<OsmAmenity, number> = { restaurant: 0, bar: 0.5, pub: 0.5 }

/**
 * How useful a candidate would be, from 0 upwards:
 * - thin zones score higher (the busiest zone scores 0)
 * - bars and pubs get a bonus (the site is mostly restaurants)
 * - neighbourhoods with 1–2 places get a bonus (one more could give them their own chip)
 */
export function gapScore(c: Candidate, counts: SiteCounts): number {
  const busiest = Math.max(...Object.values(counts.zones), 1)
  const zoneGap = 1 - Math.min(counts.zones[c.zone], counts.zones[c.alsoInZone ?? c.zone]) / busiest
  const inNeighbourhood = counts.neighbourhoods.get(c.neighbourhood) ?? 0
  const chipBonus = inNeighbourhood >= 1 && inNeighbourhood <= 2 ? 0.3 : 0
  return Math.round((zoneGap + TYPE_BONUS[c.amenity] + chipBonus) * 100) / 100
}

/** The best-scoring candidates, at most maxPerNeighbourhood from any one neighbourhood. */
export function shortlist(
  candidates: Candidate[],
  counts: SiteCounts,
  size: number,
  maxPerNeighbourhood: number,
): ScoredCandidate[] {
  const scored = candidates
    .map((c) => ({ ...c, gapScore: gapScore(c, counts) }))
    .sort((a, b) => b.gapScore - a.gapScore || a.name.localeCompare(b.name, 'en-GB') || a.osmId.localeCompare(b.osmId))

  const perNeighbourhood = new Map<string, number>()
  const picked: ScoredCandidate[] = []
  for (const c of scored) {
    if (picked.length >= size) break
    const n = perNeighbourhood.get(c.neighbourhood) ?? 0
    if (n >= maxPerNeighbourhood) continue
    perNeighbourhood.set(c.neighbourhood, n + 1)
    picked.push(c)
  }
  return picked
}
