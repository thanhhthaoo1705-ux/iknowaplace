// Stage 3 — Qualify and tag: ask Gemini whether each place passes the entry rule, and to
// tag it, using the gathered website text. Every answer is checked before it's saved.
//
//   npm run pipeline:qualify                  (shortlisted candidates)
//   npm run pipeline:qualify -- --answer-key  (the owner's answer-key places, for stage 4)
//   npm run pipeline:qualify -- --limit 3     (just the first few)
//
// Needs GEMINI_API_KEY in .env. Answers are saved in pipeline/cache/assessments/, and places
// already assessed are skipped, so a run can be stopped and restarted.

import { existsSync } from 'node:fs'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { GoogleGenAI } from '@google/genai'
import { ANSWER_SCHEMA, buildInstructions, buildMessage, checkAnswer, type Assessment } from './assess.ts'
import { AI_PAUSE_MS, ANSWER_KEY_FILE, CACHE_DIR, GEMINI_MODEL, MAX_EVIDENCE_CHARS, PROMPT_FILE, ROOT } from './config.ts'
import { evidenceFile, type Evidence } from './gather.ts'

export type SavedAssessment = {
  key: string
  name: string
  model: string
  assessedOn: string
  assessment: Assessment
  tokens?: number
}

export const ASSESSMENT_DIR = resolve(CACHE_DIR, 'assessments')
export const assessmentFile = (key: string) => resolve(ASSESSMENT_DIR, `${key.replace(/[^a-z0-9-]/gi, '_')}.json`)

type Target = { key: string; name: string; neighbourhood?: string; osmType?: string; osmCuisine?: string }

const args = process.argv.slice(2)
const limitArg = args.indexOf('--limit')
const limit = limitArg >= 0 ? Number(args[limitArg + 1]) : Infinity
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

async function targets(): Promise<Target[]> {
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

/** Calls Gemini, waiting and retrying when the free tier is busy or rate-limited. */
async function ask(ai: GoogleGenAI, instructions: string, message: string) {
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
        contents: message,
        config: {
          systemInstruction: instructions,
          responseMimeType: 'application/json',
          responseJsonSchema: ANSWER_SCHEMA,
        },
      })
      return { json: JSON.parse(response.text ?? '{}') as unknown, tokens: response.usageMetadata?.totalTokenCount }
    } catch (error) {
      const status = (error as { status?: number }).status
      last = status ? `HTTP ${status}` : error instanceof SyntaxError ? 'unreadable answer' : String(error)
      if (status && ![429, 500, 503].includes(status)) break // e.g. a bad key: retrying won't help
    }
  }
  throw new Error(`Gemini failed: ${last}`)
}

async function main() {
  const envFile = resolve(ROOT, '.env')
  if (existsSync(envFile)) process.loadEnvFile(envFile)
  if (!process.env.GEMINI_API_KEY) throw new Error('GEMINI_API_KEY is missing from .env')

  await mkdir(ASSESSMENT_DIR, { recursive: true })
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY })
  const instructions = buildInstructions(await readFile(PROMPT_FILE, 'utf8'))
  const list = (await targets()).slice(0, limit)
  const tally = { pass: 0, fail: 0, unsure: 0, noEvidence: 0, alreadyDone: 0, failed: 0 }

  for (const [i, target] of list.entries()) {
    if (existsSync(assessmentFile(target.key))) {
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
      const { json, tokens } = await ask(ai, instructions, buildMessage(target, evidence.pages, MAX_EVIDENCE_CHARS))
      const assessment = checkAnswer(json, evidence.pages.map((p) => `${p.title}\n${p.text}`).join('\n'))
      const saved: SavedAssessment = {
        key: target.key,
        name: target.name,
        model: GEMINI_MODEL,
        assessedOn: new Date().toISOString().slice(0, 10),
        assessment,
        tokens,
      }
      await writeFile(assessmentFile(target.key), JSON.stringify(saved, null, 2))
      tally[assessment.verdict]++
      const flags = assessment.warnings.length ? ` · ${assessment.warnings.length} warning(s)` : ''
      console.log(`${assessment.verdict} (${assessment.confidence.toFixed(2)})${flags}`)
    } catch (error) {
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
