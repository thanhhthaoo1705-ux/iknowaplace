import { describe, expect, it } from 'vitest'
import { places as realPlaces } from '../data/places.ts'
import type { Place } from '../data/types.ts'
import { OCCASIONS, ZONES } from '../data/vocabulary.ts'
import {
  ANYWHERE,
  NO_FILTERS,
  filterOptions,
  isFilterShown,
  listPlaces,
  looseningOptions,
  mixFavourites,
  shuffleBySeed,
  type Query,
} from './listing.ts'

function place(overrides: Partial<Place> & Pick<Place, 'id'>): Place {
  return {
    name: overrides.id,
    source: 'insider',
    placeType: 'restaurant',
    cuisineGroup: 'French',
    zone: 'Central',
    neighbourhood: 'Soho',
    occasions: ['date-night'],
    priceBand: '££',
    ...overrides,
  }
}

// A small, made-up London.
const PLACES: Place[] = [
  place({ id: 'a', occasions: ['date-night', 'family'] }),
  place({ id: 'b', placeType: 'wine-bar', cuisineGroup: 'Bar', priceBand: '£££' }),
  place({ id: 'c', placeType: 'cocktail-bar', cuisineGroup: 'Bar', priceBand: '££££', occasions: ['date-night', 'just-me'] }),
  place({ id: 'd', neighbourhood: 'Clerkenwell', alsoInZone: 'North', placeType: 'pub', cuisineGroup: 'British & Irish', occasions: ['date-night', 'family'] }),
  place({ id: 'e', neighbourhood: 'Islington', zone: 'North', cuisineGroup: 'Italian & pizza', priceBand: '£' }),
  place({ id: 'f', neighbourhood: 'Peckham', zone: 'South', priceBand: '£££', occasions: ['friends-night-out'] }),
  place({ id: 'g', source: 'ai', aiConfidence: 0.9, cuisineGroup: 'Japanese' }),
]

const query = (overrides: Partial<Query> = {}): Query => ({
  occasion: 'date-night',
  area: ANYWHERE,
  filters: NO_FILTERS,
  ...overrides,
})
const ids = (list: Place[]) => list.map((p) => p.id).sort()

describe('listPlaces: occasion and area', () => {
  it('keeps only places that suit the occasion', () => {
    expect(ids(listPlaces(PLACES, query({ occasion: 'family' })))).toEqual(['a', 'd'])
    expect(listPlaces(PLACES, query({ occasion: undefined }))).toHaveLength(PLACES.length)
  })

  it('filters by neighbourhood', () => {
    const soho = listPlaces(PLACES, query({ area: { kind: 'neighbourhood', neighbourhood: 'Soho' } }))
    expect(ids(soho)).toEqual(['a', 'b', 'c', 'g'])
  })

  it('counts borderline places in both of their zones', () => {
    const north = listPlaces(PLACES, query({ area: { kind: 'zone', zone: 'North' } }))
    const central = listPlaces(PLACES, query({ area: { kind: 'zone', zone: 'Central' } }))
    expect(ids(north)).toEqual(['d', 'e'])
    expect(ids(central)).toContain('d')
  })
})

describe('listPlaces: filters', () => {
  it('treats price as a ceiling', () => {
    const upToTwo = listPlaces(PLACES, query({ filters: { ...NO_FILTERS, maxPrice: '££' } }))
    expect(ids(upToTwo)).toEqual(['a', 'd', 'e', 'g'])
  })

  it('widens the list when several options of one filter are picked', () => {
    const list = listPlaces(PLACES, query({ filters: { ...NO_FILTERS, cuisines: ['Bar', 'Japanese'] } }))
    expect(ids(list)).toEqual(['b', 'c', 'g'])
  })

  it('narrows the list when different filters are combined', () => {
    const list = listPlaces(PLACES, query({ filters: { cuisines: ['Bar'], types: ['wine-bar'] } }))
    expect(ids(list)).toEqual(['b'])
  })
})

