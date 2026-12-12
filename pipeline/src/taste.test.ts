import { describe, expect, it } from 'vitest'
import type { Assessment } from './assess.ts'
import { needsReview } from './review.ts'
import { decidedRows, scoreTaste, type Decided } from './taste.ts'

const answer = (verdict: Assessment['verdict'], confidence: number, score?: number): Assessment => ({
  verdict,
  confidence,
  evidence: [],
  photoEvidence: [],
  warnings: [],
  ...(score !== undefined && { character: { score, reason: '' } }),
})

describe('needsReview', () => {
  it('shows every pass and confident unsures with enough character', () => {
    expect(needsReview(answer('pass', 0.9, 5))).toBe(true)
    expect(needsReview(answer('unsure', 0.7, 4))).toBe(true)
    expect(needsReview(answer('unsure', 0.7, 3))).toBe(false)
    expect(needsReview(answer('unsure', 0.5, 5))).toBe(false)
    expect(needsReview(answer('fail', 0.9, 5))).toBe(false)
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
