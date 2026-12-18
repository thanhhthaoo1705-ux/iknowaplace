// Reads the Insider picks sheet and writes the site's places and the AI answer key.
// Run with: npm run convert-picks
//
// Nothing is written if any row has an error, so a bad edit can't break the site.

import { existsSync } from 'node:fs'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import readXlsxFile from 'read-excel-file/node'
import { convertPicks, withFoundBookings, type FoundBooking, type Problem } from './convert.ts'

const root = resolve(import.meta.dirname, '../..')
const SHEET_FILE = resolve(root, 'data/insider-picks.xlsx')
const PLACES_FILE = resolve(root, 'src/data/places.json')
const ANSWER_KEY_FILE = resolve(root, 'pipeline/answer-key.json')
/** Booking links found on venues' own websites by `npm run pipeline:booking`; used only where the sheet has none. */
const FOUND_BOOKINGS_FILE = resolve(root, 'pipeline/booking-links.json')

const describe = (p: Problem) => `  Row ${p.row}, ${p.name || 'header'}: ${p.message}`

async function writeJson(file: string, data: unknown) {
  await mkdir(dirname(file), { recursive: true })
  await writeFile(file, JSON.stringify(data, null, 2) + '\n')
}

const sheets = await readXlsxFile(SHEET_FILE)
const picks = sheets.find((s) => s.sheet === 'Picks')
if (!picks) {
  console.error('No "Picks" tab found in', SHEET_FILE)
  process.exit(1)
}

const { places, answerKey, errors, warnings } = convertPicks(picks.data)

if (warnings.length > 0) {
  // Group identical messages so 100 empty notes don't fill the screen.
  const byMessage = new Map<string, Problem[]>()
  for (const w of warnings) byMessage.set(w.message, [...(byMessage.get(w.message) ?? []), w])
  console.warn(`Warnings (${warnings.length}):`)
  for (const [message, list] of byMessage) {
    if (list.length > 3) console.warn(`  ${list.length} places: ${message}`)
    else list.forEach((w) => console.warn(describe(w)))
  }
}

if (errors.length > 0) {
  console.error(`\n${errors.length} problem(s) to fix in the sheet. Nothing was written.`)
  errors.forEach((e) => console.error(describe(e)))
  process.exit(1)
}

const found: Record<string, FoundBooking> = existsSync(FOUND_BOOKINGS_FILE) ? JSON.parse(await readFile(FOUND_BOOKINGS_FILE, 'utf8')) : {}
await writeJson(PLACES_FILE, withFoundBookings(places, found))
await writeJson(ANSWER_KEY_FILE, answerKey)
const rejected = answerKey.filter((entry) => !entry.passesRule).length
console.log(`\n✓ ${places.length} places → src/data/places.json`)
console.log(`✓ ${answerKey.length} answer-key rows (${rejected} that fail the rule) → pipeline/answer-key.json`)
