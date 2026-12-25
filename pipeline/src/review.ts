// Stage 5a — Review: choose which AI answers the owner reviews, and make the review sheet.
//
//   npm run pipeline:review            (makes pipeline/reviews/review-<date>.xlsx and the run report)
//   npm run pipeline:review -- --force (replaces today's sheet if it exists: its decisions are lost)
//   npm run pipeline:review -- --only pipeline/cache/round5-picks.json
//        (only the places listed, by pipeline key, in that order, and no spot checks: for a hand-
//        picked sheet, e.g. round 5's 30 places closest to the Insider's pick places, 23 Dec 2026)
//
// Each pipeline round gets its own sheet, so earlier decisions are never overwritten.
// Round 1 (28 Nov 2026) is pipeline/reviews/review.xlsx; later rounds are pipeline/reviews/review-<date>.xlsx.
// pipeline:merge reads every sheet.
//
// Sends every AI "pass" and every "unsure" at REVIEW_RULES.unsureCutOff or above (with
// enough character) to review,
// plus a few random spot checks from the places left out (see PRODUCT.md, pipeline step 6).
// The sheet itself is drawn by pipeline/scripts/make-review.py (openpyxl), from the rows here.

import { spawnSync } from 'node:child_process'
import { existsSync, readdirSync } from 'node:fs'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { CUISINE_GROUPS, OCCASION_LABELS, OCCASIONS, PLACE_TYPES, PRICE_BANDS, ZONES, type Occasion, type Zone } from '../../src/data/vocabulary.ts'
import { MIN_CHARACTER_FOR_PASS, type Assessment } from './assess.ts'
import { AI_PLACES_FILE, CACHE_DIR, GEMINI_MODEL, PLACES_FILE, ROOT } from './config.ts'
import { countSite, thinSpots } from './shortlist.ts'
import type { Place } from '../../src/data/types.ts'
import { evidenceFile, type Evidence } from './gather.ts'
import { assessmentFile, type SavedAssessment } from './assessments.ts'
import { renderRunReport, type LeftOut, type RunStats } from './run-report.ts'

export const REVIEW_RULES = { unsureCutOff: 0.6, spotChecks: 5 }
const REVIEWS_DIR = resolve(ROOT, 'pipeline/reviews')
/** Round 1's review sheet (28 Nov 2026). Later rounds use reviewFile(date). */
export const REVIEW_FILE = resolve(REVIEWS_DIR, 'review.xlsx')
export const REVIEW_ROWS_FILE = resolve(CACHE_DIR, 'review-rows.json')
/** Round 1's run stats. Later rounds use runStatsFile(date). */
export const RUN_STATS_FILE = resolve(CACHE_DIR, 'run-stats.json')

export const reviewFile = (date: string) => resolve(REVIEWS_DIR, `review-${date}.xlsx`)
export const runStatsFile = (date: string) => resolve(CACHE_DIR, `run-stats-${date}.json`)

/** The review sheet names of every round, oldest first: review.xlsx, then review-<date>.xlsx. */
export function sortReviewSheets(names: string[]): string[] {
  const dated = names.filter((n) => /^review-\d{4}-\d{2}-\d{2}\.xlsx$/.test(n)).sort()
  return [...(names.includes('review.xlsx') ? ['review.xlsx'] : []), ...dated]
}

/** Every round's review sheet, oldest first. */
export const reviewFiles = () => sortReviewSheets(readdirSync(REVIEWS_DIR)).map((n) => resolve(REVIEWS_DIR, n))

/** The run stats that belong to a review sheet. */
export function statsFileFor(sheet: string): string {
  const date = /review-(\d{4}-\d{2}-\d{2})\.xlsx$/.exec(sheet)?.[1]
  return date ? runStatsFile(date) : RUN_STATS_FILE
}
export const REPORTS_DIR = resolve(ROOT, 'pipeline/reports')

