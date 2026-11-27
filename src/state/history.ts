// The last search and the date of the last visit, recorded from day one so the v1.1
// "Welcome back" home can use them (see the Plan in docs/PRODUCT.md).

import type { Query } from '../listing/listing.ts'
import { queryToParams } from '../listing/url.ts'
import { KEYS, readItem, writeItem } from './storage.ts'

/** Stores the occasion and area of the last results page viewed (filters aren't kept). */
export function rememberSearch(query: Query): void {
  const params = queryToParams({ ...query, filters: { cuisines: [], types: [] } })
  writeItem(KEYS.lastSearch, params.toString())
}

export function lastSearchParams(): URLSearchParams | undefined {
  const raw = readItem(KEYS.lastSearch)
  return raw ? new URLSearchParams(raw) : undefined
}

/** Records today's date (YYYY-MM-DD) as the last visit. */
export function rememberVisit(today = new Date()): void {
  writeItem(KEYS.lastVisit, today.toISOString().slice(0, 10))
}
