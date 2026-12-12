// Settings for the offline pipeline. Change these here, not inside the code.
import { resolve } from 'node:path'

export const ROOT = resolve(import.meta.dirname, '../..')
export const CACHE_DIR = resolve(ROOT, 'pipeline/cache')
export const PLACES_FILE = resolve(ROOT, 'src/data/places.json')
export const AI_PLACES_FILE = resolve(ROOT, 'src/data/ai-places.json')
export const ANSWER_KEY_FILE = resolve(ROOT, 'pipeline/answer-key.json')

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
  typeShares: { restaurant: 0.55, bar: 0.35, pub: 0.1 },
  maxZoneShare: 0.35,
  maxPerNeighbourhood: 8,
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
