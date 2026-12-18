import { describe, expect, it } from 'vitest'
import { bookingLabelFor, convertPicks, makeId, suggest, withFoundBookings } from './convert.ts'
import type { Place } from '../../src/data/types.ts'

// The real sheet's header row.
const HEADER = [
  'Name *',
  'Passes the rule? *',
  'Neighbourhood *',
  'Zone *',
  'Zone 2 (borderline only)',
  'Place type *',
  'Cuisine group',
  'Cuisine label',
  'Occasion 1 *',
  'Occasion 2',
  'Occasion 3',
  'Occasion 4',
  'Occasion 5',
  'Price band *',
  'Website *',
  'Booking link',
  'Button label *',
  'Own photo? *',
  'Your note (why you love it / why it fails) *',
  'Has Claude suggestions? (purple cells)',
  "Insider's pick? (your favourite)",
]

type RowValues = Partial<Record<(typeof HEADER)[number], string | null>>

// A valid "yes" row; tests override only the cells they care about.
function row(overrides: RowValues = {}) {
  const values: RowValues = {
    'Name *': 'The Test Room',
    'Passes the rule? *': 'yes',
    'Neighbourhood *': 'Soho',
    'Zone *': 'Central',
    'Place type *': 'restaurant',
    'Cuisine group': 'French',
    'Cuisine label': 'Bistro',
    'Occasion 1 *': 'date-night',
    'Price band *': '££',
    'Website *': 'https://example.com',
    'Button label *': 'Visit website',
    'Your note (why you love it / why it fails) *': 'Candles everywhere.',
    ...overrides,
  }
  return HEADER.map((title) => values[title] ?? null)
}

describe('makeId', () => {
  it('makes lowercase, dash-separated ids without accents or apostrophes', () => {
    expect(makeId('Andrew Edmunds')).toBe('andrew-edmunds')
    expect(makeId("Gordon's Wine Bar")).toBe('gordons-wine-bar')
    expect(makeId('51 Cave à Manger')).toBe('51-cave-a-manger')
    expect(makeId('Sager + Wilde')).toBe('sager-wilde')
    expect(makeId('Bread & Wine')).toBe('bread-and-wine')
  })
})

describe('bookingLabelFor', () => {
  it('uses the booking label only when there is a booking link', () => {
    expect(bookingLabelFor('https://book.example', 'https://example.com')).toBe('Book a table on their site')
    expect(bookingLabelFor(undefined, 'https://example.com')).toBe('Visit website')
    expect(bookingLabelFor(undefined, undefined)).toBeUndefined()
  })
})

describe('withFoundBookings', () => {
  const base = { name: 'Candle Room', placeType: 'wine-bar', zone: 'Central', neighbourhood: 'Soho', shortDescription: '', occasions: ['date-night'], priceBand: '££', websiteUrl: 'https://candle.example' } as unknown as Place
  const found = { 'candle-room': { url: 'https://www.sevenrooms.com/reservations/candle', foundOn: '2026-12-18', via: 'homepage' } }

  it('adds a found booking link where the sheet has none', () => {
    const [place] = withFoundBookings([{ ...base, id: 'candle-room', bookingLabel: 'Visit website' }], found)
    expect(place.bookingUrl).toBe('https://www.sevenrooms.com/reservations/candle')
    expect(place.bookingLabel).toBe('Book a table on their site')
  })

  it("never replaces a booking link the owner entered", () => {
    const own = { ...base, id: 'candle-room', bookingUrl: 'https://candle.example/book', bookingLabel: 'Book a table on their site' as const }
    expect(withFoundBookings([own], found)[0].bookingUrl).toBe('https://candle.example/book')
  })

  it('leaves places with nothing found as they are', () => {
    const other = { ...base, id: 'other', bookingLabel: 'Visit website' as const }
    expect(withFoundBookings([other], found)[0]).toBe(other)
  })
})

describe('suggest', () => {
  it('finds a value that differs only in case or spacing', () => {
    expect(suggest('wine bar', ['restaurant', 'wine-bar'])).toBe('wine-bar')
    expect(suggest('Restaurant', ['restaurant', 'wine-bar'])).toBe('restaurant')
    expect(suggest('bistro', ['restaurant', 'wine-bar'])).toBeUndefined()
  })
})

