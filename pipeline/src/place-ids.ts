// Stage 6 — Google Place IDs: find each site place on Google, so the site can load live
// photos, hours and rating. Only the Place ID is stored (Google's terms allow keeping IDs;
// names, addresses and photos must not be stored).
//
//   npm run pipeline:place-ids             (looks up places that don't have an ID yet)
//   npm run pipeline:place-ids -- --refresh (looks up every place again)
//
// Uses Text Search with GOOGLE_PLACES_KEY from .env (5,000 free a month; ~132 needed).
// Writes src/data/google-place-ids.json and pipeline/reports/place-ids.md, which lists
// doubtful matches and places Google says are permanently closed, for the owner to check.
// A wrong match is fixed by adding a better search to pipeline/place-id-searches.json,
// e.g. { "bistro-aix": "Bistro Aix, Topsfield Parade, Crouch End" }, and running again.
// An empty search ("") means "no Google ID": the place shows the candle-glow image instead.

import { existsSync } from 'node:fs'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import type { Place } from '../../src/data/types.ts'
import { AI_PLACES_FILE, PLACES_FILE, ROOT } from './config.ts'
import { REPORTS_DIR } from './review.ts'

export const PLACE_IDS_FILE = resolve(ROOT, 'src/data/google-place-ids.json')
export const SEARCHES_FILE = resolve(ROOT, 'pipeline/place-id-searches.json')

/** Greater London, so a search never matches a namesake elsewhere in the country. */
export const LONDON = { low: { latitude: 51.28, longitude: -0.52 }, high: { latitude: 51.7, longitude: 0.34 } }

const FILLER = new Set(['the', 'and', 'restaurant', 'bar', 'pub', 'london', 'wine', 'cocktail', 'kitchen', 'cafe', 'ldn', 'by', 'at', 'of'])

/** Simplifies a name to its meaningful words: "The Black Duke Bar" → ["black", "duke"]. */
export function nameWords(name: string): string[] {
  return name
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/['’]/g, '')
    .split(/[^a-z0-9]+/)
    .filter((w) => w && !FILLER.has(w))
}

/** True when Google's name plausibly is our place (all of the shorter name's words appear in the longer). */
export function namesMatch(ours: string, google: string): boolean {
  const a = nameWords(ours)
  const b = nameWords(google)
  if (!a.length || !b.length) return false
  const [short, long] = a.length <= b.length ? [a, b] : [b, a]
  if (short.every((w) => long.includes(w))) return true
  // Same letters with different spacing: "3 Gorges" vs "3Gorges".
  return long.join('').includes(short.join(''))
}

/** What we ask Google: the owner's own search if given, else "Name, Area, London". */
export function searchFor(place: Pick<Place, 'id' | 'name' | 'neighbourhood'>, searches: Record<string, string>): string {
  return searches[place.id] ?? `${place.name}, ${place.neighbourhood}, London`
}

/** A Google Maps link for a Place ID, so the owner can check a match in their browser. */
export const mapsLink = (placeId: string) => `https://www.google.com/maps/search/?api=1&query=Google&query_place_id=${placeId}`

type GoogleMatch = { id: string; displayName?: { text: string }; businessStatus?: string }

async function search(query: string, key: string): Promise<GoogleMatch | undefined> {
  const response = await fetch('https://places.googleapis.com/v1/places:searchText', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Goog-Api-Key': key,
      // displayName and businessStatus are only used for this run's checks, never stored.
      'X-Goog-FieldMask': 'places.id,places.displayName,places.businessStatus',
    },
    body: JSON.stringify({ textQuery: query, regionCode: 'GB', pageSize: 1, locationRestriction: { rectangle: LONDON } }),
  })
  if (!response.ok) throw new Error(`Google said HTTP ${response.status}: ${(await response.text()).slice(0, 200)}`)
  const json = (await response.json()) as { places?: GoogleMatch[] }
  return json.places?.[0]
}

const readJson = async <T>(file: string, fallback: T): Promise<T> =>
  existsSync(file) ? (JSON.parse(await readFile(file, 'utf8')) as T) : fallback

async function main() {
  process.loadEnvFile(resolve(ROOT, '.env'))
  const key = process.env.GOOGLE_PLACES_KEY
  if (!key) throw new Error('GOOGLE_PLACES_KEY is missing from .env')
  const refresh = process.argv.includes('--refresh')

  const places: Place[] = [...(await readJson<Place[]>(PLACES_FILE, [])), ...(await readJson<Place[]>(AI_PLACES_FILE, []))]
  const searches = await readJson<Record<string, string>>(SEARCHES_FILE, {})
  const ids = refresh ? {} : await readJson<Record<string, string>>(PLACE_IDS_FILE, {})
  const doubtful: string[] = []
  const closed: string[] = []
  const notFound: string[] = []

  for (const place of places) {
    if (searches[place.id] === '') {
      delete ids[place.id] // the owner said: don't use Google for this place
      continue
    }
    if (ids[place.id] && !searches[place.id]) continue
    const query = searchFor(place, searches)
    const match = await search(query, key)
    if (!match) {
      notFound.push(`| ${place.name} | \`${query}\` |`)
      console.log(`✗ ${place.name}: not found`)
      continue
    }
    ids[place.id] = match.id
    const googleName = match.displayName?.text ?? ''
    const ok = namesMatch(place.name, googleName)
    if (!ok) doubtful.push(`| ${place.name} | [check on Google Maps](${mapsLink(match.id)}) |`)
    if (match.businessStatus === 'CLOSED_PERMANENTLY') closed.push(`| ${place.name} | [check on Google Maps](${mapsLink(match.id)}) |`)
    console.log(`${ok ? '✓' : '?'} ${place.name}${ok ? '' : ` → Google found "${googleName}"`}${match.businessStatus === 'CLOSED_PERMANENTLY' ? ' · CLOSED' : ''}`)
  }

  // Keep only places still on the site, in a stable order, so diffs stay small.
  const kept = Object.fromEntries(places.filter((p) => ids[p.id]).map((p) => [p.id, ids[p.id]]).sort(([a], [b]) => a.localeCompare(b)))
  await writeFile(PLACE_IDS_FILE, JSON.stringify(kept, null, 2) + '\n')

  const table = (rows: string[], empty: string) => (rows.length ? `| Place | |\n|---|---|\n${rows.join('\n')}` : empty)
  await mkdir(REPORTS_DIR, { recursive: true })
  await writeFile(
    resolve(REPORTS_DIR, 'place-ids.md'),
    `# Google Place IDs

*Generated by \`npm run pipeline:place-ids\` on ${new Date().toISOString().slice(0, 10)}. ${Object.keys(kept).length} of ${places.length} places have a Google Place ID.*

Only the Place ID is stored. To fix a wrong match, add a better search for that place to \`pipeline/place-id-searches.json\` (for example its street) and run the command again.

## Doubtful matches (Google's name differs from ours)

${table(doubtful, 'None.')}

## Google says permanently closed

${table(closed, 'None.')}

## Not found

${notFound.length ? `| Place | Search |\n|---|---|\n${notFound.join('\n')}` : 'None.'}
`,
  )
  console.log(`\n✓ ${Object.keys(kept).length} Place IDs → src/data/google-place-ids.json`)
  console.log(`  ${doubtful.length} doubtful · ${closed.length} closed · ${notFound.length} not found → pipeline/reports/place-ids.md`)
}

if (import.meta.main) await main()