export const DECISIONS = ['keep', 'keep but fix tags', 'reject'] as const
export type Decision = (typeof DECISIONS)[number]

/**
 * The review sheet's columns, in order. Headers matching the Insider picks sheet ("Name",
 * "Zone *", "Your note"…) let the merge reuse the Insider picks converter and its checks.
 * `list` names the dropdown a column gets; `wide` columns wrap their text.
 */
export const REVIEW_COLUMNS = [
  { key: 'decision', header: 'Your decision *', list: 'Decision', width: 18 },
  { key: 'favourite', header: "Insider's pick? (your favourite)", list: 'YesNo', width: 14 },
  // Added in round 3: older sheets don't have these, so the merge doesn't require them.
  { key: 'yourScore', header: 'Your character score (1–5)', list: 'Score', width: 12, optional: true },
  { key: 'spotCheck', header: 'Spot check?', width: 12 },
  // Added in round 4: which of the site's thin occasion-and-zone cells this place would help fill.
  { key: 'thinSpot', header: 'Fills a thin spot', width: 22, wide: true, optional: true },
  { key: 'name', header: 'Name *', width: 26 },
  { key: 'neighbourhood', header: 'Neighbourhood *', width: 18 },
  { key: 'zone', header: 'Zone *', list: 'Zone', width: 10 },
  { key: 'zone2', header: 'Zone 2 (borderline only)', list: 'Zone', width: 12 },
  { key: 'placeType', header: 'Place type *', list: 'PlaceType', width: 14 },
  { key: 'cuisineGroup', header: 'Cuisine group', list: 'CuisineGroup', width: 20 },
  { key: 'cuisineLabel', header: 'Cuisine label', width: 18 },
  { key: 'occasion1', header: 'Occasion 1 *', list: 'Occasion', width: 16 },
  { key: 'occasion2', header: 'Occasion 2', list: 'Occasion', width: 16 },
  { key: 'occasion3', header: 'Occasion 3', list: 'Occasion', width: 16 },
  { key: 'occasion4', header: 'Occasion 4', list: 'Occasion', width: 16 },
  { key: 'occasion5', header: 'Occasion 5', list: 'Occasion', width: 16 },
  { key: 'priceBand', header: 'Price band *', list: 'Price', width: 10 },
  { key: 'website', header: 'Website *', width: 30 },
  { key: 'booking', header: 'Booking link', width: 30 },
  { key: 'bookingToCheck', header: 'Suggested booking page (check it, then copy to Booking link)', width: 30 },
  { key: 'note', header: "Your note (why it's on the list) *", width: 50, wide: true },
  { key: 'verdict', header: 'AI verdict', width: 10 },
  { key: 'confidence', header: 'AI confidence', width: 10 },
  { key: 'aiCharacter', header: 'AI character score (1–5) and why', width: 40, wide: true, optional: true },
  { key: 'quotes', header: 'Quotes from their website', width: 50, wide: true },
  { key: 'photoNotes', header: 'What the AI saw in their photos', width: 50, wide: true },
  { key: 'reasons', header: "AI's reasons for the tags", width: 50, wide: true },
  { key: 'warnings', header: 'Warnings', width: 40, wide: true },
  { key: 'key', header: 'Pipeline key (leave as is)', width: 20 },
] as const

export type ReviewColumnKey = (typeof REVIEW_COLUMNS)[number]['key']
export type ReviewRow = Record<ReviewColumnKey, string>

export type Candidate = {
  osmId: string
  name: string
  neighbourhood: string
  zone: string
  alsoInZone?: string
  website?: string
}

export type Item = { candidate: Candidate; key: string; assessment: Assessment; evidence: Evidence }

export type ThinSpot = { zone: Zone; occasion: Occasion }

