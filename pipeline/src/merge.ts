// Stage 5b — Merge: turn the owner's decisions in every round's review sheet
// (pipeline/reviews/review.xlsx, then pipeline/reviews/review-<date>.xlsx) into the site's AI-recommended
// places (src/data/ai-places.json), and finish each round's run report.
//
//   npm run pipeline:merge
//   npm run pipeline:merge -- --dry-run   (checks the sheets, writes nothing)
//
// Each review row is mapped onto the Insider picks format and run through the same
// converter, so both sheets get exactly the same checks. Nothing is written if a kept
// row has a problem. Rows with no decision yet are skipped and can be merged later.

import { existsSync } from 'node:fs'
import { readFile, writeFile } from 'node:fs/promises'
import { basename, dirname, resolve } from 'node:path'
import readXlsxFile from 'read-excel-file/node'
import type { Place } from '../../src/data/types.ts'
import { convertPicks, makeId, withFoundBookings, type FoundBooking, type Problem } from '../../scripts/convert-picks/convert.ts'
import { AI_PLACES_FILE, FOUND_BOOKINGS_FILE, PLACES_FILE } from './config.ts'
import { DECISIONS, REVIEW_COLUMNS, reportFile, reviewFiles, statsFileFor, type Decision, type ReviewColumnKey } from './review.ts'
import { renderRunReport, type ReviewOutcome, type RunStats } from './run-report.ts'

type Cell = string | number | boolean | Date | null | undefined

export type MergeResult = {
  places: Place[]
  errors: Problem[]
  warnings: Problem[]
  outcome: ReviewOutcome
}

const text = (cell: Cell) => (cell === null || cell === undefined ? '' : String(cell).trim())

/** Turns the review sheet's rows into AI-recommended places, checking every kept row. */
export function mergeReview(sheet: Cell[][], insiderIds: Set<string>, today: string, earlierIds = new Set<string>()): MergeResult {
  const outcome: ReviewOutcome = { kept: 0, keptWithFixes: 0, rejected: 0, undecided: 0, spotChecksKept: [], spotChecksDecided: 0 }
  const result: MergeResult = { places: [], errors: [], warnings: [], outcome }
  const [header = [], ...body] = sheet
  const headers = header.map(text)

  const index = {} as Record<ReviewColumnKey, number>
  for (const column of REVIEW_COLUMNS) {
    index[column.key] = headers.indexOf(column.header)
    if (index[column.key] === -1 && !('optional' in column)) result.errors.push({ row: 1, name: '', message: `Can't find the "${column.header}" column.` })
  }
  if (result.errors.length) return result

  // The same rows in the Insider picks format: decision → "Passes the rule?".
  // Undecided rows lose their name, so the converter skips them but row numbers still match Excel.
  const picks: Cell[][] = [[...headers, 'Passes the rule?', 'Button label']]
  const byId = new Map<string, Cell[]>()
  body.forEach((cells, i) => {
    const get = (key: ReviewColumnKey) => text(cells[index[key]])
    const name = get('name')
    const decision = get('decision').toLowerCase() as Decision | ''
    const row = [...cells]
    if (!name) return picks.push(row)
    if (!decision) {
      outcome.undecided++
      row[index.name] = ''
      return picks.push(row)
    }
    if (!DECISIONS.includes(decision as Decision)) {
      result.errors.push({ row: i + 2, name, message: `'${get('decision')}' isn't a decision: pick ${DECISIONS.join(' / ')}.` })
      row[index.name] = ''
      return picks.push(row)
    }
    const keep = decision !== 'reject'
    if (decision === 'keep') outcome.kept++
    else if (decision === 'keep but fix tags') outcome.keptWithFixes++
    else outcome.rejected++
    if (get('spotCheck')) {
      outcome.spotChecksDecided++
      if (keep) outcome.spotChecksKept.push(name)
    }
    if (keep && insiderIds.has(makeId(name))) {
      result.errors.push({ row: i + 2, name, message: 'Already an Insider pick: reject this row, or rename it if it\'s a different place.' })
    } else if (keep && earlierIds.has(makeId(name))) {
      result.errors.push({ row: i + 2, name, message: 'Already kept in an earlier review sheet: reject this row, or rename it if it\'s a different place.' })
    }
    byId.set(makeId(name), cells)
    picks.push([...row, keep ? 'yes' : 'no', ''])
  })

  const converted = convertPicks(picks)
  result.errors.push(...converted.errors)
  result.warnings.push(...converted.warnings)
  if (result.errors.length) return result

  result.places = converted.places.map((place) => {
    const cells = byId.get(place.id)!
    const get = (key: ReviewColumnKey) => text(cells[index[key]])
    const evidence = [get('quotes'), get('photoNotes')].filter(Boolean).join('\n')
    const confidence = Number(get('confidence'))
    return {
      ...place,
      source: 'ai',
      ...(Number.isFinite(confidence) && get('confidence') ? { aiConfidence: confidence } : {}),
      ...(evidence ? { aiEvidence: evidence } : {}),
      osmId: get('key').replace('-', '/'),
      addedOn: today,
      lastChecked: today,
    } satisfies Place
  })
  return result
}