describe('convertPicks', () => {
  it('turns a valid row into a place and an answer-key entry', () => {
    const { places, answerKey, errors } = convertPicks([HEADER, row()])
    expect(errors).toEqual([])
    expect(places).toHaveLength(1)
    expect(places[0]).toMatchObject({
      id: 'the-test-room',
      source: 'insider',
      zone: 'Central',
      occasions: ['date-night'],
      shortDescription: 'Candles everywhere.',
      bookingLabel: 'Visit website',
    })
    expect(answerKey[0]).toMatchObject({ id: 'the-test-room', passesRule: true })
  })

  it('skips the example row and blank rows', () => {
    const example = row({ 'Name *': '(EXAMPLE) The Candle Room' })
    const blank = HEADER.map(() => null)
    const { places, answerKey } = convertPicks([HEADER, example, blank, row()])
    expect(places).toHaveLength(1)
    expect(answerKey).toHaveLength(1)
  })

  it('keeps "no" rows out of places but in the answer key', () => {
    const fails = row({ 'Name *': 'Bright Chain', 'Passes the rule? *': 'no', 'Price band *': null })
    const { places, answerKey, errors } = convertPicks([HEADER, row(), fails])
    expect(errors).toEqual([])
    expect(places.map((p) => p.name)).toEqual(['The Test Room'])
    expect(answerKey.map((e) => [e.name, e.passesRule])).toEqual([
      ['The Test Room', true],
      ['Bright Chain', false],
    ])
  })

  it('gathers occasions from all five columns, without duplicates, in the locked order', () => {
    const { places } = convertPicks([
      HEADER,
      row({ 'Occasion 1 *': 'just-me', 'Occasion 2': 'date-night', 'Occasion 3': 'just-me' }),
    ])
    expect(places[0].occasions).toEqual(['date-night', 'just-me'])
  })

  it('stores Zone 2 as alsoInZone, and ignores it when it repeats Zone', () => {
    const borderline = convertPicks([HEADER, row({ 'Zone 2 (borderline only)': 'North' })])
    expect(borderline.places[0]).toMatchObject({ zone: 'Central', alsoInZone: 'North' })

    const repeated = convertPicks([HEADER, row({ 'Zone 2 (borderline only)': 'Central' })])
    expect(repeated.places[0].alsoInZone).toBeUndefined()
    expect(repeated.warnings).toHaveLength(1)
  })

  it('rejects values outside the locked vocabulary, with the Excel row number and a hint', () => {
    const { places, errors } = convertPicks([HEADER, row({ 'Place type *': 'wine bar' })])
    expect(places).toEqual([])
    expect(errors).toEqual([
      { row: 2, name: 'The Test Room', message: "'wine bar' isn't a place type — did you mean 'wine-bar'?" },
    ])
  })

  it('rejects "yes" rows missing required fields', () => {
    const { errors } = convertPicks([
      HEADER,
      row({ 'Neighbourhood *': null, 'Price band *': null, 'Occasion 1 *': null, 'Website *': null }),
    ])
    expect(errors.map((e) => e.message)).toEqual([
      'Neighbourhood is missing.',
      'Price band is missing.',
      'Needs at least one occasion.',
      'Website is missing.',
    ])
  })

  it('rejects links that are not web addresses', () => {
    const { errors } = convertPicks([HEADER, row({ 'Booking link': 'www.example.com/book' })])
    expect(errors[0].message).toContain('should start with http')
  })

  it('rejects two rows that would get the same id', () => {
    const { errors } = convertPicks([HEADER, row(), row({ 'Name *': 'The test room' })])
    expect(errors[0]).toMatchObject({ row: 3, message: 'Same id ("the-test-room") as row 2. Names must be unique.' })
  })

  it('derives the button label from the links and warns when the sheet disagrees', () => {
    const { places, warnings } = convertPicks([
      HEADER,
      row({ 'Booking link': 'https://example.com/book', 'Button label *': 'Visit website' }),
    ])
    expect(places[0].bookingLabel).toBe('Book a table on their site')
    expect(warnings[0].message).toContain("doesn't match the links")
  })

  it('warns, but still converts, when the note is empty', () => {
    const { places, warnings } = convertPicks([
      HEADER,
      row({ 'Your note (why you love it / why it fails) *': null }),
    ])
    expect(places).toHaveLength(1)
    expect(warnings[0].message).toContain('No note yet')
  })

  it("marks only rows with \"Insider's pick?\" = yes as favourites (blank means no)", () => {
    const fav = row({ 'Name *': 'Favourite Room', "Insider's pick? (your favourite)": 'Yes' })
    const notFav = row({ 'Name *': 'Plain Room', "Insider's pick? (your favourite)": 'no' })
    const { places, errors } = convertPicks([HEADER, fav, notFav, row()])
    expect(errors).toEqual([])
    expect(places.map((p) => [p.name, p.favourite])).toEqual([
      ['Favourite Room', true],
      ['Plain Room', undefined],
      ['The Test Room', undefined],
    ])
  })

  it("rejects an \"Insider's pick?\" value that isn't yes or no", () => {
    const { errors } = convertPicks([HEADER, row({ "Insider's pick? (your favourite)": 'maybe' })])
    expect(errors[0].message).toContain("must be yes, no or blank")
  })

  it('ignores, with a warning, a favourite on a row that fails the rule', () => {
    const fails = row({
      'Passes the rule? *': 'no',
      "Insider's pick? (your favourite)": 'yes',
    })
    const { places, warnings } = convertPicks([HEADER, fails])
    expect(places).toEqual([])
    expect(warnings.map((w) => w.message)).toContain(
      "Marked as an Insider's pick but doesn't pass the rule, so it was ignored.",
    )
  })

  it('treats a sheet without the "Insider\'s pick?" column as having no favourites', () => {
    const header = HEADER.filter((h) => !h.startsWith("Insider's pick?"))
    const { places, errors } = convertPicks([header, row().slice(0, header.length)])
    expect(errors).toEqual([])
    expect(places[0].favourite).toBeUndefined()
  })

  it('reports a missing column instead of guessing', () => {
    const { errors } = convertPicks([HEADER.filter((h) => h !== 'Price band *'), row()])
    expect(errors[0].message).toBe('Can\'t find the "Price band" column.')
  })
})
