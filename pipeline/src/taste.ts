// Taste test: how well does the AI agree with the owner's own keep/reject decisions?
//
//   npm run pipeline:qualify -- --reviewed --run taste-v2   (re-asks the AI about every place
//                                                           the owner has decided on)
//   npm run pipeline:qualify -- --favourites --run taste-v2 (the owner's Insider's picks)
//   npm run pipeline:taste -- --run taste-v2                (compares that run with the
//                                                           original answers, run "candidates")
//
// Writes pipeline/reports/taste-<run>.md. Uses the review sheets of every round as the answer
// key, so it costs nothing beyond one AI request per decided place.

import { existsSync } from 'node:fs'
import { readFile, writeFile } from 'node:fs/promises'
import { basename, resolve } from 'node:path'
import readXlsxFile from 'read-excel-file/node'
import type { Place } from '../../src/data/types.ts'
import type { Assessment } from './assess.ts'
import { assessmentFile, type SavedAssessment } from './assessments.ts'
import { ANSWER_KEY_FILE, PLACES_FILE } from './config.ts'
import { needsReview, REPORTS_DIR, REVIEW_COLUMNS, reviewFiles, type ReviewColumnKey } from './review.ts'

type Cell = string | number | boolean | Date | null

/** One place the owner has decided on in a review sheet. */
export type Decided = { key: string; name: string; neighbourhood: string; kept: boolean; sheet: string; ownerScore?: number }

/** The decided rows of one review sheet (undecided rows are skipped). */
export function decidedRows(data: Cell[][], sheet: string): Decided[] {
  const [header = [], ...body] = data
  const headers = header.map((h) => String(h ?? '').trim())
  const col = (key: ReviewColumnKey) => headers.indexOf(REVIEW_COLUMNS.find((c) => c.key === key)!.header)
  const [decision, name, neighbourhood, key, yourScore] = (['decision', 'name', 'neighbourhood', 'key', 'yourScore'] as const).map(col)
  if ([decision, name, key].includes(-1)) throw new Error(`${sheet} is missing a decision, name or pipeline key column.`)
  return body.flatMap((cells) => {
    const d = String(cells[decision] ?? '').trim().toLowerCase()
    const k = String(cells[key] ?? '').trim()
    if (!d || !k) return []
    // The owner's 1–5 character score is optional (sheets from round 3 on have the column).
    const score = yourScore >= 0 ? Number(cells[yourScore]) : NaN
    const ownerScore = Number.isInteger(score) && score >= 1 && score <= 5 ? score : undefined
    return [{ key: k, name: String(cells[name] ?? ''), neighbourhood: String(cells[neighbourhood] ?? ''), kept: d !== 'reject', sheet, ownerScore }]
  })
}

/** Every decided place across all review sheets. */
export async function readDecisions(): Promise<Decided[]> {
  const all: Decided[] = []
  for (const file of reviewFiles()) {
    const review = (await readXlsxFile(file)).find((s) => s.sheet === 'Review')
    if (review) all.push(...decidedRows(review.data as Cell[][], basename(file)))
  }
  return all
}

/** The owner's Insider's picks that are in the answer key, keyed as in the answer-key runs. */
export async function readFavourites(): Promise<{ key: string; name: string; neighbourhood?: string }[]> {
  const places: Place[] = JSON.parse(await readFile(PLACES_FILE, 'utf8'))
  const favourites = new Set(places.filter((p) => p.favourite).map((p) => p.id))
  const key: { id: string; name: string; neighbourhood?: string }[] = JSON.parse(await readFile(ANSWER_KEY_FILE, 'utf8'))
  return key.filter((k) => favourites.has(k.id)).map((k) => ({ key: `key-${k.id}`, name: k.name, neighbourhood: k.neighbourhood }))
}

export type TasteScore = {
  /** Places with an answer in this run. */
  compared: number
  kept: number
  rejected: number
  /** Would have reached the review sheet (pass, or a confident unsure with enough character). */
  keptShown: number
  rejectedShown: number
  /** Of the places shown in the sheet, the share the owner kept. */
  precision: number
  /** Of the places the owner kept, the share that would have been shown. */
  recall: number
  /** Kept by the owner, but this run would have hidden them. */
  missed: string[]
  /** Rejected by the owner, but this run would still show them. */
  stillShown: string[]
}

/** Compares one run's answers with the owner's decisions. */
export function scoreTaste(decided: Decided[], answers: Map<string, Assessment>): TasteScore {
  const s: TasteScore = { compared: 0, kept: 0, rejected: 0, keptShown: 0, rejectedShown: 0, precision: 0, recall: 0, missed: [], stillShown: [] }
  for (const d of decided) {
    const a = answers.get(d.key)
    if (!a) continue
    s.compared++
    const shown = needsReview(a)
    if (d.kept) {
      s.kept++
      if (shown) s.keptShown++
      else s.missed.push(d.name)
    } else {
      s.rejected++
      if (shown) {
        s.rejectedShown++
        s.stillShown.push(d.name)
      }
    }
  }
  const shown = s.keptShown + s.rejectedShown
  s.precision = shown ? s.keptShown / shown : 0
  s.recall = s.kept ? s.keptShown / s.kept : 0
  return s
}

export type ScoreMatch = {
  /** Places the owner scored that have an AI character score in this run. */
  scored: number
  /** The AI gave exactly the owner's score. */
  exact: number
  /** The AI was at most one point away. */
  withinOne: number
  /** Average AI score minus owner score (positive = the AI is too generous). */
  meanGap: number
  /** Two or more points apart: "name (owner → AI)". */
  farApart: string[]
}

