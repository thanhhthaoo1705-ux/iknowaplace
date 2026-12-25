import { describe, expect, it } from 'vitest'
import type { Assessment } from './assess.ts'
import { mergeReview, mergeReviews } from './merge.ts'
import { REVIEW_COLUMNS, RUN_STATS_FILE, groupProblems, runStatsFile, selectForReview, selectOnly, sortReviewSheets, statsFileFor, thinSpotsFilled, toReviewRow, type Item, type ReviewRow } from './review.ts'
import { renderRunReport, type RunStats } from './run-report.ts'

const assessment = (overrides: Partial<Assessment> = {}): Assessment => ({
  verdict: 'pass',
  confidence: 0.9,
  evidence: ['candlelit and cosy'],
  photoEvidence: ['photo 1: candles on every table'],
  placeType: { value: 'wine-bar', confidence: 0.9, reason: 'Says wine bar.' },
  cuisineGroup: { value: 'Bar', confidence: 0.9, reason: '' },
  cuisineLabel: 'Wine bar plates',
  priceBand: { value: '££', confidence: 0.6, reason: 'Small plates.' },
  occasions: { values: ['date-night', 'friends-night-out'], confidence: 0.8, reason: 'Small room.' },
  shortDescription: 'A tiny candlelit room for a glass of something natural.',
  warnings: [],
  ...overrides,
})

const item = (name: string, overrides: Partial<Assessment> = {}, booking?: Item['evidence']['booking']): Item => ({
  key: `node-${name.length}${name.charCodeAt(0)}`,
  candidate: { osmId: `node/${name.length}${name.charCodeAt(0)}`, name, neighbourhood: 'Hackney', zone: 'East' },
  assessment: assessment(overrides),
  evidence: { version: 2, key: '', name, website: `https://${name.toLowerCase().replace(/\W/g, '')}.example/`, gatheredOn: '', pages: [], photos: [], booking },
})

describe('thin spots in the review sheet', () => {
  const thin = [{ zone: 'East' as const, occasion: 'just-me' as const }]
  const solo = item('Solo bar', { confidence: 0.6, occasions: { values: ['date-night', 'just-me'], confidence: 0.8, reason: '' } })
  const plain = item('Strong pair', { confidence: 0.95 })

  it('names the thin cells a place would fill', () => {
    expect(thinSpotsFilled(solo, thin)).toEqual(['Just me in East'])
    expect(thinSpotsFilled(plain, thin)).toEqual([])
    expect(toReviewRow(solo, false, thin).thinSpot).toBe('Just me in East')
  })

  it('puts places that fill a thin spot first', () => {
    expect(selectForReview([plain, solo], 0, 'review', thin).review.map((i) => i.candidate.name)).toEqual(['Solo bar', 'Strong pair'])
  })
})

describe('selectForReview', () => {
  const items = [
    item('Low unsure', { verdict: 'unsure', confidence: 0.5 }),
    item('Strong pass', { confidence: 0.95 }),
    item('High unsure', { verdict: 'unsure', confidence: 0.6 }),
    item('Weak pass', { confidence: 0.7 }),
    item('Fail A', { verdict: 'fail', confidence: 0.9 }),
    item('Fail B', { verdict: 'fail', confidence: 0.9 }),
  ]

  it('reviews every pass and every unsure at the cut-off or above, strongest first', () => {
    const { review } = selectForReview(items, 0)
    expect(review.map((i) => i.candidate.name)).toEqual(['Strong pass', 'Weak pass', 'High unsure'])
  })

  it('picks spot checks from the left-out places, the same ones every time', () => {
    const a = selectForReview(items, 2)
    const b = selectForReview(items, 2)
    expect(a.spot).toHaveLength(2)
    expect(a.spot.map((i) => i.candidate.name)).toEqual(b.spot.map((i) => i.candidate.name))
    expect(a.spot.every((i) => ['Low unsure', 'Fail A', 'Fail B'].includes(i.candidate.name))).toBe(true)
    expect(a.leftOut).toHaveLength(1)
  })
})

