// Choosing which candidates are worth reading: skip places we already have, then rank the
// rest by how well they'd fill the site's gaps (see Question 4 in docs/PRODUCT.md).

import { OCCASIONS, ZONES, type CuisineGroup, type Occasion, type Zone } from '../../src/data/vocabulary.ts'
import { THIN_SPOTS } from './config.ts'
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

/** A candidate from an earlier round, in the shape removeKnown expects. */
export const asKnown = (c: Candidate): KnownPlace => ({ name: c.name, websiteUrl: c.website, osmId: c.osmId })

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
  /** Places per zone and occasion, e.g. cells.South['special-occasion']. */
  cells: Record<Zone, Record<Occasion, number>>
}

export function countSite(places: { zone: Zone; alsoInZone?: Zone; neighbourhood: string; occasions?: readonly Occasion[] }[]): SiteCounts {
  const zones: Record<Zone, number> = { Central: 0, North: 0, East: 0, South: 0, West: 0 }
  const cells = Object.fromEntries(ZONES.map((z) => [z, Object.fromEntries(OCCASIONS.map((o) => [o, 0]))])) as SiteCounts['cells']
  const neighbourhoods = new Map<string, number>()
  for (const p of places) {
    for (const z of p.alsoInZone ? [p.zone, p.alsoInZone] : [p.zone]) {
      zones[z]++
      for (const o of p.occasions ?? []) cells[z][o]++
    }
    neighbourhoods.set(p.neighbourhood, (neighbourhoods.get(p.neighbourhood) ?? 0) + 1)
  }
  return { zones, neighbourhoods, cells }
}

/** How empty one zone's cell for an occasion is, from 0 (as full as the fullest zone) to 1 (empty). */
export function cellGap(counts: SiteCounts, zone: Zone, occasion: Occasion): number {
  const fullest = Math.max(...ZONES.map((z) => counts.cells[z][occasion]))
  return fullest ? 1 - counts.cells[zone][occasion] / fullest : 0
}

/** The thin cells: an occasion in a zone with at most THIN_SPOTS.thinShare of the fullest zone's places for it. */
export function thinSpots(counts: SiteCounts, share = THIN_SPOTS.thinShare): { zone: Zone; occasion: Occasion }[] {
  return OCCASIONS.flatMap((occasion) => {
    const fullest = Math.max(...ZONES.map((z) => counts.cells[z][occasion]))
    return ZONES.filter((zone) => fullest > 0 && counts.cells[zone][occasion] <= fullest * share).map((zone) => ({ zone, occasion }))
  })
}

/**
 * How useful a candidate would be, from 0 upwards:
 * - the occasion this kind of place most often adds (special occasion for restaurants, just me
 *   for bars) scores higher where that zone's cell is thin (weighted most)
 * - thin zones score higher overall (the busiest zone scores 0)
 * - neighbourhoods with 1–2 places get a bonus (one more could give them their own chip)
 * The mix of restaurants, bars and pubs is handled by the shortlist's quotas, not the score.
 */
export function gapScore(c: Candidate, counts: SiteCounts, rules = THIN_SPOTS): number {
  const zones = c.alsoInZone ? [c.zone, c.alsoInZone] : [c.zone]
  const busiest = Math.max(...Object.values(counts.zones), 1)
  const zoneGap = Math.max(...zones.map((z) => 1 - counts.zones[z] / busiest))
  const occasionGap = Math.max(0, ...rules.focus[c.amenity].flatMap((o) => zones.map((z) => cellGap(counts, z, o))))
  const inNeighbourhood = counts.neighbourhoods.get(c.neighbourhood) ?? 0
  const chipBonus = inNeighbourhood >= 1 && inNeighbourhood <= 2 ? 0.3 : 0
  return Math.round((zoneGap * rules.zoneWeight + occasionGap * rules.occasionWeight + chipBonus) * 100) / 100
}

export type ShortlistRules = {
  size: number
  /** Share of the shortlist for each kind of place, e.g. half restaurants. */
  typeShares: Record<OsmAmenity, number>
  /** Most of the shortlist any one zone may take (0–1). */
  maxZoneShare: number
  maxPerNeighbourhood: number
}

/**
 * The best-scoring candidates, filling each type's share first, then any spare places,
 * without letting one zone or neighbourhood take over.
 */
