// The AI's job for one place, minus the network: build the instructions and message,
// describe the answer format, and check the answer before anything uses it.
// Pure functions, so every rule here is covered by tests.

import {
  CUISINE_GROUPS,
  OCCASIONS,
  PLACE_TYPES,
  PRICE_BANDS,
  type CuisineGroup,
  type Occasion,
  type PlaceType,
  type PriceBand,
} from '../../src/data/vocabulary.ts'

export type Verdict = 'pass' | 'fail' | 'unsure'

export type Tag<T> = { value: T; confidence: number; reason: string }

/** A pass needs at least this character score (1–5): the room's personality, the owner's taste. */
export const MIN_CHARACTER_FOR_PASS = 4

/** A checked AI answer. Tags are present only when the AI gave valid ones. */
export type Assessment = {
  verdict: Verdict
  confidence: number
  /**
   * How distinct the room's personality is, 1–5 (see the prompt, section 2). `seen` is false
   * when the website doesn't show or describe the room, so the score is only a guess.
   */
  character?: { score: number; reason: string; seen: boolean }
  /** Quotes that really appear in the website text (made-up quotes are dropped). */
  evidence: string[]
  /** What the AI saw in the venue's own photos, e.g. "photo 2: candles on every table". */
  photoEvidence: string[]
  placeType?: Tag<PlaceType>
  cuisineGroup?: Tag<CuisineGroup>
  cuisineLabel?: string
  priceBand?: Tag<PriceBand>
  occasions?: { values: Occasion[]; confidence: number; reason: string }
  shortDescription?: string
  /** Problems found while checking, for the reviewer. */
  warnings: string[]
}

// ---------- Instructions ----------

/** The prompt file, minus its title and editing notes, with the locked lists filled in. */
export function buildInstructions(promptFile: string): string {
  const body = promptFile.includes('-->') ? promptFile.slice(promptFile.indexOf('-->') + 3) : promptFile
  const list = (values: readonly string[]) => values.map((v) => `"${v}"`).join(', ')
  return body
    .replace('{{PLACE_TYPES}}', list(PLACE_TYPES))
    .replace('{{CUISINE_GROUPS}}', list(CUISINE_GROUPS))
    .replace('{{PRICE_BANDS}}', list(PRICE_BANDS))
    .replace('{{OCCASIONS}}', list(OCCASIONS))
    .trim()
}

export type PageText = { url: string; title: string; text: string }

/** What the AI is told about one place. The owner's own tags are never included. */
export function buildMessage(
  place: { name: string; neighbourhood?: string; osmType?: string; osmCuisine?: string },
  pages: PageText[],
  maxChars: number,
  photoCount = 0,
): string {
  const facts = [
    `Name: ${place.name}`,
    place.neighbourhood && `Area: ${place.neighbourhood}, London`,
    place.osmType && `OpenStreetMap says it's a: ${place.osmType}`,
    place.osmCuisine && `OpenStreetMap cuisine: ${place.osmCuisine}`,
  ].filter(Boolean)
  let budget = maxChars
  const sections: string[] = []
  for (const page of pages) {
    if (budget <= 0) break
    const text = page.text.slice(0, budget)
    budget -= text.length
    sections.push(`--- Page: ${page.url} (${page.title}) ---\n${text}`)
  }
  const photos = photoCount
    ? `\n\n${photoCount} photo(s) from the venue's own website are attached, numbered in order (photo 1, photo 2…).`
    : '\n\nNo photos are available for this venue.'
  return `${facts.join('\n')}${photos}\n\nText from the venue's own website:\n\n${sections.join('\n\n')}`
}

// ---------- Answer format ----------

const tagSchema = (values: readonly string[]) => ({
  type: 'object',
  properties: {
    value: { type: 'string', enum: [...values] },
    confidence: { type: 'number' },
    reason: { type: 'string' },
  },
  required: ['value', 'confidence', 'reason'],
})

/** The JSON shape the AI must answer in (sent as the response schema). */
export const ANSWER_SCHEMA = {
  type: 'object',
  properties: {
    // First, so the AI weighs the room's character before it decides the verdict.
    character: {
      type: 'object',
      properties: {
        seen: { type: 'boolean' },
        score: { type: 'integer', minimum: 1, maximum: 5 },
        reason: { type: 'string' },
      },
      required: ['seen', 'score', 'reason'],
    },
    verdict: { type: 'string', enum: ['pass', 'fail', 'unsure'] },
    confidence: { type: 'number' },
    evidence: { type: 'array', items: { type: 'string' } },
    photoEvidence: { type: 'array', items: { type: 'string' } },
    placeType: tagSchema(PLACE_TYPES),
    cuisineGroup: tagSchema(CUISINE_GROUPS),
    cuisineLabel: { type: 'string' },
    priceBand: tagSchema(PRICE_BANDS),
    occasions: {
      type: 'object',
      properties: {
        values: { type: 'array', items: { type: 'string', enum: [...OCCASIONS] } },
        confidence: { type: 'number' },
        reason: { type: 'string' },
      },
      required: ['values', 'confidence', 'reason'],
    },
    shortDescription: { type: 'string' },
  },
  required: ['character', 'verdict', 'confidence', 'evidence', 'shortDescription'],
}

