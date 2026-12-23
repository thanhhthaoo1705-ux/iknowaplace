// Stage 7 — street addresses: the "46 Lexington Street" line under "Where" on a place's panel.
//
//   npm run pipeline:addresses
//
// Addresses come from OpenStreetMap (open data), never from Google: Google's terms don't allow
// storing its addresses. For each place without an address yet, an AI-found place is looked up
// by its OSM id. Insider picks have no OSM id, so the owner adds theirs to
// src/data/addresses.json by hand (from OSM or the venue's own site); the report lists them.
// Kept in its own file, like google-place-ids.json, so places.json can be regenerated freely.

import { readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import type { Place } from '../../src/data/types.ts'
import { AI_PLACES_FILE, PLACES_FILE, ROOT } from './config.ts'
import type { OsmElement } from './osm.ts'
import { runOverpass } from './overpass.ts'

export const ADDRESSES_FILE = resolve(ROOT, 'src/data/addresses.json')

/**
 * The street line from OSM's address tags: "46" + "Lexington Street" → "46 Lexington Street".
 * A number range gets an en dash ("300-302" → "300–302"). Undefined unless both parts exist,
 * so a half address is never shown.
 */
export function streetAddress(tags: Record<string, string> | undefined): string | undefined {
  const number = tags?.['addr:housenumber']?.trim()
  const street = tags?.['addr:street']?.trim()
  if (!number || !street) return undefined
  return `${number.replace(/(\d)\s*-\s*(\d)/g, '$1–$2')} ${street}`
}

/** One Overpass query for many OSM ids, e.g. ["node/1", "way/2"]. */
export function idsQuery(osmIds: string[]): string {
  const byType: Record<string, string[]> = {}
  for (const osmId of osmIds) {
    const [type, id] = osmId.split('/')
    if (type && id) (byType[type] ??= []).push(id)
  }
  const parts = Object.entries(byType).map(([type, ids]) => `${type}(id:${ids.join(',')});`)
  return `[out:json][timeout:60];(${parts.join('')});out tags;`
}

async function main() {
  const places: Place[] = [
    ...JSON.parse(await readFile(PLACES_FILE, 'utf8')),
    ...JSON.parse(await readFile(AI_PLACES_FILE, 'utf8')),
  ]
  const addresses: Record<string, string> = JSON.parse(await readFile(ADDRESSES_FILE, 'utf8'))
  const missing = places.filter((p) => !addresses[p.id])
  const lookups = missing.filter((p) => p.osmId)

  if (lookups.length) {
    console.log(`Looking up ${lookups.length} addresses on OpenStreetMap…`)
    const elements: OsmElement[] = await runOverpass(idsQuery(lookups.map((p) => p.osmId!)))
    const tagsById = new Map(elements.map((e) => [`${e.type}/${e.id}`, e.tags]))
    for (const p of lookups) {
      const address = streetAddress(tagsById.get(p.osmId!))
      if (address) addresses[p.id] = address
    }
  }

  // Same order as the places, so the file's diffs stay readable.
  const sorted = Object.fromEntries(places.filter((p) => addresses[p.id]).map((p) => [p.id, addresses[p.id]]))
  await writeFile(ADDRESSES_FILE, JSON.stringify(sorted, null, 2) + '\n')

  const still = places.filter((p) => !sorted[p.id])
  console.log(`${Object.keys(sorted).length} of ${places.length} places have an address.`)
  if (still.length) {
    console.log('Add these by hand to src/data/addresses.json (the panel shows just the area until then):')
    for (const p of still) console.log(`  ${p.id}  (${p.name}, ${p.neighbourhood})`)
  }
}

if (import.meta.main) await main()
