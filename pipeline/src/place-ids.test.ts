import { describe, expect, it } from 'vitest'
import { mapsLink, nameWords, namesMatch, searchFor } from './place-ids.ts'

describe('nameWords', () => {
  it('keeps the meaningful words only', () => {
    expect(nameWords('The Black Duke Bar')).toEqual(['black', 'duke'])
    expect(nameWords('Bánh Bánh')).toEqual(['banh', 'banh'])
    expect(nameWords('Bottle + Rye')).toEqual(['bottle', 'rye'])
    expect(nameWords("Clarke's")).toEqual(['clarkes'])
  })
})

describe('namesMatch', () => {
  it('accepts the same place written differently', () => {
    expect(namesMatch('Andrew Edmunds', 'Andrew Edmunds Restaurant')).toBe(true)
    expect(namesMatch('Corrochio’s Cantina Restaurant', "Corrochio's Cantina")).toBe(true)
    expect(namesMatch('Bar Esteban', 'Bar Esteban')).toBe(true)
    expect(namesMatch('Noble Rot Bloomsbury', 'Noble Rot')).toBe(true)
    expect(namesMatch('3 Gorges', '3Gorges London')).toBe(true)
  })

  it('flags a different place', () => {
    expect(namesMatch('Andrew Edmunds', 'Soho House')).toBe(false)
    expect(namesMatch('High Water', 'Waterside Inn')).toBe(false)
    expect(namesMatch('The Bar', 'Bar')).toBe(false) // nothing meaningful left to compare
  })
})

describe('searchFor', () => {
  const place = { id: 'bistro-aix', name: 'Bistro Aix', neighbourhood: 'Crouch End' }

  it('searches by name and area, unless the owner gave a better search', () => {
    expect(searchFor(place, {})).toBe('Bistro Aix, Crouch End, London')
    expect(searchFor(place, { 'bistro-aix': 'Bistro Aix, Topsfield Parade' })).toBe('Bistro Aix, Topsfield Parade')
  })
})

it('links a Place ID to Google Maps', () => {
  expect(mapsLink('ChIJabc')).toBe('https://www.google.com/maps/search/?api=1&query=Google&query_place_id=ChIJabc')
})