/** How closely the AI's 1–5 character scores match the owner's own. */
export function scoreCharacter(decided: Decided[], answers: Map<string, Assessment>): ScoreMatch {
  const s: ScoreMatch = { scored: 0, exact: 0, withinOne: 0, meanGap: 0, farApart: [] }
  let gap = 0
  for (const d of decided) {
    const ai = answers.get(d.key)?.character?.score
    if (d.ownerScore === undefined || ai === undefined) continue
    s.scored++
    const diff = ai - d.ownerScore
    gap += diff
    if (diff === 0) s.exact++
    if (Math.abs(diff) <= 1) s.withinOne++
    else s.farApart.push(`${d.name} (${d.ownerScore} → ${ai})`)
  }
  s.meanGap = s.scored ? gap / s.scored : 0
  return s
}

const pct = (n: number) => `${Math.round(n * 100)}%`

export type FavouritesScore = { assessed: number; shown: number; hidden: string[] }

/** How many of the owner's favourites this run would put in the review sheet. */
export function scoreFavourites(favourites: { key: string; name: string }[], answers: Map<string, Assessment>): FavouritesScore {
  const s: FavouritesScore = { assessed: 0, shown: 0, hidden: [] }
  for (const f of favourites) {
    const a = answers.get(f.key)
    if (!a) continue
    s.assessed++
    if (needsReview(a)) s.shown++
    else s.hidden.push(`${f.name} (${a.verdict}, character ${a.character?.score ?? '?'}${a.character?.seen === false ? ', room not seen' : ''}: ${a.character?.reason ?? ''})`)
  }
  return s
}

export function renderTaste(run: string, before: TasteScore, after: TasteScore, date: string, favs?: FavouritesScore, scores?: [ScoreMatch, ScoreMatch]): string {
  const gap = (n: number) => (n > 0 ? `+${n.toFixed(1)}` : n.toFixed(1))
  const scoreRow = (label: string, f: (s: ScoreMatch) => string) => (scores ? `| ${label} | ${f(scores[0])} | ${f(scores[1])} |` : '')
  const row = (label: string, f: (s: TasteScore) => string) => `| ${label} | ${f(before)} | ${f(after)} |`
  return `# Taste test: \`${run}\` (${date})

Does the AI agree with the owner? Every place the owner kept or rejected in the review sheets
was assessed again with the current instructions, and compared with the original answers.
Only places with an answer in both runs are counted.

| | Original instructions | Current instructions (\`${run}\`) |
|---|---|---|
${row('Places compared', (s) => String(s.compared))}
${row('Shown in the review sheet', (s) => String(s.keptShown + s.rejectedShown))}
${row('…of which the owner kept (precision)', (s) => `${s.keptShown} (${pct(s.precision)})`)}
${row('Owner\'s keeps that were shown (recall)', (s) => `${s.keptShown} of ${s.kept} (${pct(s.recall)})`)}
${row('Owner\'s rejects still shown', (s) => `${s.rejectedShown} of ${s.rejected}`)}

**Precision** is how much of the sheet is worth the owner's time. **Recall** is how many of
the places the owner wanted still reach the sheet.

${scores?.[1].scored ? `## Character scores: AI vs owner

The owner scored some places 1–5 by hand in the review sheet. How close is the AI?

| | Original instructions | Current instructions |
|---|---|---|
${scoreRow('Places compared', (s) => String(s.scored))}
${scoreRow('Same score', (s) => `${s.exact} (${pct(s.scored ? s.exact / s.scored : 0)})`)}
${scoreRow('Within one point', (s) => `${s.withinOne} (${pct(s.scored ? s.withinOne / s.scored : 0)})`)}
${scoreRow('Average gap (AI minus owner)', (s) => gap(s.meanGap))}

Still two or more points apart (owner → AI): ${scores[1].farApart.length ? scores[1].farApart.join(', ') : 'none'}.

` : ''}${favs?.assessed ? `## The owner's favourites

${favs.shown} of ${favs.assessed} Insider's picks (with readable websites) would reach the review sheet.
${favs.hidden.length ? `\nHidden:\n\n${favs.hidden.map((h) => `- ${h}`).join('\n')}\n` : ''}
` : ''}## Kept by the owner, now hidden (${after.missed.length})

${after.missed.length ? after.missed.map((n) => `- ${n}`).join('\n') : 'None.'}

## Rejected by the owner, still shown (${after.stillShown.length})

${after.stillShown.length ? after.stillShown.map((n) => `- ${n}`).join('\n') : 'None.'}
`
}

async function answersFor(run: string, decided: { key: string }[]): Promise<Map<string, Assessment>> {
  const answers = new Map<string, Assessment>()
  for (const d of decided) {
    const file = assessmentFile(run, d.key)
    if (existsSync(file)) answers.set(d.key, (JSON.parse(await readFile(file, 'utf8')) as SavedAssessment).assessment)
  }
  return answers
}

async function main() {
  const runArg = process.argv.indexOf('--run')
  const run = runArg >= 0 ? process.argv[runArg + 1] : undefined
  if (!run) throw new Error('Name the run to test, e.g. --run taste-v2')
  const decided = await readDecisions()
  const after = await answersFor(run, decided)
  const original = await answersFor('candidates', decided)
  // Compare like with like: only places answered in both runs.
  const both = decided.filter((d) => after.has(d.key) && original.has(d.key))
  const date = new Date().toISOString().slice(0, 10)
  const favourites = await readFavourites()
  const favs = scoreFavourites(favourites, await answersFor(run, favourites))
  const report = renderTaste(run, scoreTaste(both, original), scoreTaste(both, after), date, favs, [scoreCharacter(both, original), scoreCharacter(both, after)])
  const file = resolve(REPORTS_DIR, `taste-${run}.md`)
  await writeFile(file, report)
  console.log(report)
  console.log(`✓ pipeline/reports/${basename(file)}`)
}

if (import.meta.main) await main()