// ---------- Checking the answer ----------

const clamp = (n: unknown) => (typeof n === 'number' && Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : 0)
const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '')
const squash = (s: string) =>
  s
    .toLowerCase()
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[–—]/g, '-')
    .replace(/\s+/g, ' ')
    .trim()

/** Words and claims the "why it's on the list" line must never contain (see PRODUCT.md). */
const BANNED = [
  { pattern: /£\s?\d|\d+\s?(pounds|quid)\b/i, why: 'mentions a price' },
  { pattern: /\b\d{1,2}(:\d{2})?\s?(am|pm)\b|\bopen(s|ing)? (until|till|from|daily)\b/i, why: 'mentions opening hours' },
  { pattern: /\b(vegan|vegetarian|gluten[- ]free|halal|kosher|dairy[- ]free)\b/i, why: 'makes a dietary claim' },
  { pattern: /\b(book now|tables? tonight|available tonight|limited availability)\b/i, why: 'implies availability' },
  { pattern: /\b(nestled|hidden gem|culinary journey|unforgettable|must[- ]visit)\b/i, why: 'uses a hype word' },
]

/** Words on a website that confirm someone on their own can get a seat: walk-ins, bar or counter seats, solo diners. */
const SOLO_SIGNAL =
  /\bwalk[- ]?ins?\b(?![- ](wine )?(cellar|fridge|freezer|wardrobe|closet|cold ?room))|\bno (reservations|bookings)\b(?! (via|by|over|through))|\bfirst[- ]come,? first[- ]served\b|\bsolo (diners?|dining|guests?|drinkers?)\b|\b(dine|dining|eat|eating|drink|drinking|come|visit)\s+solo\b|\b(bar|counter) (seats?|seating|stools?|dining)\b|\bseats? at the (bar|counter)\b|\b(at|on) the (kitchen )?counter\b(?! service)|\btable for one\b|\bdining alone\b|\b(dine|dining|eat|eating|drink|drinking|come|pop in|drop in)\b[^.!?]{0,20}\bon your own\b/i
/** Walk-ins welcomed outright: wins over refusal words in the same sentence ("we don't take bookings, walk-ins only"). */
const WALK_IN_WELCOME = /\bwalk[- ]?ins? (are |always |very |most )*(welcome|accepted|only)\b|\bwalk[- ]?in only\b|\bno (reservations|bookings)\b(?! (via|by|over|through))|\bfirst[- ]come,? first[- ]served\b/i
/** A sentence that turns walk-ins away ("we don't accept walk-ins", "walk-ins are not accepted"). */
const WALK_IN_REFUSED = /\b(no|not|don'?t|do not|cannot|can'?t|unable to|never)\b[^.!?]{0,40}\bwalk[- ]?ins?\b|\bwalk[- ]?ins?\b[^.!?]{0,30}\b(not (accepted|available|possible|permitted)|unavailable)\b/i

/**
 * Does the website itself confirm someone on their own can get a seat? Checked sentence by
 * sentence, so "we don't accept walk-ins" no longer counts as a yes.
 */
export function confirmsSolo(websiteText: string): boolean {
  return websiteText
    .split(/(?<=[.!?])\s+|\n+/)
    .some((s) => WALK_IN_WELCOME.test(s) || (SOLO_SIGNAL.test(s) && !WALK_IN_REFUSED.test(s)))
}

function readTag<T extends string>(raw: unknown, allowed: readonly T[], name: string, warnings: string[]): Tag<T> | undefined {
  if (!raw || typeof raw !== 'object') return undefined
  const r = raw as Record<string, unknown>
  const value = str(r.value)
  if (!(allowed as readonly string[]).includes(value)) {
    if (value) warnings.push(`${name} "${value}" isn't in the locked vocabulary, so it was dropped.`)
    return undefined
  }
  return { value: value as T, confidence: clamp(r.confidence), reason: str(r.reason) }
}

/**
 * Checks an AI answer against the rules: values must be in the locked vocabulary, quotes
 * must really appear in the website text, and the description must avoid banned claims.
 * Problems lower the confidence and are listed as warnings for the reviewer.
 */
