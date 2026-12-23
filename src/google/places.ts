// Live photos from Google Places API (New), fetched in the browser. (Opening hours and ratings are
// not shown: owner, 19 Dec 2026.)
//
// Nothing from Google is ever saved: answers are kept in memory for this visit only, so the
// same place isn't requested twice. Every request can fail (daily limit reached, billing cap,
// no key, offline); callers then show the candle-glow image instead.
//
// What each request costs (see docs/PRODUCT.md, "Photos and live details"):
// - photo list for a place: Place Details with only "photos" → free, unlimited
// - each photo shown: 1,000 free a month

import { KEYS, readItem, writeItem } from '../state/storage'

const API = 'https://places.googleapis.com/v1'
const KEY: string | undefined = import.meta.env.VITE_GOOGLE_BROWSER_KEY

/**
 * Each visitor's daily share of Google photos, so one very keen browser can't use up the
 * site's daily allowance for everyone else (docs/PRODUCT.md). Almost nobody reaches it.
 */
export const VISITOR_PHOTOS_PER_DAY = 40

/** One width for every photo, so a card's photo can be reused as the panel's big photo. */
export const PHOTO_WIDTH = 1000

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
}

// ---------- Pure helpers (tested) ----------

/**
 * Where to ask for a photo's image address. skipHttpRedirect makes Google answer with a
 * reusable address on its image servers instead of the image itself, so each photo is paid
 * for once per visit and then reused (cards, detail page, going back).
 */
export function photoUrl(photo: Pick<GooglePhoto, 'name'>, maxWidthPx = PHOTO_WIDTH, key = KEY): string {
  return `${API}/${photo.name}/media?maxWidthPx=${maxWidthPx}&skipHttpRedirect=true&key=${key ?? ''}`
}

/** This browser's photo count for the day, and whether it has been told the share is used up. */
export type Allowance = { day: string; used: number; told?: boolean }

/** Today's photo count for this browser, starting again each day. */
export function readAllowance(raw: string | null, today: string): Allowance {
  try {
    const a = JSON.parse(raw ?? '') as Partial<Allowance>
    if (a.day === today && typeof a.used === 'number' && a.used >= 0) {
      return a.told === true ? { day: today, used: a.used, told: true } : { day: today, used: a.used }
    }
  } catch {
    // missing or unreadable: a fresh day
  }
  return { day: today, used: 0 }
}

type RawPhoto = { name?: string; widthPx?: number; heightPx?: number; authorAttributions?: { displayName?: string; uri?: string }[] }
type RawPlace = { photos?: RawPhoto[] }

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
  return { photos }
}

// ---------- Network (one request per place per visit) ----------

export const googleEnabled = Boolean(KEY)

/**
 * Set when Google refuses (limit reached, billing off): stop asking for the rest of the visit.
 * Photo lists and photos have separate daily limits, so each has its own switch.
 */
let detailsRefused = false
let photosRefused = false
const cardCache = new Map<string, Promise<GooglePhoto[]>>()
const imageCache = new Map<string, Promise<string | undefined>>()

async function getPlace(placeId: string, fields: string): Promise<PlaceDetails | undefined> {
  if (!KEY || detailsRefused) return undefined
  try {
    const response = await fetch(`${API}/places/${encodeURIComponent(placeId)}`, {
      headers: { 'X-Goog-Api-Key': KEY, 'X-Goog-FieldMask': fields },
    })
    if (response.status === 429 || response.status === 403) detailsRefused = true
    if (!response.ok) return undefined
    return readPlace(await response.json())
  } catch {
    return undefined // offline or blocked: the candle glow takes over
  }
}

/**
 * One request for a photo against the day's allowance: granted (and counted) while there's some left;
 * once it's used up, refused, and `tell` is true the first time only, so the visitor hears why once a day.
 */
export function allowanceStep(a: Allowance, limit = VISITOR_PHOTOS_PER_DAY): { granted: boolean; tell: boolean; next: Allowance } {
  if (a.used < limit) return { granted: true, tell: false, next: { ...a, used: a.used + 1 } }
  if (a.told) return { granted: false, tell: false, next: a }
  return { granted: false, tell: true, next: { ...a, told: true } }
}

// Whoever wants to know when this visitor's photos for the day run out (the "A small confession" note).
const usedUpListeners = new Set<() => void>()

/** Calls `listener` the first time a photo is held back each day. Returns a function that stops it. */
export function onPhotosUsedUp(listener: () => void): () => void {
  usedUpListeners.add(listener)
  return () => usedUpListeners.delete(listener)
}

/** True if this browser may use another photo today; counts it if so. */
function takeFromAllowance(): boolean {
  const today = new Date().toISOString().slice(0, 10)
  const { granted, tell, next } = allowanceStep(readAllowance(readItem(KEYS.photoAllowance), today))
  if (granted || tell) writeItem(KEYS.photoAllowance, JSON.stringify(next))
  if (tell) usedUpListeners.forEach((listener) => listener())
  return granted
}

async function fetchImageAddress(photo: GooglePhoto): Promise<string | undefined> {
  if (!KEY || photosRefused || !takeFromAllowance()) return undefined
  try {
    const response = await fetch(photoUrl(photo))
    if (response.status === 429 || response.status === 403) photosRefused = true
    if (!response.ok) return undefined
    const { photoUri } = (await response.json()) as { photoUri?: string }
    return typeof photoUri === 'string' && photoUri.startsWith('https://') ? photoUri : undefined
  } catch {
    return undefined
  }
}

/** The image address for a photo: paid for once per visit, then reused. undefined → candle glow. */
export function photoImage(photo: GooglePhoto): Promise<string | undefined> {
  if (!imageCache.has(photo.name)) imageCache.set(photo.name, fetchImageAddress(photo))
  return imageCache.get(photo.name)!
}

/** A place's photo list (free), for its card and its panel. */
export function cardPhotos(placeId: string): Promise<GooglePhoto[]> {
  if (!cardCache.has(placeId)) cardCache.set(placeId, getPlace(placeId, 'photos').then((d) => d?.photos ?? []))
  return cardCache.get(placeId)!
}
