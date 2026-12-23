// Settings for the offline pipeline. Change these here, not inside the code.
import { resolve } from 'node:path'
import type { Occasion } from '../../src/data/vocabulary.ts'

export const ROOT = resolve(import.meta.dirname, '../..')
export const CACHE_DIR = resolve(ROOT, 'pipeline/cache')
export const PLACES_FILE = resolve(ROOT, 'src/data/places.json')
export const AI_PLACES_FILE = resolve(ROOT, 'src/data/ai-places.json')
export const ANSWER_KEY_FILE = resolve(ROOT, 'pipeline/answer-key.json')
/** Booking links found on venues' own websites (npm run pipeline:booking); the converters use them where the sheets have none. */
export const FOUND_BOOKINGS_FILE = resolve(ROOT, 'pipeline/booking-links.json')

/** Sent with every request so site owners can see what's visiting. No personal details. */
export const USER_AGENT = 'iknowaplace-pipeline/0.1 (London restaurant guide; polite, rate-limited)'

/** Public Overpass (OpenStreetMap) servers, tried in order. They're free and often busy. */
export const OVERPASS_URLS = ['https://overpass-api.de/api/interpreter', 'https://overpass.kumi.systems/api/interpreter']

/** Pause between Overpass requests, to be a good citizen. */
export const OVERPASS_PAUSE_MS = 3_000

/** How the shortlist for the website-reading stage is chosen (see PRODUCT.md, pipeline step 1). */
export const SHORTLIST_RULES = {
  size: 300,
  // Pubs cut to 10% (12 Dec 2026): the owner kept 2 of 26 pubs in round 2.
  // Round 5 (23 Dec 2026): the mix of the places with the Insider's pick tag (77% restaurants,
  // 15% bars, 8% pubs), as the owner asked for a round based only on those places. Was 55/35/10.
  typeShares: { restaurant: 0.77, bar: 0.15, pub: 0.08 },
  maxZoneShare: 0.35,
  maxPerNeighbourhood: 8,
}

/**
 * Aiming each round at the site's thin occasion-and-zone cells (14 Dec 2026). Occasions are only
 * tagged after the AI reads a website, so discovery bets on the occasion each kind of place
 * most often adds: special occasion from restaurants, just me from bars. A cell is "thin" when
 * it has at most half the places the fullest zone has for that occasion
 * (a borderline place counts in both its zones, as on the site).
 */
export const THIN_SPOTS = {
  focus: { restaurant: ['special-occasion'], bar: ['just-me'], pub: [] } as Record<'restaurant' | 'bar' | 'pub', Occasion[]>,
  zoneWeight: 0.3,
  occasionWeight: 0.7,
  thinShare: 0.5,
}

/** A venue further than this from any named neighbourhood gets its borough's name instead. */
export const MAX_NEIGHBOURHOOD_DISTANCE_KM = 1.5

/**
 * The Gemini model (free tier). One setting, so switching model is a one-line change.
 * Flash-Lite allows 500 requests a day on the free tier; the Flash models only 20.
 */
export const GEMINI_MODEL = 'gemini-3.5-flash-lite'

/** Pause between AI requests, to stay well inside the free tier's per-minute limit. */
export const AI_PAUSE_MS = 7_000

/** Most website text sent to the AI for one place (characters). */
export const MAX_EVIDENCE_CHARS = 15_000

/** Most photos from a venue's own website shown to the AI. */
export const MAX_PHOTOS = 5

export const PROMPT_FILE = resolve(ROOT, 'pipeline/prompts/qualify-and-tag.md')
