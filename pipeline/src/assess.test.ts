import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { ANSWER_SCHEMA, buildInstructions, buildMessage, checkAnswer, confirmsSolo } from './assess.ts'
import { PROMPT_FILE } from './config.ts'

const SITE = 'Candle Room. An intimate, candlelit wine bar in Soho. Small plates and natural wine. Walk-ins welcome at the bar.'

const goodAnswer = {
  verdict: 'pass',
  confidence: 0.9,
  evidence: ['An intimate, candlelit wine bar'],
  placeType: { value: 'wine-bar', confidence: 0.9, reason: 'Says wine bar.' },
  cuisineGroup: { value: 'Bar', confidence: 0.9, reason: 'Bars use Bar.' },
  cuisineLabel: 'Wine bar plates',
  priceBand: { value: '££', confidence: 0.6, reason: 'Small plates.' },
  occasions: { values: ['date-night', 'just-me', 'friends-night-out'], confidence: 0.8, reason: 'Walk-ins at the bar.' },
  shortDescription: 'A tiny candlelit room for a glass of something natural with someone you like.',
}

describe('buildInstructions', () => {
  const instructions = buildInstructions(readFileSync(PROMPT_FILE, 'utf8'))

  it('fills in the locked vocabulary and drops the editing notes', () => {
    expect(instructions).toContain('"wine-bar"')
    expect(instructions).toContain('"Small plates & snacks"')
    expect(instructions).toContain('"just-me"')
    expect(instructions).not.toContain('{{')
    expect(instructions).not.toContain('Edit freely')
  })
})

describe('buildMessage', () => {
  it("includes the place's facts and website text, but never the owner's tags", () => {
    const message = buildMessage(
      { name: 'Candle Room', neighbourhood: 'Soho', osmType: 'bar', osmCuisine: 'wine' },
      [{ url: 'https://candle.example', title: 'Candle Room', text: SITE }],
      15_000,
    )
    expect(message).toContain('Name: Candle Room')
    expect(message).toContain('Area: Soho, London')
    expect(message).toContain('candlelit wine bar')
    expect(message).not.toMatch(/occasion|price band/i)
  })

  it('says how many photos are attached', () => {
    const page = [{ url: 'https://x.example', title: 'X', text: 'hello' }]
    expect(buildMessage({ name: 'X' }, page, 1000, 3)).toContain('3 photo(s) from the venue')
    expect(buildMessage({ name: 'X' }, page, 1000)).toContain('No photos are available')
  })

  it('stops adding website text at the limit', () => {
    const pages = [1, 2, 3].map((n) => ({ url: `https://x.example/${n}`, title: `P${n}`, text: 'a'.repeat(100) }))
    const message = buildMessage({ name: 'X' }, pages, 150)
    expect(message).toContain('/1')
    expect(message).toContain('/2')
    expect(message).not.toContain('/3')
  })
})

describe('ANSWER_SCHEMA', () => {
  it('only allows locked values', () => {
    const props = ANSWER_SCHEMA.properties
    expect(props.placeType.properties.value.enum).toEqual(['restaurant', 'wine-bar', 'cocktail-bar', 'pub'])
    expect(props.occasions.properties.values.items.enum).toHaveLength(5)
  })
})

