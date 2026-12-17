// Listing logic: which places to show, in what order, and which filter options to offer.
// Everything here is deterministic (same input → same output); see "Listing rules" in docs/PRODUCT.md.

import type { Place } from '../data/types.ts'
import {
  CUISINE_GROUPS,
  PLACE_TYPES,
  PRICE_BANDS,
  type CuisineGroup,
  type Occasion,
  type PlaceType,
  type PriceBand,
  type Zone,
} from '../data/vocabulary.ts'

// ---------- The user's choices ----------

export type Area =
  | { kind: 'anywhere' }
  | { kind: 'zone'; zone: Zone }
  | { kind: 'neighbourhood'; neighbourhood: string }

export type Filters = {
  /** Price ceiling: "Up to ££" shows £ and ££ places. Undefined = any price. */
  maxPrice?: PriceBand
  /** Empty = any cuisine. Several = any of them. */
  cuisines: CuisineGroup[]
  /** Empty = any type. Several = any of them. */
  types: PlaceType[]
  /** True = only the owner's favourites (Insider's picks). Undefined/false = every place. */
  picksOnly?: boolean
}

export type Query = {
  /** Undefined = any occasion. */
  occasion?: Occasion
  area: Area
  filters: Filters
}

export const ANYWHERE: Area = { kind: 'anywhere' }
export const NO_FILTERS: Filters = { cuisines: [], types: [] }

// ---------- Single checks ----------

export function matchesOccasion(place: Place, occasion?: Occasion): boolean {
  return occasion === undefined || place.occasions.includes(occasion)
}

/** Borderline places (alsoInZone) count as being in both zones. */
export function isInArea(place: Place, area: Area): boolean {
  switch (area.kind) {
    case 'anywhere':
      return true
    case 'zone':
      return place.zone === area.zone || place.alsoInZone === area.zone
    case 'neighbourhood':
      return place.neighbourhood === area.neighbourhood
  }
}

const priceRank = (band: PriceBand) => PRICE_BANDS.indexOf(band)

function matchesPrice(place: Place, maxPrice?: PriceBand): boolean {
  return maxPrice === undefined || priceRank(place.priceBand) <= priceRank(maxPrice)
}

function matchesCuisine(place: Place, cuisines: CuisineGroup[]): boolean {
  return cuisines.length === 0 || (place.cuisineGroup !== undefined && cuisines.includes(place.cuisineGroup))
}

function matchesType(place: Place, types: PlaceType[]): boolean {
  return types.length === 0 || types.includes(place.placeType)
}

function matchesPicks(place: Place, picksOnly?: boolean): boolean {
  return !picksOnly || place.favourite === true
}

// ---------- Results ----------

/** Step 1 of the listing rules: occasion, then area. */
export function placesForOccasionAndArea(places: Place[], query: Query): Place[] {
  return places.filter((p) => matchesOccasion(p, query.occasion) && isInArea(p, query.area))
}

/** Hand-chosen places first, then AI-recommended by confidence (highest first), then by name. */
export function comparePlaces(a: Place, b: Place): number {
  if (a.source !== b.source) return a.source === 'insider' ? -1 : 1
  const confidence = (b.aiConfidence ?? 0) - (a.aiConfidence ?? 0)
  if (confidence !== 0) return confidence
  return a.name.localeCompare(b.name, 'en-GB', { sensitivity: 'base' }) || a.id.localeCompare(b.id)
}

/**
 * Spreads the owner's favourites (Insider's picks) through the list, pattern A:
 * two favourites first, then two other places and one favourite, repeated
 * (★ ★ · · ★ · · ★ …). When either group runs out, the rest of the other follows.
 * Both groups keep the order they arrive in.
 */
export function mixFavourites(sorted: Place[]): Place[] {
  const favourites = sorted.filter((p) => p.favourite)
  const others = sorted.filter((p) => !p.favourite)
  const mixed = favourites.slice(0, 2)
  let f = mixed.length
  let o = 0
  while (f < favourites.length || o < others.length) {
    for (let k = 0; k < 2 && o < others.length; k++) mixed.push(others[o++])
    if (f < favourites.length) mixed.push(favourites[f++])
  }
  return mixed
}

/** A number from 0 to 2^32 − 1 that depends only on the text and the seed (FNV-1a, then mixed). */
function shuffleKey(text: string, seed: number): number {
  let h = (seed ^ 0x811c9dc5) >>> 0
  for (let k = 0; k < text.length; k++) h = Math.imul(h ^ text.charCodeAt(k), 16777619)
  h ^= h >>> 15
  h = Math.imul(h, 0x2c1b3c6d)
  h ^= h >>> 12
  return h >>> 0
}

/**
 * Shuffles places in an order fixed by the seed: the same seed always gives the same order,
 * and a place removed by a filter doesn't change the order of the rest.
 */
export function shuffleBySeed(list: Place[], seed: number): Place[] {
  return list
    .map((p) => ({ p, key: shuffleKey(p.id, seed) }))
    .sort((a, b) => a.key - b.key || comparePlaces(a.p, b.p))
    .map(({ p }) => p)
}

/** A fresh seed for a new visit to a results page. */
export function newShuffleSeed(): number {
  return Math.floor(Math.random() * 2 ** 32)
}