describe('toReviewRow', () => {
  it('fills in the suggested tags, evidence and a platform booking link', () => {
    const row = toReviewRow(item('Candle Room', {}, { url: 'https://www.opentable.co.uk/r/candle', kind: 'platform' }))
    expect(row).toMatchObject({
      decision: '',
      name: 'Candle Room',
      placeType: 'wine-bar',
      occasion1: 'date-night',
      occasion2: 'friends-night-out',
      occasion3: '',
      booking: 'https://www.opentable.co.uk/r/candle',
      bookingToCheck: '',
      confidence: '0.90',
      quotes: '“candlelit and cosy”',
    })
  })

  it("puts the venue's own booking page aside for the owner to check", () => {
    const row = toReviewRow(item('Candle Room', {}, { url: 'https://candleroom.example/book', kind: 'own-page' }))
    expect(row.booking).toBe('')
    expect(row.bookingToCheck).toBe('https://candleroom.example/book')
  })

  it("doesn't offer a fail's reason as the site's description, and marks spot checks", () => {
    const row = toReviewRow(item('Sports Bar', { verdict: 'fail', shortDescription: 'Bright and loud.' }), true)
    expect(row.note).toBe('')
    expect(row.spotCheck).toBe('spot check')
  })
})

describe('groupProblems', () => {
  it('turns error messages into a few plain reasons', () => {
    expect(
      groupProblems(['homepage: robots.txt asks us not to read this page', 'homepage: HTTP 403', 'homepage: HTTP 404', 'homepage: robots.txt asks…']),
    ).toEqual([
      { reason: 'The website asks robots not to visit', count: 2 },
      { reason: 'The website refused the visit', count: 1 },
      { reason: 'The website address no longer works', count: 1 },
    ])
  })
})

// ---------- Merge ----------

const toSheet = (rows: Partial<ReviewRow>[]) => {
  const keys = REVIEW_COLUMNS.map((c) => c.key)
  return [REVIEW_COLUMNS.map((c) => c.header), ...rows.map((r) => keys.map((k) => r[k] ?? null))]
}
const row = (name: string, decision: string, overrides: Partial<ReviewRow> = {}): ReviewRow => ({
  ...toReviewRow(item(name)),
  decision,
  ...overrides,
})

describe('review sheets per round', () => {
  it('lists round 1 first, then dated rounds in order, ignoring other files', () => {
    expect(sortReviewSheets(['review-2026-12-03.xlsx', 'notes.md', 'review.xlsx', 'review-2027-01-05.xlsx', '~$review.xlsx'])).toEqual([
      'review.xlsx',
      'review-2026-12-03.xlsx',
      'review-2027-01-05.xlsx',
    ])
  })

  it('finds the run stats that belong to each sheet', () => {
    expect(statsFileFor('/x/pipeline/reviews/review.xlsx')).toBe(RUN_STATS_FILE)
    expect(statsFileFor('/x/pipeline/reviews/review-2026-12-03.xlsx')).toBe(runStatsFile('2026-12-03'))
  })
})

describe('mergeReviews (every round)', () => {
  it('adds the places of every sheet, keeping earlier rounds untouched', () => {
    const round1 = toSheet([row('Candle Room', 'keep', { favourite: 'yes' })])
    const round2 = toSheet([row('New Room', 'keep'), row('Skipped Room', 'reject')])
    const { places, errors, results } = mergeReviews(
      [{ name: 'review.xlsx', data: round1 }, { name: 'review-2026-12-03.xlsx', data: round2 }],
      new Set(),
      '2026-12-03',
    )
    expect(errors).toEqual([])
    expect(places.map((p) => [p.name, p.favourite])).toEqual([['Candle Room', true], ['New Room', undefined]])
    expect(results.map((r) => [r.name, r.outcome.kept, r.outcome.rejected])).toEqual([
      ['review.xlsx', 1, 0],
      ['review-2026-12-03.xlsx', 1, 1],
    ])
  })

  it('refuses a place kept in an earlier sheet, naming the sheet', () => {
    const sheet = toSheet([row('Candle Room', 'keep')])
    const { errors } = mergeReviews(
      [{ name: 'review.xlsx', data: sheet }, { name: 'review-2026-12-03.xlsx', data: sheet }],
      new Set(),
      '2026-12-03',
    )
    expect(errors).toHaveLength(1)
    expect(errors[0].message).toContain('[review-2026-12-03.xlsx] Already kept in an earlier review sheet')
  })
})