/** The thin cells this place's suggested occasions would fill, e.g. "Special occasion in South". */
export function thinSpotsFilled(item: Item, thin: ThinSpot[]): string[] {
  const zones: string[] = [item.candidate.zone, item.candidate.alsoInZone].filter((z) => z !== undefined)
  const occasions = item.assessment.occasions?.values ?? []
  return thin
    .filter((t) => zones.includes(t.zone) && occasions.includes(t.occasion))
    .map((t) => `${OCCASION_LABELS[t.occasion]} in ${t.zone}`)
}

/**
 * Whether an AI answer goes in the owner's review sheet: every pass; every "unsure" whose
 * room the AI couldn't see (the owner can check photos elsewhere); and every confident
 * "unsure" whose room has enough character. Only rooms the AI saw and found generic, and
 * clear fails, are left out. Answers from before the character score use the old rule.
 */
export const needsReview = (a: Assessment) => {
  if (a.verdict === 'pass') return true
  if (a.verdict !== 'unsure') return false
  if (a.character && !a.character.seen) return true
  return a.confidence >= REVIEW_RULES.unsureCutOff && (a.character === undefined || a.character.score >= MIN_CHARACTER_FOR_PASS)
}

/** A small seeded random-number generator, so the same run always picks the same spot checks. */
function seeded(seed: string) {
  let h = 1779033703
  for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 3432918353)
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507)
    h = Math.imul(h ^ (h >>> 13), 3266489909)
    return ((h ^= h >>> 16) >>> 0) / 4294967296
  }
}

/**
 * Splits the AI's answers into places to review, spot checks and the rest. Places to review come
 * in this order: those filling a thin spot, then passes, then most character, then most confident.
 */
export function selectForReview(items: Item[], spotChecks = REVIEW_RULES.spotChecks, seed = 'review', thin: ThinSpot[] = []) {
  const fills = (i: Item) => (thinSpotsFilled(i, thin).length ? 0 : 1)
  const order = (a: Item, b: Item) =>
    fills(a) - fills(b) ||
    (a.assessment.verdict === 'pass' ? 0 : 1) - (b.assessment.verdict === 'pass' ? 0 : 1) ||
    (b.assessment.character?.score ?? 0) - (a.assessment.character?.score ?? 0) ||
    b.assessment.confidence - a.assessment.confidence ||
    a.candidate.name.localeCompare(b.candidate.name)
  const review = items.filter((i) => needsReview(i.assessment)).sort(order)
  const rest = items.filter((i) => !needsReview(i.assessment)).sort(order)
  const random = seeded(seed)
  const pool = [...rest]
  const spot: Item[] = []
  while (spot.length < spotChecks && pool.length) spot.push(pool.splice(Math.floor(random() * pool.length), 1)[0])
  const leftOut = rest.filter((i) => !spot.includes(i))
  return { review, spot, leftOut }
}

/** Keeps only the hand-picked places, in the order given; everything else is left out, with no spot checks. */
export function selectOnly(items: Item[], keys: string[]) {
  const byKey = new Map(items.map((i) => [i.key, i]))
  const missing = keys.filter((k) => !byKey.has(k))
  if (missing.length) throw new Error(`Not among the assessed places: ${missing.join(', ')}`)
  const chosen = new Set(keys)
  return { review: keys.map((k) => byKey.get(k)!), spot: [] as Item[], leftOut: items.filter((i) => !chosen.has(i.key)) }
}

