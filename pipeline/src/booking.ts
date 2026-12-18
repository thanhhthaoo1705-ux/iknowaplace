// Booking-link check: visits the own website of every place that has no booking link yet
// and looks for one, politely (robots.txt, pauses between requests to the same site).
//
//   npm run pipeline:booking               (every place without a booking link)
//   npm run pipeline:booking -- --limit 5  (just the first few, for a quick test)
//
// What it looks for, in order (see findBookingLink in web.ts):
//   1. a booking platform page (OpenTable, SevenRooms, Resy…) in a link, booking frame or widget;
//   2. if the homepage only has its own "Book" / "Reservations" page, that page is read too,
//      and a platform link found there counts as well.
// It doesn't force it: one clear platform page is added automatically (pipeline/booking-links.json,
// which `npm run convert-picks` and `npm run pipeline:merge` use where the sheets have no link);
// the venue's own booking pages and sites with several booking pages (group sites) are only
// listed in the report for the owner to check. Links the owner entered are never touched.
//
// Results are cached in pipeline/cache/booking-check.json, so a stopped run carries on where it left off.

import { existsSync } from 'node:fs'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import type { Place } from '../../src/data/types.ts'
import type { FoundBooking } from '../../scripts/convert-picks/convert.ts'
import { AI_PLACES_FILE, CACHE_DIR, FOUND_BOOKINGS_FILE, PLACES_FILE } from './config.ts'
import { PoliteFetcher } from './fetcher.ts'
import { REPORTS_DIR } from './review.ts'
import { findBookingLink, isOwnWebsite, pageKey, venueSlug, type BookingLink } from './web.ts'

export type BookingCheck = {
  id: string
  name: string
  website: string
  checkedOn: string
  /** What was found, if anything, and on which page. */
  result?: BookingLink & { via: 'homepage' | 'booking page' | 'branch name' }
  /** Why the site couldn't be read, if so. */
  problem?: string
}

const CHECK_FILE = resolve(CACHE_DIR, 'booking-check.json')
const WORKERS = 4

/** Reads one site: its homepage, then its own booking page if that's all the homepage has. */
export async function checkSite(fetcher: Pick<PoliteFetcher, 'get'>, website: string): Promise<Pick<BookingCheck, 'result' | 'problem'>> {
  const home = await fetcher.get(website)
  if (!home.ok) return { problem: `homepage: ${home.reason}` }
  const first = findBookingLink(home.html, home.url)
  if (!first) return {}
  if (first.kind !== 'own-page') return { result: { ...first, via: 'homepage' } }
  const page = await fetcher.get(first.url)
  if (page.ok) {
    const second = findBookingLink(page.html, page.url)
    if (second && second.kind !== 'own-page') return { result: { ...second, via: 'booking page' } }
  }
  return { result: { ...first, via: 'homepage' } }
}

const compact = (text: string) => text.normalize('NFD').replace(/[^a-z0-9]/gi, '').toLowerCase()

/**
 * On a group site with several booking pages, the branch's own page is the one whose venue name
 * contains the place's full name (Humble Grape Fleet Street → humblegrapefleetstreet). Only an
 * exact, single match counts; otherwise the owner picks.
 */
export function pickBranch(name: string, options: string[]): string | undefined {
  const want = compact(name)
  const matches = options.filter((o) => compact(venueSlug(o)).includes(want))
  const venues = new Set(matches.map(pageKey))
  return venues.size === 1 ? matches[0] : undefined
}

/** Resolves group sites by branch name, where it can. */
export function resolveBranch(check: BookingCheck): BookingCheck {
  const r = check.result
  if (r?.kind !== 'unsure') return check
  const url = pickBranch(check.name, r.options ?? [r.url])
  return url ? { ...check, result: { url, kind: 'platform', via: 'branch name' } } : check
}

/** Booking pages found for more than one place (e.g. three branches sharing one site): never added automatically. */
export function sharedLinks(checks: BookingCheck[]): Map<string, BookingCheck[]> {
  const byPage = new Map<string, BookingCheck[]>()
  for (const c of checks) if (c.result?.kind === 'platform') byPage.set(pageKey(c.result.url), [...(byPage.get(pageKey(c.result.url)) ?? []), c])
  return new Map([...byPage].filter(([, list]) => list.length > 1))
}

/** The booking links to add automatically: one clear platform page each, not shared with another place. */
export function foundBookings(checks: BookingCheck[]): Record<string, FoundBooking> {
  const out: Record<string, FoundBooking> = {}
  const shared = new Set([...sharedLinks(checks).values()].flat().map((c) => c.id))
  for (const c of checks) {
    if (c.result?.kind === 'platform' && !shared.has(c.id)) out[c.id] = { url: c.result.url, foundOn: c.checkedOn, via: c.result.via }
  }
  return out
}

const host = (url: string) => new URL(url).hostname.replace(/^www\./, '')

