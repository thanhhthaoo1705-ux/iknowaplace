// Turns a search (occasion, area, filters) into a web address and back.
// Keeping the search in the address means the back button, refresh and sharing all work.
//
//   /results?occasion=date-night&neighbourhood=Soho&picks=1&price=2&cuisine=french&type=wine-bar
//
// Unknown or hand-edited values are ignored rather than causing errors.

import {
  CUISINE_GROUPS,
  OCCASIONS,
  PLACE_TYPES,
  PRICE_BANDS,
  ZONES,
} from '../data/vocabulary.ts'
import { ANYWHERE, type Area, type Query } from './listing.ts'

/** "British & Irish" → "british-and-irish" */
export function slug(value: string): string {
  return value
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

const fromSlug = <T extends string>(vocabulary: readonly T[], value: string | null) =>
  vocabulary.find((v) => slug(v) === value)

export function queryToParams(query: Query): URLSearchParams {
  const params = new URLSearchParams()
  if (query.occasion) params.set('occasion', query.occasion)
  if (query.area.kind === 'zone') params.set('zone', slug(query.area.zone))
  if (query.area.kind === 'neighbourhood') params.set('neighbourhood', query.area.neighbourhood)
  const { maxPrice, cuisines, types, picksOnly } = query.filters
  if (picksOnly) params.set('picks', '1')
  if (maxPrice) params.set('price', String(PRICE_BANDS.indexOf(maxPrice) + 1))
  for (const c of cuisines) params.append('cuisine', slug(c))
  for (const t of types) params.append('type', t)
  return params
}

export function paramsToQuery(params: URLSearchParams): Query {
  const occasion = OCCASIONS.find((o) => o === params.get('occasion'))
  const price = Number(params.get('price'))
  return {
    occasion,
    area: paramsToArea(params),
    filters: {
      maxPrice: Number.isInteger(price) && price >= 1 ? PRICE_BANDS[price - 1] : undefined,
      cuisines: unique(params.getAll('cuisine').map((c) => fromSlug(CUISINE_GROUPS, c))),
      types: unique(params.getAll('type').map((t) => fromSlug(PLACE_TYPES, t))),
      ...(params.get('picks') === '1' ? { picksOnly: true } : {}),
    },
  }
}

function paramsToArea(params: URLSearchParams): Area {
  const zone = fromSlug(ZONES, params.get('zone'))
  if (zone) return { kind: 'zone', zone }
  const neighbourhood = params.get('neighbourhood')?.trim()
  if (neighbourhood) return { kind: 'neighbourhood', neighbourhood }
  return ANYWHERE
}

function unique<T>(values: (T | undefined)[]): T[] {
  return [...new Set(values.filter((v): v is T => v !== undefined))]
}

/** Web address of the results page for a search. */
export function resultsPath(query: Query): string {
  const search = queryToParams(query).toString()
  return search ? `/results?${search}` : '/results'
}

/** Words for an area, e.g. "Soho", "North London", "Anywhere in London". */
export function areaLabel(area: Area): string {
  switch (area.kind) {
    case 'anywhere':
      return 'Anywhere in London'
    case 'zone':
      return `${area.zone} London`
    case 'neighbourhood':
      return area.neighbourhood
  }
}