export type SheetResult = { name: string; outcome: ReviewOutcome }

/**
 * Merges every round's sheet, oldest first. A place kept in an earlier sheet can't be kept
 * again in a later one. Problems carry the sheet's name, so the owner knows where to look.
 */
export function mergeReviews(sheets: { name: string; data: Cell[][] }[], insiderIds: Set<string>, today: string) {
  const places: Place[] = []
  const errors: Problem[] = []
  const warnings: Problem[] = []
  const results: SheetResult[] = []
  const tag = (name: string) => (p: Problem) => ({ ...p, message: `[${name}] ${p.message}` })
  for (const sheet of sheets) {
    const merged = mergeReview(sheet.data, insiderIds, today, new Set(places.map((p) => p.id)))
    places.push(...merged.places)
    errors.push(...merged.errors.map(tag(sheet.name)))
    warnings.push(...merged.warnings.map(tag(sheet.name)))
    results.push({ name: sheet.name, outcome: merged.outcome })
  }
  return { places, errors, warnings, results }
}

const describe = (p: Problem) => `  Row ${p.row}, ${p.name || 'header'}: ${p.message}`

async function main() {
  const dryRun = process.argv.includes('--dry-run')
  const files = reviewFiles()
  if (files.length === 0) throw new Error('No review sheet yet: run `npm run pipeline:review` first.')
  const sheets: { name: string; data: Cell[][] }[] = []
  for (const file of files) {
    if (existsSync(resolve(dirname(file), `~$${basename(file)}`))) {
      throw new Error(`${basename(file)} is open in Excel. Save and close it first.`)
    }
    const review = (await readXlsxFile(file)).find((s) => s.sheet === 'Review')
    if (!review) throw new Error(`No "Review" tab in ${basename(file)}`)
    sheets.push({ name: basename(file), data: review.data })
  }

  const insider: Place[] = JSON.parse(await readFile(PLACES_FILE, 'utf8'))
  const today = new Date().toISOString().slice(0, 10)
  const { places, errors, warnings, results } = mergeReviews(sheets, new Set(insider.map((p) => p.id)), today)

  for (const w of warnings) console.warn(describe(w))
  if (errors.length) {
    console.error(`\n${errors.length} problem(s) to fix in the review sheets. Nothing was written.`)
    errors.forEach((e) => console.error(describe(e)))
    process.exit(1)
  }

  const summary = results
    .map(({ name, outcome: o }) => `  ${name}: kept ${o.kept}, fixed ${o.keptWithFixes}, rejected ${o.rejected}, undecided ${o.undecided}`)
    .join('\n')
  if (dryRun) {
    console.log(`\n✓ Sheets are fine: ${places.length} places would be added (dry run, nothing written).\n${summary}`)
    return
  }
  // Re-merging (e.g. after marking a favourite) keeps each place's original dates:
  // the merge only reads the sheets, it doesn't check the place again.
  const previous: Place[] = existsSync(AI_PLACES_FILE) ? JSON.parse(await readFile(AI_PLACES_FILE, 'utf8')) : []
  const before = new Map(previous.map((p) => [p.id, p]))
  // Booking links found later on the venues' own websites (npm run pipeline:booking), where the sheet has none.
  const found: Record<string, FoundBooking> = existsSync(FOUND_BOOKINGS_FILE) ? JSON.parse(await readFile(FOUND_BOOKINGS_FILE, 'utf8')) : {}
  const merged = withFoundBookings(places, found).map((p) => ({
    ...p,
    addedOn: before.get(p.id)?.addedOn ?? p.addedOn,
    lastChecked: before.get(p.id)?.lastChecked ?? p.lastChecked,
  }))
  await writeFile(AI_PLACES_FILE, JSON.stringify(merged, null, 2) + '\n')
  for (const { name, outcome } of results) {
    const statsFile = statsFileFor(name)
    if (!existsSync(statsFile)) continue
    const stats: RunStats = JSON.parse(await readFile(statsFile, 'utf8'))
    await writeFile(reportFile(stats.date), renderRunReport({ ...stats, outcome }))
  }
  console.log(`\n✓ ${places.length} AI-recommended places → src/data/ai-places.json\n${summary}`)
}

if (import.meta.main) await main()
