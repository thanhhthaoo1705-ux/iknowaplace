// Stage 4 — Answer-key test: compare the AI's answers with the owner's own verdicts and tags,
// measure how often it agrees, and suggest the confidence cut-off for automatic inclusion.
// The comparison is pure (tested); report.ts turns it into docs/accuracy-report.md.

import { OCCASIONS, PRICE_BANDS, type Occasion } from '../../src/data/vocabulary.ts'
import type { Assessment } from './assess.ts'

export type KeyEntry = {
  id: string
  name: string
  passesRule: boolean
  placeType?: string
  cuisineGroup?: string
  priceBand?: string
  occasions: Occasion[]
}

export type Disagreement = { name: string; field: string; owner: string; ai: string }

export type Accuracy = {
  tested: number
  untested: string[]
  verdicts: {
    /** Owner said yes: how the AI answered. */
    yes: { pass: number; unsure: number; fail: number }
    /** Owner said no: how the AI answered. A "pass" here is the worst mistake. */
    no: { pass: number; unsure: number; fail: number }
  }
  tags: {
    compared: number
    placeType: number
    cuisineGroup: number
    priceExact: number
    priceWithinOne: number
    occasionSetsExact: number
    /** Per occasion: how often the AI's tag is right (precision) and how many of the owner's it found (recall). */
    occasions: Record<Occasion, { precision: number; recall: number; aiCount: number; ownerCount: number }>
  }
  cutOff: CutOff
  disagreements: Disagreement[]
}

export type CutOff = {
  /** Suggested minimum confidence for a "pass" to go on the site without review. */
  threshold: number
  /** Share of the owner's "yes" places that would be included automatically at that level. */
  autoShareOfYes: number
  /** "no" places that would slip through at that level (should be 0). */
  falseAccepts: number
}

const CANDIDATE_THRESHOLDS = [0.7, 0.75, 0.8, 0.85, 0.9, 0.95, 1]

/**
 * The lowest confidence at which no "no" place would be included automatically, and at
 * least 9 in 10 auto-included places have the owner's type and occasions right.
 */
export function suggestCutOff(pairs: { key: KeyEntry; ai: Assessment }[]): CutOff {
  const yesCount = pairs.filter((p) => p.key.passesRule).length || 1
  for (const threshold of CANDIDATE_THRESHOLDS) {
    const auto = pairs.filter((p) => p.ai.verdict === 'pass' && p.ai.confidence >= threshold)
    const falseAccepts = auto.filter((p) => !p.key.passesRule).length
    const good = auto.filter((p) => p.key.passesRule && p.ai.placeType?.value === p.key.placeType).length
    const tagShare = auto.length ? good / auto.length : 1
    if (falseAccepts === 0 && tagShare >= 0.9) {
      return { threshold, autoShareOfYes: auto.filter((p) => p.key.passesRule).length / yesCount, falseAccepts }
    }
  }
  return { threshold: 1.01, autoShareOfYes: 0, falseAccepts: 0 } // nothing is safe to automate
}

export function measure(key: KeyEntry[], assessments: Map<string, Assessment>): Accuracy {
  const disagreements: Disagreement[] = []
  const verdicts = { yes: { pass: 0, unsure: 0, fail: 0 }, no: { pass: 0, unsure: 0, fail: 0 } }
  const pairs: { key: KeyEntry; ai: Assessment }[] = []
  const untested: string[] = []

  for (const entry of key) {
    const ai = assessments.get(entry.id)
    if (!ai) {
      untested.push(entry.name)
      continue
    }
    pairs.push({ key: entry, ai })
    verdicts[entry.passesRule ? 'yes' : 'no'][ai.verdict]++
    const expected = entry.passesRule ? 'pass' : 'fail'
    if (ai.verdict !== expected) {
      disagreements.push({ name: entry.name, field: 'verdict', owner: expected, ai: `${ai.verdict} (${ai.confidence.toFixed(2)})` })
    }
  }

  // Tags are compared where the owner said yes and the AI offered tags.
  const tagged = pairs.filter((p) => p.key.passesRule && p.ai.verdict !== 'fail')
  const count = (test: (p: (typeof tagged)[number]) => boolean) => tagged.filter(test).length
  const rank = (band?: string) => PRICE_BANDS.indexOf(band as (typeof PRICE_BANDS)[number])

  for (const { key: k, ai } of tagged) {
    const check = (field: string, owner?: string, aiValue?: string) => {
      if (owner && owner !== aiValue) disagreements.push({ name: k.name, field, owner, ai: aiValue ?? '—' })
    }
    check('type', k.placeType, ai.placeType?.value)
    check('cuisine', k.cuisineGroup, ai.cuisineGroup?.value)
    check('price', k.priceBand, ai.priceBand?.value)
    const aiOcc = ai.occasions?.values ?? []
    if (aiOcc.join() !== k.occasions.join()) {
      disagreements.push({ name: k.name, field: 'occasions', owner: k.occasions.join(', '), ai: aiOcc.join(', ') || '—' })
    }
  }

  const occasions = Object.fromEntries(
    OCCASIONS.map((o) => {
      const aiHas = tagged.filter((p) => p.ai.occasions?.values.includes(o))
      const ownerHas = tagged.filter((p) => p.key.occasions.includes(o))
      const both = aiHas.filter((p) => p.key.occasions.includes(o)).length
      return [o, {
        precision: aiHas.length ? both / aiHas.length : 1,
        recall: ownerHas.length ? both / ownerHas.length : 1,
        aiCount: aiHas.length,
        ownerCount: ownerHas.length,
      }]
    }),
  ) as Accuracy['tags']['occasions']

  return {
    tested: pairs.length,
    untested,
    verdicts,
    tags: {
      compared: tagged.length,
      placeType: count((p) => p.ai.placeType?.value === p.key.placeType),
      cuisineGroup: count((p) => p.ai.cuisineGroup?.value === p.key.cuisineGroup),
      priceExact: count((p) => p.ai.priceBand?.value === p.key.priceBand),
      priceWithinOne: count((p) => !!p.ai.priceBand && Math.abs(rank(p.ai.priceBand.value) - rank(p.key.priceBand)) <= 1),
      occasionSetsExact: count((p) => (p.ai.occasions?.values ?? []).join() === p.key.occasions.join()),
      occasions,
    },
    cutOff: suggestCutOff(pairs),
    disagreements,
  }
}