describe('listPlaces: sorting', () => {
  it('puts Insider picks first, then AI places by confidence, then sorts by name', () => {
    const list = [
      place({ id: 'ai-low', name: 'Alpha', source: 'ai', aiConfidence: 0.6 }),
      place({ id: 'ai-high', name: 'Zulu', source: 'ai', aiConfidence: 0.95 }),
      place({ id: 'insider-z', name: 'zebra' }),
      place({ id: 'insider-b', name: 'Bravo' }),
    ]
    expect(listPlaces(list, query()).map((p) => p.id)).toEqual(['insider-b', 'insider-z', 'ai-high', 'ai-low'])
  })
})

describe('mixFavourites (pattern A: ★ ★ · · ★ · · ★)', () => {
  const fav = (id: string) => place({ id, favourite: true })
  const other = (id: string) => place({ id })
  const ids = (list: Place[]) => list.map((p) => p.id)

  it('puts two favourites first, then one in every three', () => {
    const list = [fav('F1'), fav('F2'), fav('F3'), fav('F4'), other('o1'), other('o2'), other('o3'), other('o4'), other('o5')]
    expect(ids(mixFavourites(list))).toEqual(['F1', 'F2', 'o1', 'o2', 'F3', 'o3', 'o4', 'F4', 'o5'])
  })

  it('adds the remaining favourites at the end when other places run out', () => {
    expect(ids(mixFavourites([fav('F1'), fav('F2'), fav('F3'), fav('F4'), other('o1')]))).toEqual(['F1', 'F2', 'o1', 'F3', 'F4'])
  })

  it('leaves the order unchanged when there are no favourites, or only favourites', () => {
    expect(ids(mixFavourites([other('o1'), other('o2')]))).toEqual(['o1', 'o2'])
    expect(ids(mixFavourites([fav('F1'), fav('F2'), fav('F3')]))).toEqual(['F1', 'F2', 'F3'])
  })

  it('keeps each group in the usual order and mixes after filtering', () => {
    const list = [
      place({ id: 'ai-fav', name: 'Alpha', source: 'ai', aiConfidence: 0.9, favourite: true }),
      place({ id: 'fav-z', name: 'Zulu', favourite: true }),
      place({ id: 'fav-b', name: 'Bravo', favourite: true }),
      place({ id: 'fav-pricey', name: 'Charlie', favourite: true, priceBand: '££££' }),
      place({ id: 'ai', name: 'Delta', source: 'ai', aiConfidence: 0.8 }),
      place({ id: 'plain', name: 'Echo' }),
    ]
    const result = listPlaces(list, query({ filters: { ...NO_FILTERS, maxPrice: '££' } }))
    expect(result.map((p) => p.id)).toEqual(['fav-b', 'fav-z', 'plain', 'ai', 'ai-fav'])
  })
})