describe('checkAnswer', () => {
  it('accepts a good answer, keeping occasions in the locked order', () => {
    const a = checkAnswer(goodAnswer, SITE)
    expect(a.warnings).toEqual([])
    expect(a).toMatchObject({ verdict: 'pass', confidence: 0.9, placeType: { value: 'wine-bar' }, priceBand: { value: '££' } })
    expect(a.occasions?.values).toEqual(['date-night', 'friends-night-out', 'just-me'])
  })

  it('drops quotes that are not really on the website', () => {
    const a = checkAnswer({ ...goodAnswer, evidence: ['An intimate, candlelit wine bar', 'Romantic rooftop views'] }, SITE)
    expect(a.evidence).toEqual(['An intimate, candlelit wine bar'])
    expect(a.warnings[0]).toContain("weren't found")
    expect(a.confidence).toBeLessThanOrEqual(0.6)
  })

  it('matches quotes despite curly quotes, case and spacing', () => {
    const site = 'We’re   a  CANDLELIT room.'
    expect(checkAnswer({ ...goodAnswer, evidence: ["we're a candlelit room"] }, site).evidence).toHaveLength(1)
  })

  it('turns a "pass" with no real evidence into "unsure"', () => {
    const a = checkAnswer({ ...goodAnswer, evidence: ['Made-up quote'] }, SITE)
    expect(a.verdict).toBe('unsure')
    expect(a.confidence).toBeLessThanOrEqual(0.4)
  })

  it('accepts a "pass" backed by photos alone, when photos were sent', () => {
    const answer = { ...goodAnswer, evidence: [], photoEvidence: ['photo 1: candles on every table'] }
    const withPhotos = checkAnswer(answer, SITE, 3)
    expect(withPhotos.verdict).toBe('pass')
    expect(withPhotos.photoEvidence).toEqual(['photo 1: candles on every table'])
    const withoutPhotos = checkAnswer(answer, SITE, 0)
    expect(withoutPhotos.verdict).toBe('unsure')
    expect(withoutPhotos.photoEvidence).toEqual([])
  })

  it('drops values outside the locked vocabulary', () => {
    const a = checkAnswer({ ...goodAnswer, placeType: { value: 'Wine Bar', confidence: 1, reason: '' }, occasions: { values: ['date-night', 'brunch'], confidence: 1, reason: '' } }, SITE)
    expect(a.placeType).toBeUndefined()
    expect(a.occasions?.values).toEqual(['date-night'])
    expect(a.warnings.join(' ')).toMatch(/Place type "Wine Bar"/)
    expect(a.warnings.join(' ')).toMatch(/brunch/)
  })

  it('keeps "just me" only when the website confirms it, without lowering confidence', () => {
    const quiet = 'An intimate, candlelit wine bar in Soho. Small plates and natural wine.'
    const a = checkAnswer(goodAnswer, quiet)
    expect(a.occasions?.values).toEqual(['date-night', 'friends-night-out'])
    expect(a.warnings[0]).toContain('Dropped "just me"')
    expect(a.confidence).toBe(0.9)
    expect(checkAnswer(goodAnswer, `${quiet} Grab a seat at the counter.`).occasions?.values).toContain('just-me')
  })

  it('does not read refused walk-ins or unrelated words as confirming "just me"', () => {
    const no = [
      'We do not accept walk-ins.',
      "Sorry, we can't take walk-ins on Fridays.",
      'Walk-ins are not accepted at this time.',
      'Bookings essential. No walk-ins.',
      'Order at the counter service window.',
      'A solo guitarist plays on Sundays.',
      'Make the evening your own.',
      'Each restaurant has its own walk-in wine cellar.',
      'No bookings via email or Instagram DM.',
    ]
    for (const text of no) expect(confirmsSolo(text), text).toBe(false)
    const yes = [
      'Walk-ins welcome at the bar.',
      "We don't take bookings, walk-ins only.",
      'NO RESERVATIONS in the evenings.',
      'Grab a seat at the counter.',
      'Twelve counter seats around the open kitchen.',
      'Perfect for solo diners.',
      'We hold back a few tables. We don\'t take large groups. Walk-ins always welcome.',
    ]
    for (const text of yes) expect(confirmsSolo(text), text).toBe(true)
  })

  it('corrects bars to the cuisine "Bar"', () => {
    const a = checkAnswer({ ...goodAnswer, cuisineGroup: { value: 'Italian & pizza', confidence: 0.8, reason: '' } }, SITE)
    expect(a.cuisineGroup?.value).toBe('Bar')
  })

  it('flags descriptions with prices, hours, dietary claims, availability or hype', () => {
    const flagged = (shortDescription: string) => checkAnswer({ ...goodAnswer, shortDescription }, SITE).warnings
    expect(flagged('Dinner for about £40 a head.')[0]).toContain('price')
    expect(flagged('Open until 11pm most nights.')[0]).toContain('opening hours')
    expect(flagged('Lots of vegan dishes.')[0]).toContain('dietary')
    expect(flagged('Book now for Friday.')[0]).toContain('availability')
    expect(flagged('A hidden gem in Soho.')[0]).toContain('hype')
  })

  it('handles nonsense safely', () => {
    const a = checkAnswer('not an object', SITE)
    expect(a.verdict).toBe('unsure')
    expect(a.confidence).toBe(0)
    expect(checkAnswer({ verdict: 'maybe', confidence: 7, evidence: [] }, SITE).confidence).toBeLessThanOrEqual(0.6)
  })

  it('keeps no tags for a "fail", only the reason', () => {
    const a = checkAnswer({ ...goodAnswer, verdict: 'fail', evidence: [], shortDescription: 'Bright and canteen-like.' }, SITE)
    expect(a.placeType).toBeUndefined()
    expect(a.shortDescription).toBe('Bright and canteen-like.')
  })
})

describe('checkAnswer: character (the owner\'s taste)', () => {
  it('keeps a pass when the room has enough character', () => {
    const a = checkAnswer({ ...goodAnswer, character: { score: 4, reason: 'Victorian decor kept intact.' } }, SITE)
    expect(a.verdict).toBe('pass')
    expect(a.character).toEqual({ score: 4, reason: 'Victorian decor kept intact.', seen: true })
  })

  it('turns a pass with too little character into a weak unsure', () => {
    const a = checkAnswer({ ...goodAnswer, character: { score: 3, reason: 'A nice gastropub.' } }, SITE)
    expect(a.verdict).toBe('unsure')
    expect(a.confidence).toBeLessThanOrEqual(0.5)
    expect(a.warnings.join(' ')).toMatch(/Character 3\/5/)
  })

  it("doesn't mark down a pass when the AI couldn't see the room", () => {
    const a = checkAnswer({ ...goodAnswer, character: { seen: false, score: 2, reason: 'Only logos.' } }, SITE)
    expect(a.verdict).toBe('pass')
  })

  it('keeps scores between 1 and 5', () => {
    expect(checkAnswer({ ...goodAnswer, character: { score: 9, reason: '' } }, SITE).character?.score).toBe(5)
  })

  it('asks the AI for the character score first', () => {
    expect(Object.keys(ANSWER_SCHEMA.properties)[0]).toBe('character')
    expect(ANSWER_SCHEMA.required).toContain('character')
  })
})
