// Asking OpenStreetMap (via the free Overpass API) for venues and neighbourhood names.
// Public servers are often busy, so requests retry with growing pauses and switch servers.

import { OVERPASS_URLS, USER_AGENT } from './config.ts'
import type { OsmElement } from './osm.ts'

/** Restaurants, bars and pubs with a website in one borough, skipping chains. */
export function venuesQuery(borough: string): string {
  const area = `area["name"="${borough}"]["boundary"="administrative"]->.b;`
  const filter = '["amenity"~"^(restaurant|bar|pub)$"][!"brand"][!"brand:wikidata"]'
  return `[out:json][timeout:90];
${area}
(
  nwr(area.b)${filter}["website"];
  nwr(area.b)${filter}["contact:website"];
);
out center tags;`
}

/** Named suburbs, neighbourhoods and quarters across Greater London. */
export function neighbourhoodsQuery(): string {
  return `[out:json][timeout:90];
area["name"="Greater London"]["boundary"="administrative"]->.london;
node(area.london)["place"~"^(suburb|neighbourhood|quarter)$"]["name"];
out;`
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

export async function runOverpass(query: string, log: (msg: string) => void = console.log): Promise<OsmElement[]> {
  const waits = [0, 15_000, 45_000, 90_000]
  let lastError = ''
  for (let attempt = 0; attempt < waits.length; attempt++) {
    if (waits[attempt]) {
      log(`  …busy, waiting ${waits[attempt] / 1000}s before retrying`)
      await sleep(waits[attempt])
    }
    const url = OVERPASS_URLS[attempt % OVERPASS_URLS.length]
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'User-Agent': USER_AGENT, 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({ data: query }),
        signal: AbortSignal.timeout(120_000),
      })
      if (!response.ok) {
        lastError = `HTTP ${response.status} from ${new URL(url).hostname}`
        continue
      }
      const json = (await response.json()) as { elements?: OsmElement[] }
      return json.elements ?? []
    } catch (error) {
      lastError = `${error instanceof Error ? error.message : String(error)} (${new URL(url).hostname})`
    }
  }
  throw new Error(`Overpass failed after ${waits.length} attempts: ${lastError}`)
}