describe('filterOptions', () => {
  const soho = query({ area: { kind: 'neighbourhood', neighbourhood: 'Soho' } })

  it('offers only price bands present, with ceiling counts', () => {
    // Soho date night: a, g (££), b (£££), c (££££). No £ places.
    expect(filterOptions(PLACES, soho).price).toEqual([
      { value: '££', count: 2, selected: false },
      { value: '£££', count: 3, selected: false },
      { value: '££££', count: 4, selected: false },
    ])
  })

  it('counts each cuisine and type in the current results', () => {
    const { cuisine, type } = filterOptions(PLACES, soho)
    expect(cuisine).toEqual([
      { value: 'French', count: 1, selected: false },
      { value: 'Japanese', count: 1, selected: false },
      { value: 'Bar', count: 2, selected: false },
    ])
    expect(type.map((o) => [o.value, o.count])).toEqual([
      ['restaurant', 2],
      ['wine-bar', 1],
      ['cocktail-bar', 1],
    ])
  })

  it("ignores a filter's own selection, so the user can switch options", () => {
    const picked = { ...soho, filters: { ...NO_FILTERS, cuisines: ['French' as const] } }
    const { cuisine } = filterOptions(PLACES, picked)
    expect(cuisine.map((o) => [o.value, o.count, o.selected])).toEqual([
      ['French', 1, true],
      ['Japanese', 1, false],
      ['Bar', 2, false],
    ])
  })

  it('applies the other filters when counting', () => {
    const cheap = { ...soho, filters: { ...NO_FILTERS, maxPrice: '££' as const } }
    expect(filterOptions(PLACES, cheap).cuisine.map((o) => o.value)).toEqual(['French', 'Japanese'])
  })

  it('counts "Any price" from the other filters, even when the selected ceiling matches nothing', () => {
    const tooCheap = { ...soho, filters: { ...NO_FILTERS, maxPrice: '£' as const } }
    const options = filterOptions(PLACES, tooCheap)
    expect(options.anyPriceCount).toBe(4)
    expect(options.price[0]).toEqual({ value: '£', count: 0, selected: true })
  })

  it('keeps a selected option visible even when nothing matches it', () => {
    const stale = { ...soho, filters: { ...NO_FILTERS, cuisines: ['Korean' as const] } }
    expect(filterOptions(PLACES, stale).cuisine).toContainEqual({ value: 'Korean', count: 0, selected: true })
  })

  it('hides a filter with a single option unless it is selected', () => {
    expect(isFilterShown([{ value: 'pub', count: 3, selected: false }])).toBe(false)
    expect(isFilterShown([{ value: 'pub', count: 3, selected: true }])).toBe(true)
    expect(isFilterShown([
      { value: 'pub', count: 3, selected: false },
      { value: 'wine-bar', count: 1, selected: false },
    ])).toBe(true)
  })
})

describe('looseningOptions', () => {
  it('suggests the single changes that bring places back', () => {
    const empty = query({ occasion: 'family', area: { kind: 'neighbourhood', neighbourhood: 'Peckham' } })
    expect(listPlaces(PLACES, empty)).toEqual([])
    expect(looseningOptions(PLACES, empty).map((o) => [o.kind, o.count])).toEqual([
      ['area', 2],
      ['occasion', 1],
    ])
  })

  it('offers "any price" first when the price ceiling is what empties the list', () => {
    const tooCheap = query({
      area: { kind: 'neighbourhood', neighbourhood: 'Soho' },
      filters: { ...NO_FILTERS, maxPrice: '£' },
    })
    const [first] = looseningOptions(PLACES, tooCheap)
    expect(first.kind).toBe('price')
    expect(first.query.filters.maxPrice).toBeUndefined()
    expect(first.count).toBe(4)
  })
})

// Checks on the real places: every count a screen shows must match the list you get.
describe('real places', () => {
  it('has places to list', () => {
    expect(realPlaces.length).toBeGreaterThan(0)
  })

  it('shows filter counts that match the results for every occasion and zone', () => {
    for (const occasion of OCCASIONS) {
      for (const area of [ANYWHERE, ...ZONES.map((zone) => ({ kind: 'zone' as const, zone }))]) {
        const q = query({ occasion, area })
        const options = filterOptions(realPlaces, q)
        for (const o of options.price) {
          expect(listPlaces(realPlaces, { ...q, filters: { ...NO_FILTERS, maxPrice: o.value } })).toHaveLength(o.count)
        }
        for (const o of options.cuisine) {
          expect(listPlaces(realPlaces, { ...q, filters: { ...NO_FILTERS, cuisines: [o.value] } })).toHaveLength(o.count)
        }
        for (const o of options.type) {
          expect(listPlaces(realPlaces, { ...q, filters: { ...NO_FILTERS, types: [o.value] } })).toHaveLength(o.count)
        }
      }
    }
  })
})

