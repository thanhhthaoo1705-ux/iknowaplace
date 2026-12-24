import { describe, expect, it } from 'vitest'
import type { Place } from '../../data/types.ts'
import { toShortPlace } from './places.ts'

const base: Place = {
  id: 'andrew-edmunds',
  name: 'Andrew Edmunds',
  source: 'insider',
  favourite: true,
  placeType: 'wine-bar',
  cuisineGroup: 'Modern & global',
  cuisineLabel: 'Modern European',
  zone: 'Central',
  alsoInZone: 'North',
  neighbourhood: 'Soho',
  shortDescription: 'Candles in bottles.',
  occasions: ['date-night'],
  priceBand: '£££',
  bookingUrl: 'https://example.com/book',
  websiteUrl: 'https://example.com',
  googlePlaceId: 'ChIJ123',
  address: '46 Lexington Street',
}

describe('toShortPlace', () => {
  it('writes every field the street reads', () => {
    expect(toShortPlace(base)).toEqual({
      id: 'andrew-edmunds',
      n: 'Andrew Edmunds',
      nb: 'Soho',
      a: '46 Lexington Street',
      z: 'Central',
      z2: 'North',
      t: 'Wine bar',
      g: 'Modern & global',
      c: 'Modern European',
      p: '£££',
      o: ['date-night'],
      d: 'Candles in bottles.',
      f: true,
      ai: false,
      b: 'https://example.com/book',
      w: 'https://example.com',
      gid: 'ChIJ123',
    })
  })

  it('leaves missing values empty and marks AI-found places', () => {
    const p = toShortPlace({ ...base, source: 'ai', favourite: undefined, alsoInZone: undefined, bookingUrl: undefined, websiteUrl: undefined, googlePlaceId: undefined })
    expect(p).toMatchObject({ z2: '', f: false, ai: true, b: '', w: '', gid: '' })
  })
})
