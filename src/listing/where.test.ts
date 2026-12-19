import { describe, expect, it } from 'vitest'
import { places as realPlaces } from '../data/places.ts'
import type { Place } from '../data/types.ts'
import { OCCASIONS } from '../data/vocabulary.ts'
import { ANYWHERE, NO_FILTERS, listPlaces } from './listing.ts'
import { MIN_PLACES_PER_NEIGHBOURHOOD, whereChoices, zoneTeaser } from './where.ts'

function place(id: string, overrides: Partial<Place> = {}): Place {
  return {
    id,
    name: id,
    source: 'insider',
    placeType: 'restaurant',
    zone: 'Central',
    neighbourhood: 'Soho',
    occasions: ['date-night'],
    priceBand: '££',
    ...overrides,
  }
}

const clerkenwell = { neighbourhood: 'Clerkenwell', alsoInZone: 'North' as const }

const PLACES: Place[] = [
  place('soho-1'),
  place('soho-2'),
  place('soho-3', { occasions: ['date-night', 'family'] }),
  place('clerk-1', clerkenwell),
  place('clerk-2', clerkenwell),
  place('clerk-3', { ...clerkenwell, occasions: ['family'] }),
  place('islington-1', { neighbourhood: 'Islington', zone: 'North' }),
  place('peckham-1', { neighbourhood: 'Peckham', zone: 'South', occasions: ['family'] }),
]

describe('whereChoices', () => {
  it('counts places for the chosen occasion', () => {
    expect(whereChoices(PLACES, 'date-night').anywhereCount).toBe(6)
    expect(whereChoices(PLACES, 'family').anywhereCount).toBe(3)
    expect(whereChoices(PLACES).anywhereCount).toBe(PLACES.length)
  })

  it('lists zones in the locked order and leaves out empty ones', () => {
    // Date night: nothing in South (Peckham is family only), East or West.
    expect(whereChoices(PLACES, 'date-night').zones.map((z) => [z.zone, z.count])).toEqual([
      ['Central', 5],
      ['North', 3],
    ])
  })

  it(`hides neighbourhoods with fewer than ${MIN_PLACES_PER_NEIGHBOURHOOD} places`, () => {
    const [central] = whereChoices(PLACES, 'date-night').zones
    // Clerkenwell has only 2 date-night places.
    expect(central.neighbourhoods).toEqual([{ neighbourhood: 'Soho', count: 3 }])
  })

  it('shows a borderline neighbourhood under each of its zones, A–Z', () => {
    const zones = whereChoices(PLACES).zones
    const names = (zone: string) => zones.find((z) => z.zone === zone)?.neighbourhoods.map((n) => n.neighbourhood)
    expect(names('Central')).toEqual(['Clerkenwell', 'Soho'])
    expect(names('North')).toEqual(['Clerkenwell'])
  })
})

describe('whereChoices on the real places', () => {
  it('shows counts that match the results list for every occasion', () => {
    for (const occasion of OCCASIONS) {
      const choices = whereChoices(realPlaces, occasion)
      const list = (area: Parameters<typeof listPlaces>[1]['area']) =>
        listPlaces(realPlaces, { occasion, area, filters: NO_FILTERS })

      expect(list(ANYWHERE)).toHaveLength(choices.anywhereCount)
      for (const z of choices.zones) {
        expect(list({ kind: 'zone', zone: z.zone })).toHaveLength(z.count)
        for (const n of z.neighbourhoods) {
          expect(list({ kind: 'neighbourhood', neighbourhood: n.neighbourhood })).toHaveLength(n.count)
        }
      }
    }
  })
})

describe('zoneTeaser', () => {
  const list: Place[] = [
    place('a1', { neighbourhood: 'Soho' }),
    place('a2', { neighbourhood: 'Soho' }),
    place('b1', { neighbourhood: 'Mayfair' }),
    place('b2', { neighbourhood: 'Mayfair' }),
    place('c1', { neighbourhood: 'Covent Garden' }),
    place('d1', { neighbourhood: 'Fitzrovia', occasions: ['family'] }),
    place('e1', { neighbourhood: 'Clerkenwell', alsoInZone: 'North' }),
    place('f1', { neighbourhood: 'Islington', zone: 'North' }),
  ]

  it('names the top three neighbourhoods for the occasion, most first, ties A–Z', () => {
    expect(zoneTeaser(list, 'Central', 'date-night')).toBe('Mayfair · Soho · Clerkenwell')
  })

  it('leaves out places for other occasions', () => {
    expect(zoneTeaser(list, 'Central', 'family')).toBe('Fitzrovia')
  })

  it('names a borderline neighbourhood only under its own zone', () => {
    expect(zoneTeaser(list, 'North', 'date-night')).toBe('Islington')
  })
})