export function shortlist(
  candidates: Candidate[],
  counts: SiteCounts,
  rules: ShortlistRules,
  score: (c: Candidate) => number = (c) => gapScore(c, counts),
): ScoredCandidate[] {
  const scored = candidates
    .map((c) => ({ ...c, gapScore: score(c) }))
    .sort((a, b) => b.gapScore - a.gapScore || a.name.localeCompare(b.name, 'en-GB') || a.osmId.localeCompare(b.osmId))

  const maxPerZone = Math.max(1, Math.floor(rules.size * rules.maxZoneShare))
  const typeTarget = (t: OsmAmenity) => Math.round(rules.size * rules.typeShares[t])
  const perZone = new Map<string, number>()
  const perNeighbourhood = new Map<string, number>()
  const perType = new Map<string, number>()
  const picked: ScoredCandidate[] = []
  const chosen = new Set<string>()

  const tryPick = (c: ScoredCandidate, respectTypeShare: boolean) => {
    if (picked.length >= rules.size || chosen.has(c.osmId)) return
    if (respectTypeShare && (perType.get(c.amenity) ?? 0) >= typeTarget(c.amenity)) return
    if ((perZone.get(c.zone) ?? 0) >= maxPerZone) return
    if ((perNeighbourhood.get(c.neighbourhood) ?? 0) >= rules.maxPerNeighbourhood) return
    picked.push(c)
    chosen.add(c.osmId)
    perZone.set(c.zone, (perZone.get(c.zone) ?? 0) + 1)
    perNeighbourhood.set(c.neighbourhood, (perNeighbourhood.get(c.neighbourhood) ?? 0) + 1)
    perType.set(c.amenity, (perType.get(c.amenity) ?? 0) + 1)
  }

  for (const c of scored) tryPick(c, true) // each type's share first
  for (const c of scored) tryPick(c, false) // then fill any gaps
  return picked
}

// ---------- Round 5: like the Insider's picks (owner, 23 Dec 2026) ----------

/** OpenStreetMap cuisine words → the site's cuisine groups (only the common ones; the rest count as unknown). */
const OSM_CUISINE_GROUPS: Record<string, CuisineGroup> = {
  british: 'British & Irish', irish: 'British & Irish', french: 'French', italian: 'Italian & pizza', pizza: 'Italian & pizza',
  spanish: 'Spanish & Portuguese', portuguese: 'Spanish & Portuguese', tapas: 'Spanish & Portuguese',
  greek: 'Greek & Middle Eastern', lebanese: 'Greek & Middle Eastern', turkish: 'Greek & Middle Eastern',
  middle_eastern: 'Greek & Middle Eastern', persian: 'Greek & Middle Eastern', israeli: 'Greek & Middle Eastern',
  indian: 'Indian & South Asian', nepalese: 'Indian & South Asian', sri_lankan: 'Indian & South Asian', pakistani: 'Indian & South Asian',
  chinese: 'Chinese', japanese: 'Japanese', sushi: 'Japanese', ramen: 'Japanese', korean: 'Korean',
  thai: 'Southeast Asian', vietnamese: 'Southeast Asian', asian: 'Southeast Asian', malaysian: 'Southeast Asian', filipino: 'Southeast Asian',
  african: 'African & Caribbean', caribbean: 'African & Caribbean', ethiopian: 'African & Caribbean', nigerian: 'African & Caribbean',
  mexican: 'Latin American', peruvian: 'Latin American', argentinian: 'Latin American', brazilian: 'Latin American', latin_american: 'Latin American',
  american: 'American & burgers', burger: 'American & burgers', steak_house: 'American & burgers',
  mediterranean: 'Modern & global', european: 'Modern & global', modern: 'Modern & global', tapas_bar: 'Small plates & snacks',
}

/** A candidate's likely cuisine group: from OSM's cuisine tag; bars count as "Bar", pubs as British. */
export function candidateCuisineGroup(c: Pick<Candidate, 'amenity' | 'osmCuisine'>): CuisineGroup | undefined {
  if (c.amenity === 'bar') return 'Bar'
  for (const word of (c.osmCuisine ?? '').toLowerCase().split(/[;,]/).map((w) => w.trim())) {
    if (OSM_CUISINE_GROUPS[word]) return OSM_CUISINE_GROUPS[word]
  }
  return c.amenity === 'pub' ? 'British & Irish' : undefined
}

export type PicksProfile = { neighbourhoods: Map<string, number>; zones: Map<string, number>; cuisines: Map<string, number> }

/** Where the places with the Insider's pick tag are, and what they cook. */
export function profilePicks(picks: { neighbourhood: string; zone: Zone; cuisineGroup?: string }[]): PicksProfile {
  const add = (m: Map<string, number>, k: string) => m.set(k, (m.get(k) ?? 0) + 1)
  const profile: PicksProfile = { neighbourhoods: new Map(), zones: new Map(), cuisines: new Map() }
  for (const p of picks) {
    add(profile.neighbourhoods, p.neighbourhood)
    add(profile.zones, p.zone)
    if (p.cuisineGroup) add(profile.cuisines, p.cuisineGroup)
  }
  return profile
}

/**
 * How much a candidate looks like the places with the Insider's pick tag, from 0 to 1:
 * its neighbourhood (45%), its zone (15%) and its cuisine (40%), each compared with the most
 * common one among the picks. An unknown cuisine counts a little (0.2), as OSM often leaves it out.
 */
export function likePicksScore(c: Candidate, profile: PicksProfile): number {
  const share = (m: Map<string, number>, k: string | undefined) => (k ? (m.get(k) ?? 0) / Math.max(1, ...m.values()) : 0)
  const group = candidateCuisineGroup(c)
  const cuisine = group ? share(profile.cuisines, group) : 0.2
  return Math.round((0.45 * share(profile.neighbourhoods, c.neighbourhood) + 0.15 * share(profile.zones, c.zone) + 0.4 * cuisine) * 100) / 100
}
