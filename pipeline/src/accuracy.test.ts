import { describe, expect, it } from 'vitest'
import { measure, suggestCutOff, type KeyEntry } from './accuracy.ts'
import type { Assessment } from './assess.ts'
import { renderReport } from './report.ts'

const key = (id: string, overrides: Partial<KeyEntry> = {}): KeyEntry => ({
  id,
  name: id,
  passesRule: true,
  placeType: 'restaurant',
  cuisineGroup: 'French',
  priceBand: '££',
  occasions: ['date-night', 'friends-night-out'],
  ...overrides,
})

const ai = (overrides: Partial<Assessment> = {}): Assessment => ({
  verdict: 'pass',
  confidence: 0.95,
  evidence: ['candlelit'],
  photoEvidence: [],
  placeType: { value: 'restaurant', confidence: 0.9, reason: '' },
  cuisineGroup: { value: 'French', confidence: 0.9, reason: '' },
  priceBand: { value: '££', confidence: 0.7, reason: '' },
  occasions: { values: ['date-night', 'friends-night-out'], confidence: 0.8, reason: '' },
  warnings: [],
  ...overrides,
})

describe('measure', () => {
  const answerKey = [
    key('a'),
    key('b', { priceBand: '£££', occasions: ['date-night', 'friends-night-out', 'family'] }),
    key('c'),
    key('no-1', { passesRule: false }),
    key('no-2', { passesRule: false }),
    key('untested'),
  ]
  const answers = new Map<string, Assessment>([
    ['a', ai()],
    ['b', ai({ priceBand: { value: '££', confidence: 0.6, reason: '' } })],
    ['c', ai({ verdict: 'unsure', confidence: 0.5 })],
    ['no-1', ai({ verdict: 'fail', confidence: 0.9 })],
    ['no-2', ai({ verdict: 'pass', confidence: 0.8 })],
  ])
  const result = measure(answerKey, answers)

  it('counts verdicts against the owner, and lists untested places', () => {
    expect(result.tested).toBe(5)
    expect(result.untested).toEqual(['untested'])
    expect(result.verdicts.yes).toEqual({ pass: 2, unsure: 1, fail: 0 })
    expect(result.verdicts.no).toEqual({ pass: 1, unsure: 0, fail: 1 })
  })

  it('scores tags on places the owner passed and the AI did not reject', () => {
    expect(result.tags.compared).toBe(3)
    expect(result.tags.placeType).toBe(3)
    expect(result.tags.priceExact).toBe(2)
    expect(result.tags.priceWithinOne).toBe(3)
    expect(result.tags.occasionSetsExact).toBe(2)
    expect(result.tags.occasions.family).toMatchObject({ ownerCount: 1, aiCount: 0, recall: 0 })
    expect(result.tags.occasions['date-night']).toMatchObject({ precision: 1, recall: 1 })
  })

  it('lists every disagreement', () => {
    const fields = result.disagreements.map((d) => `${d.name}:${d.field}`)
    expect(fields).toEqual(expect.arrayContaining(['c:verdict', 'no-2:verdict', 'b:price', 'b:occasions']))
    expect(fields).not.toContain('a:price')
  })
})

describe('suggestCutOff', () => {
  it('picks the lowest confidence that lets no "no" place through', () => {
    const pairs = [
      { key: key('a'), ai: ai({ confidence: 0.95 }) },
      { key: key('b'), ai: ai({ confidence: 0.85 }) },
      { key: key('no', { passesRule: false }), ai: ai({ confidence: 0.8 }) },
    ]
    expect(suggestCutOff(pairs)).toEqual({ threshold: 0.85, autoShareOfYes: 1, falseAccepts: 0 })
  })

  it('says nothing is safe when even full confidence lets a "no" through', () => {
    const pairs = [{ key: key('no', { passesRule: false }), ai: ai({ confidence: 1 }) }]
    expect(suggestCutOff(pairs).threshold).toBeGreaterThan(1)
  })
})

describe('renderReport', () => {
  it('writes a readable report with every section', () => {
    const report = renderReport(measure([key('a')], new Map([['a', ai()]])), 'gemini-test', '2026-11-27')
    expect(report).toContain('# Accuracy report')
    expect(report).toContain('gemini-test')
    expect(report).toContain('## Confidence cut-off')
    expect(report).toContain('| Date night |')
    expect(report).not.toContain('## Then and now')
  })

  it('adds the then-and-now comparison when earlier runs exist', () => {
    const a = measure([key('a')], new Map([['a', ai()]]))
    const report = renderReport(a, 'gemini-test', '2026-11-27', [
      { label: 'Text only', accuracy: a },
      { label: 'Text + photos', accuracy: a },
    ])
    expect(report).toContain('## Then and now')
    expect(report).toContain('| | Text only | Text + photos |')
    expect(report).toContain('| Places tested | 1 | 1 |')
  })
})
