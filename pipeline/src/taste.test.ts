import { describe, expect, it } from 'vitest'
import type { Assessment } from './assess.ts'
import { needsReview } from './review.ts'
import { decidedRows, scoreCharacter, scoreFavourites, scoreTaste, type Decided } from './taste.ts'

const answer = (verdict: Assessment['verdict'], confidence: number, score?: number): Assessment => ({
  verdict,
  confidence,
  evidence: [],
  photoEvidence: [],
  warnings: [],
  ...(score !== undefined && { character: { score, reason: '', seen: true } }),
})

describe('needsReview', () => {
  it('shows every pass and confident unsures with enough character', () => {
    expect(needsReview(answer('pass', 0.9, 5))).toBe(true)
    expect(needsReview(answer('unsure', 0.7, 4))).toBe(true)
    expect(needsReview(answer('unsure', 0.7, 3))).toBe(false)
    expect(needsReview(answer('unsure', 0.5, 5))).toBe(false)
    expect(needsReview(answer('fail', 0.9, 5))).toBe(false)
  })

  it('shows unsures whose room the AI could not see, at any confidence', () => {
    expect(needsReview({ ...answer('unsure', 0.4), character: { score: 2, reason: '', seen: false } })).toBe(true)
  })

  it('still shows confident unsures from before the character score', () => {
    expect(needsReview(answer('unsure', 0.7))).toBe(true)
  })
})

describe('decidedRows', () => {
  it('reads decided rows by header, skipping undecided ones', () => {
    const sheet = [
      ['Your decision *', "Insider's pick? (your favourite)", 'Name *', 'Neighbourhood *', 'Pipeline key (leave as is)'],
      ['keep', null, 'Candle Room', 'Soho', 'node-1'],
      ['reject', null, 'Bright Pub', 'Morden', 'node-2'],
      [null, null, 'Not yet', 'Putney', 'node-3'],
      ['Keep but fix tags', 'yes', 'Cellar', 'Soho', 'node-4'],
    ]
    expect(decidedRows(sheet, 'review.xlsx')).toEqual([
      { key: 'node-1', name: 'Candle Room', neighbourhood: 'Soho', kept: true, sheet: 'review.xlsx' },
      { key: 'node-2', name: 'Bright Pub', neighbourhood: 'Morden', kept: false, sheet: 'review.xlsx' },
      { key: 'node-4', name: 'Cellar', neighbourhood: 'Soho', kept: true, sheet: 'review.xlsx' },
    ])
  })
})

describe('scoreTaste', () => {
  const decided: Decided[] = [
    { key: 'a', name: 'Kept & shown', neighbourhood: '', kept: true, sheet: '' },
    { key: 'b', name: 'Kept & hidden', neighbourhood: '', kept: true, sheet: '' },
    { key: 'c', name: 'Rejected & shown', neighbourhood: '', kept: false, sheet: '' },
    { key: 'd', name: 'Rejected & hidden', neighbourhood: '', kept: false, sheet: '' },
    { key: 'e', name: 'No answer', neighbourhood: '', kept: false, sheet: '' },
  ]
  const answers = new Map([
    ['a', answer('pass', 0.9, 5)],
    ['b', answer('fail', 0.9, 2)],
    ['c', answer('pass', 0.8, 4)],
    ['d', answer('unsure', 0.5, 3)],
  ])

  it('measures precision and recall against the owner\'s decisions', () => {
    const s = scoreTaste(decided, answers)
    expect(s.compared).toBe(4)
    expect(s.precision).toBe(0.5)
    expect(s.recall).toBe(0.5)
    expect(s.missed).toEqual(['Kept & hidden'])
    expect(s.stillShown).toEqual(['Rejected & shown'])
  })
})

describe('scoreFavourites', () => {
  it('counts favourites that would reach the sheet and names the hidden ones', () => {
    const favs = [
      { key: 'k1', name: 'Shown' },
      { key: 'k2', name: 'Hidden' },
      { key: 'k3', name: 'Not assessed' },
    ]
    const answers = new Map([
      ['k1', answer('pass', 0.9, 5)],
      ['k2', answer('unsure', 0.7, 3)],
    ])
    const s = scoreFavourites(favs, answers)
    expect(s).toMatchObject({ assessed: 2, shown: 1 })
    expect(s.hidden[0]).toMatch(/^Hidden \(unsure, character 3/)
  })
})

describe('scoreCharacter', () => {
  it("compares the AI's character scores with the owner's", () => {
    const decided: Decided[] = [
      { key: 'a', name: 'Same', neighbourhood: '', kept: true, sheet: '', ownerScore: 4 },
      { key: 'b', name: 'Close', neighbourhood: '', kept: true, sheet: '', ownerScore: 5 },
      { key: 'c', name: 'Too generous', neighbourhood: '', kept: false, sheet: '', ownerScore: 1 },
      { key: 'd', name: 'Not scored', neighbourhood: '', kept: true, sheet: '' },
    ]
    const answers = new Map([
      ['a', answer('pass', 0.9, 4)],
      ['b', answer('pass', 0.9, 4)],
      ['c', answer('pass', 0.9, 4)],
      ['d', answer('pass', 0.9, 4)],
    ])
    expect(scoreCharacter(decided, answers)).toEqual({ scored: 3, exact: 1, withinOne: 2, meanGap: 2 / 3, farApart: ['Too generous (1 → 4)'] })
  })

  it("reads the owner's score from the sheet, ignoring blanks", () => {
    const sheet = [
      ['Your decision *', 'Your character score (1–5)', 'Name *', 'Neighbourhood *', 'Pipeline key (leave as is)'],
      ['keep', 5, 'Bistro', 'Soho', 'node-1'],
      ['reject', null, 'Pub', 'Morden', 'node-2'],
    ]
    expect(decidedRows(sheet, 'r.xlsx').map((d) => d.ownerScore)).toEqual([5, undefined])
  })
})