/** One row of the review sheet, with the AI's suggestions filled in. */
export function toReviewRow(item: Item, spotCheck = false, thin: ThinSpot[] = []): ReviewRow {
  const a = item.assessment
  const occasions = a.occasions?.values ?? []
  const booking = item.evidence.booking
  const reasons = [
    a.placeType && `Type: ${a.placeType.reason} (${a.placeType.confidence})`,
    a.priceBand && `Price: ${a.priceBand.reason} (${a.priceBand.confidence})`,
    a.occasions && `Occasions: ${a.occasions.reason} (${a.occasions.confidence})`,
  ].filter(Boolean)
  return {
    decision: '',
    spotCheck: spotCheck ? 'spot check' : '',
    thinSpot: thinSpotsFilled(item, thin).join('\n'),
    name: item.candidate.name,
    neighbourhood: item.candidate.neighbourhood,
    zone: item.candidate.zone,
    zone2: '',
    placeType: a.placeType?.value ?? '',
    cuisineGroup: a.cuisineGroup?.value ?? '',
    cuisineLabel: a.cuisineLabel ?? '',
    occasion1: occasions[0] ?? '',
    occasion2: occasions[1] ?? '',
    occasion3: occasions[2] ?? '',
    occasion4: occasions[3] ?? '',
    occasion5: occasions[4] ?? '',
    priceBand: a.priceBand?.value ?? '',
    website: item.evidence.website || item.candidate.website || '',
    booking: booking?.kind === 'platform' ? booking.url : '',
    bookingToCheck: booking && booking.kind !== 'platform' ? (booking.options ?? [booking.url]).join(' ') : '',
    // A "fail" description says why it doesn't fit, so it isn't offered as the site's line.
    note: a.verdict === 'fail' ? '' : (a.shortDescription ?? ''),
    favourite: '',
    yourScore: '',
    verdict: a.verdict,
    aiCharacter: a.character
      ? `${a.character.score}${a.character.seen ? '' : ' (room not seen: a guess)'}: ${a.character.reason}`
      : '',
    confidence: a.confidence.toFixed(2),
    quotes: a.evidence.map((q) => `“${q}”`).join('\n'),
    photoNotes: a.photoEvidence.join('\n'),
    reasons: reasons.join('\n'),
    warnings: a.warnings.join('\n'),
    key: item.key,
  }
}

/** Groups "couldn't read" problems into a few plain reasons for the run report. */
export function groupProblems(problems: string[]): { reason: string; count: number }[] {
  const plain = (p: string) =>
    /robots/i.test(p) ? 'The website asks robots not to visit'
    : /no (own )?website|not their own/i.test(p) ? 'No website of its own'
    : /timed? ?out|abort/i.test(p) ? 'The website took too long to answer'
    : /HTTP 404|HTTP 410/i.test(p) ? 'The website address no longer works'
    : /HTTP 4\d\d|forbidden|denied/i.test(p) ? 'The website refused the visit'
    : /HTTP 5\d\d|ENOTFOUND|ECONN|certificate|fetch failed/i.test(p) ? 'The website was down or unreachable'
    : 'Other (e.g. no readable text)'
  const counts = new Map<string, number>()
  for (const p of problems) counts.set(plain(p), (counts.get(plain(p)) ?? 0) + 1)
  return [...counts].map(([reason, count]) => ({ reason, count })).sort((a, b) => b.count - a.count)
}

export const leftOutEntry = (i: Item): LeftOut => ({
  name: i.candidate.name,
  neighbourhood: i.candidate.neighbourhood,
  verdict: i.assessment.verdict,
  confidence: i.assessment.confidence,
  reason: i.assessment.verdict === 'fail' ? (i.assessment.shortDescription ?? '') : 'Not enough evidence either way.',
})

export const reportFile = (date: string) => resolve(REPORTS_DIR, `${date}-candidates.md`)