/**
 * The results list: occasion, area and all filters applied, then ordered and mixed.
 * With a seed (owner, 15 Dec 2026), each visit shows the places in its own shuffled order;
 * the favourites pattern stays the same. Without one, the order is fixed (comparePlaces).
 */
export function listPlaces(places: Place[], query: Query, seed?: number): Place[] {
  const { maxPrice, cuisines, types, picksOnly } = query.filters
  const matches = placesForOccasionAndArea(places, query)
    .filter(
      (p) =>
        matchesPicks(p, picksOnly) && matchesPrice(p, maxPrice) && matchesCuisine(p, cuisines) && matchesType(p, types),
    )
    .sort(comparePlaces)
  return mixFavourites(seed === undefined ? matches : shuffleBySeed(matches, seed))
}

// ---------- Filter options (faceted) ----------

export type FilterOption<T> = {
  value: T
  /** How many places the list would show with this option picked. */
  count: number
  selected: boolean
}

export type FilterOptions = {
  /** How many places "Any price" shows (the other filters still apply). */
  anyPriceCount: number
  price: FilterOption<PriceBand>[]
  cuisine: FilterOption<CuisineGroup>[]
  type: FilterOption<PlaceType>[]
  /**
   * The "Insider's pick only" switch (owner, 17 Dec 2026): how many Insider's picks the other
   * filters leave, and whether to offer the switch (only when there are picks and other places,
   * or when it's already on, so it can be turned off).
   */
  picks: { count: number; shown: boolean; selected: boolean }
}

/**
 * The options each filter offers. Each filter's options come from the results after
 * occasion, area and the *other* filters (ignoring its own selection), so the user can
 * always switch between them. Only options with places are offered, plus any already
 * selected (so they can be unticked). Options follow the locked vocabulary order.
 */
export function filterOptions(places: Place[], query: Query): FilterOptions {
  const base = placesForOccasionAndArea(places, query)
  const { maxPrice, cuisines, types, picksOnly } = query.filters

  const picked = base.filter((p) => matchesPicks(p, picksOnly))
  const forPrice = picked.filter((p) => matchesCuisine(p, cuisines) && matchesType(p, types))
  const forCuisine = picked.filter((p) => matchesPrice(p, maxPrice) && matchesType(p, types))
  const forType = picked.filter((p) => matchesPrice(p, maxPrice) && matchesCuisine(p, cuisines))
  const forPicks = base.filter((p) => matchesPrice(p, maxPrice) && matchesCuisine(p, cuisines) && matchesType(p, types))
  const pickCount = forPicks.filter((p) => p.favourite).length

  const presentBands = new Set(forPrice.map((p) => p.priceBand))
  const price = PRICE_BANDS.filter((band) => presentBands.has(band) || band === maxPrice).map((band) => ({
    value: band,
    count: forPrice.filter((p) => matchesPrice(p, band)).length, // a ceiling, so cheaper places count too
    selected: band === maxPrice,
  }))

  return {
    anyPriceCount: forPrice.length,
    price,
    cuisine: countEach(CUISINE_GROUPS, forCuisine, (p) => p.cuisineGroup, cuisines),
    type: countEach(PLACE_TYPES, forType, (p) => p.placeType, types),
    picks: {
      count: pickCount,
      shown: !!picksOnly || (pickCount > 0 && pickCount < forPicks.length),
      selected: !!picksOnly,
    },
  }
}

function countEach<T extends string>(
  vocabulary: readonly T[],
  pool: Place[],
  valueOf: (p: Place) => T | undefined,
  selected: T[],
): FilterOption<T>[] {
  return vocabulary
    .map((value) => ({
      value,
      count: pool.filter((p) => valueOf(p) === value).length,
      selected: selected.includes(value),
    }))
    .filter((option) => option.count > 0 || option.selected)
}

/** A filter with only one option is hidden, unless the user has something selected in it. */
export function isFilterShown<T>(options: FilterOption<T>[]): boolean {
  return options.length >= 2 || options.some((o) => o.selected)
}

// ---------- Empty state ----------

export type LooseningKind = 'picks' | 'price' | 'cuisine' | 'type' | 'area' | 'occasion'

export type Loosening = {
  /** Which choice to relax, e.g. 'price' → "Any price", 'area' → "Anywhere in London". */
  kind: LooseningKind
  query: Query
  count: number
}

/**
 * When nothing matches: each single change that would bring places back, in the order
 * a user would most likely give up (filters first, then area, then occasion).
 */
export function looseningOptions(places: Place[], query: Query): Loosening[] {
  const { filters } = query
  const candidates: [LooseningKind, boolean, Query][] = [
    ['picks', !!filters.picksOnly, { ...query, filters: { ...filters, picksOnly: undefined } }],
    ['price', filters.maxPrice !== undefined, { ...query, filters: { ...filters, maxPrice: undefined } }],
    ['cuisine', filters.cuisines.length > 0, { ...query, filters: { ...filters, cuisines: [] } }],
    ['type', filters.types.length > 0, { ...query, filters: { ...filters, types: [] } }],
    ['area', query.area.kind !== 'anywhere', { ...query, area: ANYWHERE }],
    ['occasion', query.occasion !== undefined, { ...query, occasion: undefined }],
  ]
  return candidates
    .filter(([, active]) => active)
    .map(([kind, , loosened]) => ({ kind, query: loosened, count: listPlaces(places, loosened).length }))
    .filter((option) => option.count > 0)
}
