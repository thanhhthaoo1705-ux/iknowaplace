// Stage 2 — Gather evidence: read each candidate's own website (homepage plus up to two
// "about"/menu pages) and save the text for the AI.
//
//   npm run pipeline:gather                  (shortlisted candidates from stage 1)
//   npm run pipeline:gather -- --answer-key  (the owner's answer-key places, for stage 4)
//   npm run pipeline:gather -- --limit 5     (just the first few, for a quick test)
//
// Evidence (text and up to 5 photos) is saved in pipeline/cache/evidence/: never committed,
// because it's other people's words and pictures. Photos are only shown to the AI.
// Places already gathered are skipped, so the run can be stopped and restarted.

import { existsSync } from 'node:fs'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { ANSWER_KEY_FILE, CACHE_DIR, MAX_PHOTOS } from './config.ts'
import { PoliteFetcher } from './fetcher.ts'
import { extractText, findBookingLink, isOwnWebsite, pickImages, pickPages, type BookingLink } from './web.ts'

export type EvidencePage = { url: string; title: string; text: string }

export type EvidencePhoto = { url: string; file: string; mimeType: string }

/** Bumped when the evidence format changes, so older evidence is gathered again. */
export const EVIDENCE_VERSION = 2

export type Evidence = {
  version: number
  key: string
  name: string
  website: string
  gatheredOn: string
  pages: EvidencePage[]
  booking?: BookingLink
  photos: EvidencePhoto[]
  /** Why nothing could be read, if so. */
  problem?: string
}

type Target = { key: string; name: string; website?: string }

export const EVIDENCE_DIR = resolve(CACHE_DIR, 'evidence')
const safe = (key: string) => key.replace(/[^a-z0-9-]/gi, '_')
export const evidenceFile = (key: string) => resolve(EVIDENCE_DIR, `${safe(key)}.json`)
export const PHOTO_DIR = resolve(EVIDENCE_DIR, 'photos')
const EXTENSIONS: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' }

const args = process.argv.slice(2)
const limitArg = args.indexOf('--limit')
const limit = limitArg >= 0 ? Number(args[limitArg + 1]) : Infinity

async function targets(): Promise<Target[]> {
  if (args.includes('--answer-key')) {
    const key: { id: string; name: string; websiteUrl?: string }[] = JSON.parse(await readFile(ANSWER_KEY_FILE, 'utf8'))
    return key.map((k) => ({ key: `key-${k.id}`, name: k.name, website: k.websiteUrl }))
  }
  const file = resolve(CACHE_DIR, 'candidates.json')
  if (!existsSync(file)) throw new Error('No candidates yet: run `npm run pipeline:discover` first.')
  const candidates: { osmId: string; name: string; website: string }[] = JSON.parse(await readFile(file, 'utf8'))
  return candidates.map((c) => ({ key: c.osmId.replace('/', '-'), name: c.name, website: c.website }))
}

async function gather(fetcher: PoliteFetcher, target: Target): Promise<Evidence> {
  const evidence: Evidence = {
    version: EVIDENCE_VERSION,
    key: target.key,
    name: target.name,
    website: target.website ?? '',
    gatheredOn: new Date().toISOString().slice(0, 10),
    pages: [],
    photos: [],
  }
  if (!target.website || !isOwnWebsite(target.website)) {
    return { ...evidence, problem: 'no own website (only a guide, booking or social link)' }
  }
  const home = await fetcher.get(target.website)
  if (!home.ok) return { ...evidence, problem: `homepage: ${home.reason}` }

  evidence.pages.push({ url: home.url, ...extractText(home.html) })
  evidence.booking = findBookingLink(home.html, home.url)
  const photoUrls = pickImages(home.html, home.url)
  for (const pageUrl of pickPages(home.html, home.url)) {
    const page = await fetcher.get(pageUrl)
    if (!page.ok) continue
    evidence.pages.push({ url: page.url, ...extractText(page.html) })
    photoUrls.push(...pickImages(page.html, page.url).filter((u) => !photoUrls.includes(u)))
  }

  // Download photos until we have enough (some turn out to be tiny, missing or not photos).
  for (const url of photoUrls.slice(0, MAX_PHOTOS * 3)) {
    if (evidence.photos.length >= MAX_PHOTOS) break
    const image = await fetcher.getImage(url)
    if (!image.ok) continue
    const file = resolve(PHOTO_DIR, `${safe(target.key)}-${evidence.photos.length + 1}.${EXTENSIONS[image.mimeType]}`)
    await writeFile(file, image.bytes)
    evidence.photos.push({ url, file, mimeType: image.mimeType })
  }
  return evidence
}

async function main() {
  await mkdir(PHOTO_DIR, { recursive: true })
  const list = (await targets()).slice(0, limit)
  const fetcher = new PoliteFetcher()
  let read = 0
  let skipped = 0
  const problems: string[] = []

  for (const [i, target] of list.entries()) {
    const file = evidenceFile(target.key)
    if (existsSync(file) && JSON.parse(await readFile(file, 'utf8')).version === EVIDENCE_VERSION) {
      skipped++
      continue
    }
    process.stdout.write(`[${i + 1}/${list.length}] ${target.name}… `)
    const evidence = await gather(fetcher, target)
    await writeFile(file, JSON.stringify(evidence, null, 2))
    if (evidence.problem) {
      problems.push(`${target.name}: ${evidence.problem}`)
      console.log(`skipped (${evidence.problem})`)
    } else {
      read++
      const booking = evidence.booking ? `, booking link (${evidence.booking.kind})` : ''
      console.log(`${evidence.pages.length} page(s), ${evidence.photos.length} photo(s)${booking}`)
    }
  }

  console.log(`\nRead ${read} sites; ${problems.length} couldn't be read; ${skipped} already gathered earlier.`)
  if (problems.length) console.log(problems.map((p) => `  - ${p}`).join('\n'))
}

if (import.meta.main) await main()
