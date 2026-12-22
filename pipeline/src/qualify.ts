// Stage 3 — Qualify and tag: ask Gemini whether each place passes the entry rule, and to
// tag it, using the gathered website text. Every answer is checked before it's saved.
//
//   npm run pipeline:qualify                  (shortlisted candidates)
//   npm run pipeline:qualify -- --answer-key  (the owner's answer-key places, for stage 4)
//   npm run pipeline:qualify -- --limit 3     (just the first few)
//   npm run pipeline:qualify -- --run key-text (save answers under a named run, to compare runs)
//   npm run pipeline:qualify -- --no-photos   (text only: don't show the AI the venue's photos)
//   npm run pipeline:qualify -- --reviewed --run taste-v2
//        (every place the owner has kept or rejected, for the taste test: see taste.ts)
//   npm run pipeline:qualify -- --favourites --run taste-v2
//        (the owner's Insider's picks, from the answer key: every one should reach the sheet)
//   npm run pipeline:qualify -- --site --run site-2026-12-22
//        (every place on the site, human picks and AI-found, each with its booking link, so
//        "takes bookings" can be judged; used to recheck occasions such as special occasion)
//
// Needs GEMINI_API_KEY in .env. Answers are saved in pipeline/cache/assessments/, and places
// already assessed are skipped, so a run can be stopped and restarted.

import { existsSync } from 'node:fs'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { GoogleGenAI } from '@google/genai'
import { ANSWER_SCHEMA, buildInstructions, buildMessage, checkAnswer } from './assess.ts'
import { AI_PAUSE_MS, AI_PLACES_FILE, ANSWER_KEY_FILE, CACHE_DIR, GEMINI_MODEL, MAX_EVIDENCE_CHARS, PLACES_FILE, PROMPT_FILE, ROOT } from './config.ts'
import { assessmentDir, assessmentFile, type SavedAssessment } from './assessments.ts'
import { evidenceFile, type Evidence } from './gather.ts'
import { readDecisions, readFavourites } from './taste.ts'

/** Thrown when the free tier's daily allowance for the model is used up: no point retrying. */
export class DailyLimitError extends Error {}

type Target = { key: string; name: string; neighbourhood?: string; osmType?: string; osmCuisine?: string; booking?: string }

const args = process.argv.slice(2)
const limitArg = args.indexOf('--limit')
const limit = limitArg >= 0 ? Number(args[limitArg + 1]) : Infinity
const runArg = args.indexOf('--run')
const run = runArg >= 0 ? args[runArg + 1] : args.includes('--answer-key') ? 'key' : 'candidates'
const usePhotos = !args.includes('--no-photos')
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

async function targets(): Promise<Target[]> {
  if (args.includes('--site')) {
    if (runArg < 0) throw new Error('--site needs its own --run name, so the original answers are kept')
    const read = async (file: string): Promise<SitePlace[]> => JSON.parse(await readFile(file, 'utf8'))
    return [...(await read(PLACES_FILE)), ...(await read(AI_PLACES_FILE))].map(siteTarget)
  }
  if (args.includes('--favourites')) {
    if (runArg < 0) throw new Error('--favourites needs its own --run name')
    return (await readFavourites()).map((k) => ({ key: k.key, name: k.name, neighbourhood: k.neighbourhood }))
  }
  if (args.includes('--reviewed')) {
    if (runArg < 0) throw new Error('--reviewed needs its own --run name, so the original answers are kept')
    return (await readDecisions()).map((d) => ({ key: d.key, name: d.name, neighbourhood: d.neighbourhood }))
  }
  if (args.includes('--answer-key')) {
    const key: { id: string; name: string; neighbourhood?: string }[] = JSON.parse(await readFile(ANSWER_KEY_FILE, 'utf8'))
    // Only the name and area: the owner's verdict and tags are what we're testing against.
    return key.map((k) => ({ key: `key-${k.id}`, name: k.name, neighbourhood: k.neighbourhood }))
  }
  const candidates: { osmId: string; name: string; neighbourhood: string; amenity: string; osmCuisine?: string }[] =
    JSON.parse(await readFile(resolve(CACHE_DIR, 'candidates.json'), 'utf8'))
  return candidates.map((c) => ({
    key: c.osmId.replace('/', '-'),
    name: c.name,
    neighbourhood: c.neighbourhood,
    osmType: c.amenity,
    osmCuisine: c.osmCuisine,
  }))
}

type SitePlace = { id: string; name: string; neighbourhood: string; source: string; osmId?: string; bookingUrl?: string }

/** A site place as an AI target: its evidence key (human picks were gathered as answer-key places) and booking link. */
export function siteTarget(p: SitePlace): Target {
  const key = p.source === 'ai' && p.osmId ? p.osmId.replace('/', '-') : `key-${p.id}`
  return { key, name: p.name, neighbourhood: p.neighbourhood, booking: p.bookingUrl ?? '' }
}

