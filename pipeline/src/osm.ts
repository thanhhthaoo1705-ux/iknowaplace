// Turning raw OpenStreetMap results into tidy candidates. Pure functions, easy to test.

export type OsmElement = {
  type: 'node' | 'way' | 'relation' | 'area'
  id: number
  lat?: number
  lon?: number
  center?: { lat: number; lon: number }
  tags?: Record<string, string>
}

/** OSM's own words for the kinds of place we look for. */
export type OsmAmenity = 'restaurant' | 'bar' | 'pub'

export type RawCandidate = {
  osmId: string
  name: string
  amenity: OsmAmenity
  /** OSM's cuisine tag, e.g. "italian;pizza", as a hint for the AI. */
  osmCuisine?: string
  website: string
  lat: number
  lon: number
  borough: string
}

export type NamedPoint = { name: string; lat: number; lon: number }

const AMENITIES: OsmAmenity[] = ['restaurant', 'bar', 'pub']

/**
 * Keeps a venue only if it's a restaurant, bar or pub with a name, a web address and a
 * location, and isn't part of a chain (OSM marks chains with brand tags).
 */
export function toCandidate(element: OsmElement, borough: string): RawCandidate | undefined {
  const tags = element.tags ?? {}
  const amenity = AMENITIES.find((a) => a === tags.amenity)
  const name = tags.name?.trim()
  const website = normaliseWebsite(tags.website || tags['contact:website'])
  const lat = element.lat ?? element.center?.lat
  const lon = element.lon ?? element.center?.lon
  if (!amenity || !name || !website || lat === undefined || lon === undefined) return undefined
  if (tags.brand || tags['brand:wikidata']) return undefined
  if (tags.disused === 'yes' || tags['disused:amenity']) return undefined
  return {
    osmId: `${element.type}/${element.id}`,
    name,
    amenity,
    osmCuisine: tags.cuisine,
    website,
    lat,
    lon,
    borough,
  }
}

/** Tidies a web address; returns undefined if it isn't a usable http(s) address. */
export function normaliseWebsite(raw: string | undefined): string | undefined {
  if (!raw) return undefined
  let value = raw.trim().split(/[;\s]/)[0] // some entries list several addresses
  if (!value) return undefined
  if (!/^https?:\/\//i.test(value)) value = `https://${value}`
  try {
    const url = new URL(value)
    if (!url.hostname.includes('.')) return undefined
    url.hash = ''
    return url.toString()
  } catch {
    return undefined
  }
}

/** "https://www.Example.com/about/" → "example.com/about": for spotting the same site twice. */
export function websiteKey(url: string): string {
  try {
    const u = new URL(url)
    const path = u.pathname.replace(/\/+$/, '')
    return `${u.hostname.toLowerCase().replace(/^www\./, '')}${path}`
  } catch {
    return url.toLowerCase()
  }
}

/** Distance between two points in kilometres (haversine formula). */
export function distanceKm(a: { lat: number; lon: number }, b: { lat: number; lon: number }): number {
  const rad = (d: number) => (d * Math.PI) / 180
  const dLat = rad(b.lat - a.lat)
  const dLon = rad(b.lon - a.lon)
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2
  return 2 * 6371 * Math.asin(Math.sqrt(h))
}

/** The closest named neighbourhood within maxKm, or undefined. */
export function nearestNeighbourhood(
  point: { lat: number; lon: number },
  neighbourhoods: NamedPoint[],
  maxKm: number,
): string | undefined {
  let best: { name: string; km: number } | undefined
  for (const n of neighbourhoods) {
    const km = distanceKm(point, n)
    if (km <= maxKm && (!best || km < best.km)) best = { name: n.name, km }
  }
  return best?.name
}
