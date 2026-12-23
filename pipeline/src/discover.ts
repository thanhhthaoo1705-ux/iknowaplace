// Stage 1 — Discover: find candidate venues in OpenStreetMap and shortlist the ones that
// would best fill the site's gaps.
//
//   npm run pipeline:discover            (reuses downloads saved in pipeline/cache/osm)
//   npm run pipeline:discover -- --fresh (downloads everything again)
//   npm run pipeline:discover -- --new-round --size 500
//        (a new round: sets the last shortlist aside and picks 500 venues never shortlisted before)
//   npm run pipeline:discover -- --like-picks --size 300
//        (ranks by likeness to the places with the Insider's pick tag instead of the site's gaps:
//        their neighbourhoods, zones and cuisines; used for round 5, 23 Dec 2026)
//
// Writes pipeline/cache/candidates.json for the next stage.

import { existsSync, readdirSync } from 'node:fs'
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import { basename, resolve } from 'node:path'
import type { Place } from '../../src/data/types.ts'
import { slug } from '../../src/listing/url.ts'
import {
  AI_PLACES_FILE,
  ANSWER_KEY_FILE,
  CACHE_DIR,
  MAX_NEIGHBOURHOOD_DISTANCE_KM,
  OVERPASS_PAUSE_MS,
  PLACES_FILE,
  SHORTLIST_RULES,
} from './config.ts'
import { nearestNeighbourhood, toCandidate, type NamedPoint, type OsmElement } from './osm.ts'
import { neighbourhoodsQuery, runOverpass, venuesQuery } from './overpass.ts'
import { asKnown, countSite, likePicksScore, profilePicks, removeDuplicates, removeKnown, shortlist, type Candidate, type KnownPlace } from './shortlist.ts'
import { BOROUGHS, knownZones, shortBoroughName, zoneFor } from './zones.ts'

const args = process.argv.slice(2)
const fresh = args.includes('--fresh')
const newRound = args.includes('--new-round')
const likePicks = args.includes('--like-picks')
const sizeArg = args.indexOf('--size')
const size = sizeArg >= 0 ? Number(args[sizeArg + 1]) : SHORTLIST_RULES.size
if (!Number.isInteger(size) || size < 1) throw new Error('--size needs a whole number, e.g. --size 500')

/** Shortlists from earlier rounds (pipeline/cache/candidates-<n>.json). */
const earlierRoundFiles = () =>
  readdirSync(CACHE_DIR)
    .filter((n) => /^candidates-\d+\.json$/.test(n))
    .map((n) => resolve(CACHE_DIR, n))
const OSM_DIR = resolve(CACHE_DIR, 'osm')
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

/** Runs a query once and saves the answer, so re-runs don't hit the servers again. */
async function cached(name: string, query: string): Promise<OsmElement[]> {
  const file = resolve(OSM_DIR, `${name}.json`)
  if (!fresh && existsSync(file)) return JSON.parse(await readFile(file, 'utf8'))
  const elements = await runOverpass(query)
  await writeFile(file, JSON.stringify(elements))
  await sleep(OVERPASS_PAUSE_MS)
  return elements
}

async function main() {
  await mkdir(OSM_DIR, { recursive: true })
  // Every place already on the site, Insider picks and AI-recommended, so neither is found again.
  const places: Place[] = [
    ...JSON.parse(await readFile(PLACES_FILE, 'utf8')),
    ...(existsSync(AI_PLACES_FILE) ? JSON.parse(await readFile(AI_PLACES_FILE, 'utf8')) : []),
  ]
  const answerKey: KnownPlace[] = JSON.parse(await readFile(ANSWER_KEY_FILE, 'utf8'))

  console.log('Neighbourhood names…')
  const neighbourhoods: NamedPoint[] = (await cached('neighbourhoods', neighbourhoodsQuery()))
    .filter((e) => e.tags?.name && e.lat !== undefined && e.lon !== undefined)
    .map((e) => ({ name: e.tags!.name, lat: e.lat!, lon: e.lon! }))
  console.log(`  ${neighbourhoods.length} named neighbourhoods`)

  const zonesOnSite = knownZones(places)
  const candidates: Candidate[] = []
  const failed: string[] = []

  for (const [i, borough] of BOROUGHS.entries()) {
    process.stdout.write(`[${i + 1}/${BOROUGHS.length}] ${shortBoroughName(borough)}… `)
    try {
      const elements = await cached(`borough-${slug(borough)}`, venuesQuery(borough))
      let kept = 0
      for (const element of elements) {
        const raw = toCandidate(element, borough)
        if (!raw) continue
        const neighbourhood =
          nearestNeighbourhood(raw, neighbourhoods, MAX_NEIGHBOURHOOD_DISTANCE_KM) ?? shortBoroughName(borough)
        candidates.push({ ...raw, neighbourhood, ...zoneFor(neighbourhood, borough, zonesOnSite) })
        kept++
      }
      console.log(`${kept} venues`)
    } catch (error) {
      failed.push(borough)
      console.log(`failed (${error instanceof Error ? error.message : error})`)
    }
  }

  // A new round sets the last shortlist aside as candidates-<n>.json; every set-aside
  // shortlist is skipped, so a round only ever reads and assesses new venues.
  const current = resolve(CACHE_DIR, 'candidates.json')
  if (newRound && existsSync(current)) {
    const archived = resolve(CACHE_DIR, `candidates-${earlierRoundFiles().length + 1}.json`)
    await rename(current, archived)
    console.log(`Set the last shortlist aside → pipeline/cache/${basename(archived)}`)
  }
  const earlier: Candidate[] = []
  for (const file of earlierRoundFiles()) earlier.push(...JSON.parse(await readFile(file, 'utf8')))

  const unique = removeDuplicates(candidates)
  const notKnown = removeKnown(unique, [...places, ...answerKey, ...earlier.map(asKnown)])
  const profile = profilePicks(places.filter((p) => p.favourite))
  const picked = likePicks
    ? shortlist(notKnown, countSite(places), { ...SHORTLIST_RULES, size }, (c) => likePicksScore(c, profile))
    : shortlist(notKnown, countSite(places), { ...SHORTLIST_RULES, size })

  await writeFile(current, JSON.stringify(picked, null, 2) + '\n')

  const tally = (values: string[]) =>
    [...values.reduce((m, v) => m.set(v, (m.get(v) ?? 0) + 1), new Map<string, number>())]
      .map(([k, n]) => `${k} ${n}`)
      .join(', ')
  console.log(`
Found ${candidates.length} venues → ${unique.length} after removing duplicates → ${notKnown.length} not already known.
Shortlisted ${picked.length} → pipeline/cache/candidates.json
  by zone: ${tally(picked.map((c) => c.zone))}
  by type: ${tally(picked.map((c) => c.amenity))}`)
  if (failed.length) {
    console.log(`\n⚠ ${failed.length} borough(s) failed: ${failed.map(shortBoroughName).join(', ')}. Run again to retry them.`)
    process.exitCode = 1
  }
}

await main()
