// Live photos, opening hours and rating from Google Places API (New), fetched in the browser.
//
// Nothing from Google is ever saved: answers are kept in memory for this visit only, so the
// same place isn't requested twice. Every request can fail (daily limit reached, billing cap,
// no key, offline); callers then show the candle-glow image instead.
//
// What each request costs (see docs/PRODUCT.md, "Photos and live details"):
// - photo list for a card: Place Details with only "photos" → free, unlimited
// - detail page: Place Details with hours + rating → 1,000 free a month
// - each photo shown: 1,000 free a month

const API = 'https://places.googleapis.com/v1'
const KEY: string | undefined = import.meta.env.VITE_GOOGLE_BROWSER_KEY

export type GooglePhoto = {
  /** Google's reference for the photo, e.g. "places/ChIJ…/photos/Aap…". Never stored. */
  name: string
  widthPx: number
  heightPx: number
  /** The photographer, who must be credited wherever the photo is shown. */
  author?: { name: string; url?: string }
}

export type PlaceDetails = {
  photos: GooglePhoto[]
  openNow?: boolean
  /** One line per day, Monday first, e.g. "Monday: 5:00 – 11:00 PM". */
  weekHours?: string[]
  rating?: number
  ratingCount?: number
  mapsUrl?: string
}

// ---------- Pure helpers (tested) ----------

/** The image address for a photo, at a width suited to where it's shown. */
export function photoUrl(photo: Pick<GooglePhoto, 'name'>, maxWidthPx: number, key = KEY): string {
  return `${API}/${photo.name}/media?maxWidthPx=${maxWidthPx}&key=${key ?? ''}`
}

type RawPhoto = { name?: string; widthPx?: number; heightPx?: number; authorAttributions?: { displayName?: string; uri?: string }[] }
type RawPlace = {
  photos?: RawPhoto[]
  currentOpeningHours?: { openNow?: boolean; weekdayDescriptions?: string[] }
  regularOpeningHours?: { openNow?: boolean; weekdayDescriptions?: string[] }
  rating?: number
  userRatingCount?: number
  googleMapsUri?: string
}

/** Turns Google's answer into the few fields the site uses, skipping anything malformed. */
export function readPlace(raw: unknown): PlaceDetails {
  const r = (raw && typeof raw === 'object' ? raw : {}) as RawPlace
  const photos = (r.photos ?? [])
    .filter((p): p is RawPhoto & { name: string } => typeof p.name === 'string')
    .map((p) => {
      const a = p.authorAttributions?.find((x) => x.displayName)
      return {
        name: p.name,
        widthPx: p.widthPx ?? 0,
        heightPx: p.heightPx ?? 0,
        ...(a ? { author: { name: a.displayName!, ...(a.uri ? { url: a.uri } : {}) } } : {}),
      }
    })
  const hours = r.currentOpeningHours ?? r.regularOpeningHours
  return {
    photos,
    ...(typeof hours?.openNow === 'boolean' ? { openNow: hours.openNow } : {}),
    ...(hours?.weekdayDescriptions?.length === 7 ? { weekHours: hours.weekdayDescriptions } : {}),
    ...(typeof r.rating === 'number' ? { rating: r.rating } : {}),
    ...(typeof r.userRatingCount === 'number' ? { ratingCount: r.userRatingCount } : {}),
    ...(r.googleMapsUri ? { mapsUrl: r.googleMapsUri } : {}),
  }
}

/** Today's position in Google's Monday-first week, in London time (the places are in London). */
export function londonDayIndex(now = new Date()): number {
  const day = new Intl.DateTimeFormat('en-GB', { weekday: 'long', timeZone: 'Europe/London' }).format(now)
  return ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].indexOf(day)
}

/** "Monday: 5:00 – 11:00 PM" → { day: "Monday", hours: "5:00 – 11:00 PM" }. */
export function splitDay(line: string): { day: string; hours: string } {
  const i = line.indexOf(':')
  return i === -1 ? { day: '', hours: line } : { day: line.slice(0, i), hours: line.slice(i + 1).trim() }
}

/** "4.6 · 1,234 reviews" */
export function ratingText(rating: number, count?: number): string {
  const reviews = count === undefined ? '' : ` · ${count.toLocaleString('en-GB')} review${count === 1 ? '' : 's'}`
  return `${rating.toFixed(1)}${reviews}`
}

// ---------- Network (one request per place per visit) ----------

export const googleEnabled = Boolean(KEY)

/** Set when Google refuses (limit reached, billing off): stop asking for the rest of the visit. */
let refused = false
const cardCache = new Map<string, Promise<GooglePhoto[]>>()
const detailCache = new Map<string, Promise<PlaceDetails | undefined>>()

async function getPlace(placeId: string, fields: string): Promise<PlaceDetails | undefined> {
  if (!KEY || refused) return undefined
  try {
    const response = await fetch(`${API}/places/${encodeURIComponent(placeId)}`, {
      headers: { 'X-Goog-Api-Key': KEY, 'X-Goog-FieldMask': fields },
    })
    if (response.status === 429 || response.status === 403) refused = true
    if (!response.ok) return undefined
    return readPlace(await response.json())
  } catch {
    return undefined // offline or blocked: the candle glow takes over
  }
}

/** The photo list for a card (free). Reuses the detail page's answer if it's already loaded. */
export function cardPhotos(placeId: string): Promise<GooglePhoto[]> {
  const detail = detailCache.get(placeId)
  if (detail) return detail.then((d) => d?.photos ?? [])
  if (!cardCache.has(placeId)) cardCache.set(placeId, getPlace(placeId, 'photos').then((d) => d?.photos ?? []))
  return cardCache.get(placeId)!
}

/** Photos, hours and rating for the detail page. */
export function placeDetails(placeId: string): Promise<PlaceDetails | undefined> {
  if (!detailCache.has(placeId)) {
    detailCache.set(
      placeId,
      getPlace(placeId, 'photos,currentOpeningHours,regularOpeningHours,rating,userRatingCount,googleMapsUri'),
    )
  }
  return detailCache.get(placeId)!
}