async function main() {
  const date = new Date().toISOString().slice(0, 10)
  const sheet = reviewFile(date)
  if (existsSync(sheet) && !process.argv.includes('--force')) {
    throw new Error(`pipeline/reviews/review-${date}.xlsx already exists and may hold your decisions. Use --force to replace it.`)
  }
  const candidates: Candidate[] = JSON.parse(await readFile(resolve(CACHE_DIR, 'candidates.json'), 'utf8'))
  const items: Item[] = []
  const problems: string[] = []
  let tokens = 0
  let withPhotos = 0
  let model = GEMINI_MODEL
  for (const candidate of candidates) {
    const key = candidate.osmId.replace('/', '-')
    const evidence: Evidence | undefined = existsSync(evidenceFile(key))
      ? JSON.parse(await readFile(evidenceFile(key), 'utf8'))
      : undefined
    if (!evidence || evidence.problem || evidence.pages.length === 0) {
      problems.push(evidence?.problem ?? 'No website of its own')
      continue
    }
    if (evidence.photos.length) withPhotos++
    const file = assessmentFile('candidates', key)
    if (!existsSync(file)) {
      problems.push('Other (not assessed yet)')
      continue
    }
    const saved: SavedAssessment = JSON.parse(await readFile(file, 'utf8'))
    tokens += saved.tokens ?? 0
    model = saved.model
    items.push({ candidate, key, assessment: saved.assessment, evidence })
  }

  // The site's thin occasion-and-zone cells right now, so places that fill them are marked and come first.
  const sitePlaces: Place[] = [
    ...JSON.parse(await readFile(PLACES_FILE, 'utf8')),
    ...(existsSync(AI_PLACES_FILE) ? JSON.parse(await readFile(AI_PLACES_FILE, 'utf8')) : []),
  ]
  const thin = thinSpots(countSite(sitePlaces))
  const onlyArg = process.argv.indexOf('--only')
  const { review, spot, leftOut } =
    onlyArg >= 0
      ? selectOnly(items, JSON.parse(await readFile(resolve(ROOT, process.argv[onlyArg + 1]), 'utf8')))
      : selectForReview(items, REVIEW_RULES.spotChecks, 'review', thin)
  const rows = [...review.map((i) => toReviewRow(i, false, thin)), ...spot.map((i) => toReviewRow(i, true, thin))]
  const lists = { Decision: DECISIONS, Zone: ZONES, PlaceType: PLACE_TYPES, CuisineGroup: CUISINE_GROUPS, Occasion: OCCASIONS, Price: PRICE_BANDS, YesNo: ['yes', 'no'], Score: [1, 2, 3, 4, 5] }
  await writeFile(REVIEW_ROWS_FILE, JSON.stringify({ columns: REVIEW_COLUMNS, lists, rows }, null, 2))

  const python = spawnSync('python3', [resolve(ROOT, 'pipeline/scripts/make-review.py'), REVIEW_ROWS_FILE, sheet], {
    stdio: 'inherit',
  })
  if (python.status !== 0) throw new Error('make-review.py failed (is openpyxl installed? `pip3 install openpyxl`)')

  const count = (f: (a: Assessment) => boolean) => items.filter((i) => f(i.assessment)).length
  const stats: RunStats = {
    date,
    model,
    shortlisted: candidates.length,
    read: items.length + problems.filter((p) => p.startsWith('Other (not assessed')).length,
    withPhotos,
    notRead: groupProblems(problems.filter((p) => !p.startsWith('Other (not assessed'))),
    verdicts: {
      pass: count((a) => a.verdict === 'pass'),
      unsureHigh: count((a) => a.verdict === 'unsure' && a.confidence >= REVIEW_RULES.unsureCutOff),
      unsureLow: count((a) => a.verdict === 'unsure' && a.confidence < REVIEW_RULES.unsureCutOff),
      fail: count((a) => a.verdict === 'fail'),
    },
    unsureCutOff: REVIEW_RULES.unsureCutOff,
    toReview: review.length,
    spotChecks: spot.length,
    tokens,
    leftOut: [...spot, ...leftOut].map(leftOutEntry).sort((a, b) => a.name.localeCompare(b.name)),
  }
  await writeFile(runStatsFile(date), JSON.stringify(stats, null, 2))
  await mkdir(REPORTS_DIR, { recursive: true })
  await writeFile(reportFile(stats.date), renderRunReport(stats))

  console.log(`✓ ${review.length} places to review + ${spot.length} spot checks → pipeline/reviews/review-${date}.xlsx`)
  console.log(`✓ Run report → pipeline/reports/${stats.date}-candidates.md`)
}

if (import.meta.main) await main()