/** Calls Gemini, waiting and retrying when the free tier is busy or rate-limited. */
async function ask(ai: GoogleGenAI, instructions: string, message: string, photos: { mimeType: string; data: string }[]) {
  const waits = [0, 30_000, 60_000, 120_000]
  let last = ''
  for (const wait of waits) {
    if (wait) {
      console.log(`    …${last}; waiting ${wait / 1000}s`)
      await sleep(wait)
    }
    try {
      const response = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: [{ role: 'user', parts: [{ text: message }, ...photos.map((p) => ({ inlineData: p }))] }],
        config: {
          systemInstruction: instructions,
          responseMimeType: 'application/json',
          responseJsonSchema: ANSWER_SCHEMA,
          // Give up on an answer that never comes (one hung for hours in round 3); it's then retried like a busy reply.
          abortSignal: AbortSignal.timeout(90_000),
        },
      })
      return { json: JSON.parse(response.text ?? '{}') as unknown, tokens: response.usageMetadata?.totalTokenCount }
    } catch (error) {
      const status = (error as { status?: number }).status
      if (status === 429 && /PerDay/i.test(String((error as Error).message))) {
        throw new DailyLimitError(`The free tier's daily limit for ${GEMINI_MODEL} is used up. It resets at midnight Pacific time; run again then.`)
      }
      last = status ? `HTTP ${status}` : error instanceof SyntaxError ? 'unreadable answer' : (error as Error).name === 'TimeoutError' || (error as Error).name === 'AbortError' ? 'no answer after 90s' : String(error)
      if (status && ![429, 500, 503].includes(status)) break // e.g. a bad key: retrying won't help
    }
  }
  throw new Error(`Gemini failed: ${last}`)
}

async function main() {
  const envFile = resolve(ROOT, '.env')
  if (existsSync(envFile)) process.loadEnvFile(envFile)
  if (!process.env.GEMINI_API_KEY) throw new Error('GEMINI_API_KEY is missing from .env')

  await mkdir(assessmentDir(run), { recursive: true })
  console.log(`Model ${GEMINI_MODEL} · saving answers in run "${run}"`)
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY })
  const instructions = buildInstructions(await readFile(PROMPT_FILE, 'utf8'))
  const list = (await targets()).slice(0, limit)
  const tally = { pass: 0, fail: 0, unsure: 0, noEvidence: 0, alreadyDone: 0, failed: 0 }

  for (const [i, target] of list.entries()) {
    if (existsSync(assessmentFile(run, target.key))) {
      tally.alreadyDone++
      continue
    }
    const file = evidenceFile(target.key)
    if (!existsSync(file)) {
      tally.noEvidence++
      continue
    }
    const evidence: Evidence = JSON.parse(await readFile(file, 'utf8'))
    if (evidence.problem || evidence.pages.length === 0) {
      tally.noEvidence++
      continue
    }

    process.stdout.write(`[${i + 1}/${list.length}] ${target.name}… `)
    try {
      const photos = usePhotos
        ? await Promise.all(
            (evidence.photos ?? [])
              .filter((p) => existsSync(p.file))
              .map(async (p) => ({ mimeType: p.mimeType, data: (await readFile(p.file)).toString('base64') })),
          )
        : []
      const message = buildMessage(target, evidence.pages, MAX_EVIDENCE_CHARS, photos.length)
      const { json, tokens } = await ask(ai, instructions, message, photos)
      const websiteText = evidence.pages.map((p) => `${p.title}\n${p.text}`).join('\n')
      const assessment = checkAnswer(json, websiteText, photos.length)
      const saved: SavedAssessment = {
        key: target.key,
        name: target.name,
        model: GEMINI_MODEL,
        assessedOn: new Date().toISOString().slice(0, 10),
        photos: photos.length,
        assessment,
        tokens,
      }
      await writeFile(assessmentFile(run, target.key), JSON.stringify(saved, null, 2))
      tally[assessment.verdict]++
      const flags = assessment.warnings.length ? ` · ${assessment.warnings.length} warning(s)` : ''
      console.log(`${assessment.verdict} (${assessment.confidence.toFixed(2)})${flags}`)
    } catch (error) {
      if (error instanceof DailyLimitError) {
        console.log(`\n\n⚠ ${error.message}`)
        break
      }
      tally.failed++
      console.log(error instanceof Error ? error.message : String(error))
    }
    await sleep(AI_PAUSE_MS)
  }

  console.log(
    `\npass ${tally.pass} · fail ${tally.fail} · unsure ${tally.unsure} · no evidence ${tally.noEvidence} · ` +
      `already done ${tally.alreadyDone} · errors ${tally.failed}`,
  )
}

if (import.meta.main) await main()