describe('shuffled results (a new order on each visit)', () => {
  const many: Place[] = [
    ...Array.from({ length: 8 }, (_, i) => place({ id: `F${i}`, favourite: true })),
    ...Array.from({ length: 20 }, (_, i) => place({ id: `o${i}` })),
  ]
  const query: Query = { occasion: 'date-night', area: ANYWHERE, filters: NO_FILTERS }
  const ids = (list: Place[]) => list.map((p) => p.id)
  const pattern = (list: Place[]) => list.map((p) => (p.favourite ? '★' : '·')).join('')

  it('gives the same order for the same seed', () => {
    expect(ids(listPlaces(many, query, 42))).toEqual(ids(listPlaces(many, query, 42)))
  })

  it('gives different orders for different seeds', () => {
    const orders = new Set([1, 2, 3, 4, 5].map((seed) => ids(listPlaces(many, query, seed)).join()))
    expect(orders.size).toBeGreaterThan(1)
  })

  it('keeps the favourites pattern whatever the seed', () => {
    const fixed = pattern(listPlaces(many, query))
    expect(fixed.startsWith('★★··★··★')).toBe(true)
    for (const seed of [1, 99, 123456]) expect(pattern(listPlaces(many, query, seed))).toBe(fixed)
  })

  it('keeps the same places, only reordered', () => {
    expect(ids(listPlaces(many, query, 7)).sort()).toEqual(ids(listPlaces(many, query)).sort())
  })

  it('keeps the order of the remaining places when some are filtered out', () => {
    const all = ids(shuffleBySeed(many, 9))
    const some = ids(shuffleBySeed(many.filter((_, i) => i % 3 !== 0), 9))
    expect(some).toEqual(all.filter((id) => some.includes(id)))
  })
})

describe("Insider's pick only (owner, 17 Dec 2026)", () => {
  // a and b are the owner's favourites; c, d and g are other date-night places anywhere.
  const WITH_PICKS = PLACES.map((p) => (p.id === 'a' || p.id === 'b' ? { ...p, favourite: true } : p))
  const picksOnly = (filters: Partial<Query['filters']> = {}) =>
    query({ filters: { ...NO_FILTERS, ...filters, picksOnly: true } })

  it('keeps only Insider’s picks when on', () => {
    expect(ids(listPlaces(WITH_PICKS, picksOnly()))).toEqual(['a', 'b'])
  })

  it('combines with the other filters', () => {
    expect(ids(listPlaces(WITH_PICKS, picksOnly({ cuisines: ['Bar'] })))).toEqual(['b'])
  })

  it('offers the switch with the number of picks the other filters leave', () => {
    expect(filterOptions(WITH_PICKS, query()).picks).toEqual({ count: 2, shown: true, selected: false })
    expect(filterOptions(WITH_PICKS, query({ filters: { ...NO_FILTERS, cuisines: ['Bar'] } })).picks.count).toBe(1)
  })

  it('hides the switch when there are no picks, or only picks', () => {
    expect(filterOptions(PLACES, query()).picks.shown).toBe(false)
    const onlyPicks = query({
      area: { kind: 'neighbourhood', neighbourhood: 'Soho' },
      filters: { ...NO_FILTERS, types: ['wine-bar'] },
    })
    expect(filterOptions(WITH_PICKS, onlyPicks).picks.shown).toBe(false)
  })

  it('keeps the switch shown while it is on, so it can be turned off', () => {
    const onButNone = query({ filters: { ...NO_FILTERS, picksOnly: true, cuisines: ['Japanese'] } })
    expect(filterOptions(WITH_PICKS, onButNone).picks).toEqual({ count: 0, shown: true, selected: true })
  })

  it('narrows the other filters’ options and counts to the picks', () => {
    const options = filterOptions(WITH_PICKS, picksOnly())
    expect(options.cuisine.map((o) => `${o.value}: ${o.count}`).sort()).toEqual(['Bar: 1', 'French: 1'])
  })

  it('offers turning it off when nothing matches', () => {
    const none = query({ filters: { ...NO_FILTERS, picksOnly: true, cuisines: ['Japanese'] } })
    expect(looseningOptions(WITH_PICKS, none).map((o) => o.kind)).toContain('picks')
  })
})