describe('mergeReview', () => {
  it('adds only kept rows, as AI-recommended places with their evidence', () => {
    const sheet = toSheet([
      row('Candle Room', 'keep', { booking: 'https://www.opentable.co.uk/r/candle' }),
      row('Fixed Place', 'keep but fix tags', { placeType: 'pub', cuisineGroup: 'British & Irish', priceBand: '£££' }),
      row('Rejected Place', 'reject'),
      row('Undecided Place', ''),
    ])
    const { places, errors, outcome } = mergeReview(sheet, new Set(), '2026-11-28')
    expect(errors).toEqual([])
    expect(places.map((p) => p.name)).toEqual(['Candle Room', 'Fixed Place'])
    expect(places[0]).toMatchObject({
      id: 'candle-room',
      source: 'ai',
      zone: 'East',
      occasions: ['date-night', 'friends-night-out'],
      bookingLabel: 'Book a table on their site',
      aiConfidence: 0.9,
      addedOn: '2026-11-28',
    })
    expect(places[0].aiEvidence).toContain('photo 1: candles')
    expect(places[0].osmId).toMatch(/^node\//)
    expect(places[1]).toMatchObject({ placeType: 'pub', priceBand: '£££', bookingLabel: 'Visit website' })
    expect(outcome).toMatchObject({ kept: 1, keptWithFixes: 1, rejected: 1, undecided: 1 })
  })

  it("marks a kept place as a favourite when \"Insider's pick?\" is yes", () => {
    const sheet = toSheet([row('Loved Room', 'keep', { favourite: 'yes' }), row('Plain Room', 'keep')])
    const { places, errors } = mergeReview(sheet, new Set(), '2026-11-28')
    expect(errors).toEqual([])
    expect(places.map((p) => [p.name, p.source, p.favourite])).toEqual([
      ['Loved Room', 'ai', true],
      ['Plain Room', 'ai', undefined],
    ])
  })

  it('writes nothing when a kept row breaks a rule, naming the Excel row', () => {
    const sheet = toSheet([row('Good', 'keep'), row('Bad Type', 'keep', { placeType: 'wine bar' })])
    const { places, errors } = mergeReview(sheet, new Set(), '2026-11-28')
    expect(places).toEqual([])
    expect(errors[0]).toMatchObject({ row: 3, name: 'Bad Type' })
    expect(errors[0].message).toContain("did you mean 'wine-bar'")
  })

  it('refuses unknown decisions and places that are already Insider picks', () => {
    const sheet = toSheet([row('Andrew Edmunds', 'keep'), row('Maybe Place', 'maybe')])
    const { errors } = mergeReview(sheet, new Set(['andrew-edmunds']), '2026-11-28')
    expect(errors.map((e) => e.name)).toEqual(['Andrew Edmunds', 'Maybe Place'])
  })

  it('counts spot checks the owner kept', () => {
    const sheet = toSheet([row('Spotted', 'keep', { spotCheck: 'spot check' }), row('Spot No', 'reject', { spotCheck: 'spot check' })])
    expect(mergeReview(sheet, new Set(), '2026-11-28').outcome).toMatchObject({ spotChecksDecided: 2, spotChecksKept: ['Spotted'] })
  })
})

describe('renderRunReport', () => {
  const stats: RunStats = {
    date: '2026-11-28',
    model: 'gemini-test',
    shortlisted: 10,
    read: 8,
    withPhotos: 6,
    notRead: [{ reason: 'The website asks robots not to visit', count: 2 }],
    verdicts: { pass: 3, unsureHigh: 1, unsureLow: 1, fail: 3 },
    unsureCutOff: 0.6,
    toReview: 4,
    spotChecks: 1,
    tokens: 12_000,
    leftOut: [{ name: 'Sports Bar', neighbourhood: 'Soho', verdict: 'fail', confidence: 0.9, reason: 'Bright | loud.' }],
  }

  it('says the review is pending until the merge', () => {
    const report = renderRunReport(stats)
    expect(report).toContain('# Pipeline run: 2026-11-28')
    expect(report).toContain('Waiting for the owner')
    expect(report).toContain('| Sports Bar | Soho | fail | 0.90 | Bright / loud. |')
  })

  it("adds the owner's decisions after the merge", () => {
    const report = renderRunReport({
      ...stats,
      outcome: { kept: 2, keptWithFixes: 1, rejected: 1, undecided: 0, spotChecksKept: [], spotChecksDecided: 1 },
    })
    expect(report).toContain('Added to the site: 3 AI-recommended places')
    expect(report).not.toContain('Waiting for the owner')
  })
})

describe('selectOnly', () => {
  it('keeps only the listed places, in the order given, with no spot checks', () => {
    const items = [item('A'), item('B'), item('C')]
    const { review, spot, leftOut } = selectOnly(items, [items[2].key, items[0].key])
    expect(review.map((i) => i.candidate.name)).toEqual(['C', 'A'])
    expect(spot).toEqual([])
    expect(leftOut.map((i) => i.candidate.name)).toEqual(['B'])
  })

  it('refuses a key that was never assessed', () => {
    expect(() => selectOnly([item('A')], ['node-999'])).toThrow(/node-999/)
  })
})