export function renderReport(checks: BookingCheck[], date: string): string {
  const sharedGroups = [...sharedLinks(checks).values()]
  const sharedIds = new Set(sharedGroups.flat().map((c) => c.id))
  const added = checks.filter((c) => c.result?.kind === 'platform' && !sharedIds.has(c.id))
  const own = checks.filter((c) => c.result?.kind === 'own-page')
  const unsure = checks.filter((c) => c.result?.kind === 'unsure')
  const none = checks.filter((c) => !c.result && !c.problem)
  const problems = checks.filter((c) => c.problem)
  const lines = [
    `# Booking-link check, ${date}`,
    '',
    `Places checked (a website but no booking link): **${checks.length}**`,
    '',
    `| Outcome | Places |`,
    `|---|---|`,
    `| Booking platform page found, added automatically | ${added.length} |`,
    `| Same booking page found for several places (e.g. branches): owner to check | ${sharedIds.size} |`,
    `| Only the venue's own booking page: owner to check | ${own.length} |`,
    `| Several booking pages (e.g. a group site): owner to pick | ${unsure.length} |`,
    `| No booking link on the site | ${none.length} |`,
    `| Site couldn't be read | ${problems.length} |`,
    '',
    'Added links go in `pipeline/booking-links.json`; `npm run convert-picks` and `npm run pipeline:merge` add them where the sheets have no booking link. To keep one of the links below, paste it into the sheet\'s "Booking link" column.',
    '',
    '## Added automatically',
    '',
    ...added.map((c) => `- ${c.name}: ${c.result!.url} (${host(c.result!.url)}, found on the ${c.result!.via})`),
    '',
    '## Same booking page found for several places (is it right for each?)',
    '',
    ...sharedGroups.map((list) => `- ${list.map((c) => c.name).join(', ')}: ${list[0].result!.url}`),
    '',
    "## The venue's own booking page (check it takes table bookings, not just groups or events)",
    '',
    ...own.map((c) => `- ${c.name}: ${c.result!.url}`),
    '',
    '## Several booking pages (pick the right branch, if any)',
    '',
    ...unsure.map((c) => `- ${c.name} (${c.website}): ${(c.result!.options ?? [c.result!.url]).join(' · ')}`),
    '',
    "## Site couldn't be read",
    '',
    ...problems.map((c) => `- ${c.name} (${c.website}): ${c.problem}`),
    '',
  ]
  return lines.join('\n')
}

async function main() {
  const args = process.argv.slice(2)
  const limitArg = args.indexOf('--limit')
  const limit = limitArg >= 0 ? Number(args[limitArg + 1]) : Infinity
  const places: Place[] = [
    ...JSON.parse(await readFile(PLACES_FILE, 'utf8')),
    ...JSON.parse(await readFile(AI_PLACES_FILE, 'utf8')),
  ]
  const previous: Record<string, FoundBooking> = existsSync(FOUND_BOOKINGS_FILE) ? JSON.parse(await readFile(FOUND_BOOKINGS_FILE, 'utf8')) : {}
  // A place counts as having no booking link if the sheet has none (a link added by an earlier check is checked again).
  const targets = places
    .filter((p) => p.websiteUrl && isOwnWebsite(p.websiteUrl) && (!p.bookingUrl || previous[p.id]?.url === p.bookingUrl))
    .slice(0, limit)

  await mkdir(CACHE_DIR, { recursive: true })
  const cache: Record<string, BookingCheck> = existsSync(CHECK_FILE) ? JSON.parse(await readFile(CHECK_FILE, 'utf8')) : {}
  const today = new Date().toISOString().slice(0, 10)
  const fetcher = new PoliteFetcher()
  const queue = targets.filter((p) => cache[p.id]?.checkedOn !== today)
  let done = targets.length - queue.length

  const worker = async () => {
    for (let place = queue.shift(); place; place = queue.shift()) {
      const check: BookingCheck = { id: place.id, name: place.name, website: place.websiteUrl!, checkedOn: today, ...(await checkSite(fetcher, place.websiteUrl!)) }
      cache[place.id] = check
      done++
      const what = check.problem ? `couldn't read (${check.problem})` : check.result ? `${check.result.kind}: ${check.result.url}` : 'no booking link'
      console.log(`[${done}/${targets.length}] ${place.name}: ${what}`)
      await writeFile(CHECK_FILE, JSON.stringify(cache, null, 2))
    }
  }
  await Promise.all(Array.from({ length: WORKERS }, worker))

  const checks = targets.map((p) => cache[p.id]).filter((c): c is BookingCheck => !!c).map(resolveBranch)
  const found = foundBookings(checks)
  await writeFile(FOUND_BOOKINGS_FILE, JSON.stringify(found, null, 2) + '\n')
  await mkdir(REPORTS_DIR, { recursive: true })
  const report = resolve(REPORTS_DIR, `${today}-booking-links.md`)
  await writeFile(report, renderReport(checks, today))
  console.log(`\n✓ ${Object.keys(found).length} booking links → pipeline/booking-links.json; report → ${report}`)
  console.log('Next: npm run convert-picks, then npm run pipeline:merge, to add them to the site data.')
}

if (import.meta.main) await main()