export function checkAnswer(raw: unknown, websiteText: string, photoCount = 0): Assessment {
  const warnings: string[] = []
  /** Tidy-ups worth telling the reviewer about that don't cast doubt on the verdict. */
  const notes: string[] = []
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>

  const verdictText = str(r.verdict)
  let verdict: Verdict = verdictText === 'pass' || verdictText === 'fail' ? verdictText : 'unsure'
  if (verdict === 'unsure' && verdictText !== 'unsure') warnings.push(`Unclear verdict "${verdictText}", treated as unsure.`)
  let confidence = clamp(r.confidence)

  const char = (r.character && typeof r.character === 'object' ? r.character : {}) as Record<string, unknown>
  const character =
    typeof char.score === 'number' && Number.isFinite(char.score)
      ? { score: Math.min(5, Math.max(1, Math.round(char.score))), reason: str(char.reason), seen: char.seen !== false }
      : undefined
  // The owner's taste is a hard rule: a "pass" for a room the AI saw and found lacking in
  // character drops to a weak "unsure", so it doesn't fill the review sheet.
  if (verdict === 'pass' && character?.seen && character.score < MIN_CHARACTER_FOR_PASS) {
    warnings.push(`Character ${character.score}/5 is below the ${MIN_CHARACTER_FOR_PASS} a pass needs, so treated as unsure.`)
    verdict = 'unsure'
    confidence = Math.min(confidence, 0.5)
  }

  const source = squash(websiteText)
  const quotes = Array.isArray(r.evidence) ? r.evidence.map(str).filter(Boolean) : []
  const evidence = quotes.filter((q) => source.includes(squash(q)))
  if (evidence.length < quotes.length) {
    warnings.push(`${quotes.length - evidence.length} quote(s) weren't found in the website text and were dropped.`)
  }
  const photoEvidence = (Array.isArray(r.photoEvidence) ? r.photoEvidence.map(str).filter(Boolean) : []).slice(0, 4)
  if (photoEvidence.length && photoCount === 0) {
    warnings.push('Described photos, but none were sent; photo notes dropped.')
    photoEvidence.length = 0
  }
  if (verdict === 'pass' && evidence.length === 0 && photoEvidence.length === 0) {
    warnings.push('A "pass" with no real quotes or photo notes, so treated as unsure.')
    return { verdict: 'unsure', confidence: Math.min(confidence, 0.4), ...(character && { character }), evidence, photoEvidence, warnings }
  }

  const assessment: Assessment = { verdict, confidence, ...(character && { character }), evidence, photoEvidence, warnings }
  if (verdict !== 'fail') {
    assessment.placeType = readTag(r.placeType, PLACE_TYPES, 'Place type', warnings)
    assessment.cuisineGroup = readTag(r.cuisineGroup, CUISINE_GROUPS, 'Cuisine group', warnings)
    assessment.priceBand = readTag(r.priceBand, PRICE_BANDS, 'Price band', warnings)
    const label = str(r.cuisineLabel)
    if (label) assessment.cuisineLabel = label

    const occ = (r.occasions && typeof r.occasions === 'object' ? r.occasions : {}) as Record<string, unknown>
    const values = Array.isArray(occ.values) ? occ.values.map(str) : []
    const valid = OCCASIONS.filter((o) => values.includes(o))
    const invalid = values.filter((v) => !(OCCASIONS as readonly string[]).includes(v))
    if (invalid.length) warnings.push(`Occasion(s) ${invalid.join(', ')} aren't in the locked vocabulary, so were dropped.`)
    // "Just me" must be confirmed (PRODUCT.md): the website itself has to mention it.
    if (valid.includes('just-me') && !confirmsSolo(websiteText)) {
      valid.splice(valid.indexOf('just-me'), 1)
      notes.push('Dropped "just me": the website never mentions walk-ins, solo diners or bar/counter seats.')
    }
    if (valid.length) assessment.occasions = { values: valid, confidence: clamp(occ.confidence), reason: str(occ.reason) }
    else if (verdict === 'pass') warnings.push('No valid occasions given.')

    // Bars use the cuisine "Bar" (PRODUCT.md).
    const type = assessment.placeType?.value
    if ((type === 'wine-bar' || type === 'cocktail-bar') && assessment.cuisineGroup?.value !== 'Bar') {
      warnings.push('Wine and cocktail bars use the cuisine "Bar"; corrected.')
      assessment.cuisineGroup = { value: 'Bar', confidence: assessment.placeType!.confidence, reason: 'Bars use "Bar".' }
    }
  }

  const description = str(r.shortDescription)
  for (const rule of BANNED) {
    if (rule.pattern.test(description)) warnings.push(`The description ${rule.why}: needs rewriting.`)
  }
  if (description.split(/\s+/).length > 45) warnings.push('The description is longer than asked (40 words).')
  if (description) assessment.shortDescription = description

  if (warnings.length) confidence = Math.min(confidence, 0.6)
  assessment.confidence = confidence
  warnings.push(...notes)
  return assessment
}
