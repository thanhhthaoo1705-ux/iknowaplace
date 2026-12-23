import { describe, expect, it } from 'vitest'
import { idsQuery, streetAddress } from './addresses.ts'

describe('streetAddress', () => {
  it('joins the house number and street', () => {
    expect(streetAddress({ 'addr:housenumber': '46', 'addr:street': 'Lexington Street' })).toBe('46 Lexington Street')
  })
  it('uses an en dash in a number range', () => {
    expect(streetAddress({ 'addr:housenumber': '300-302', 'addr:street': "St. Paul's Road" })).toBe("300–302 St. Paul's Road")
  })
  it('gives nothing for a half address', () => {
    expect(streetAddress({ 'addr:street': 'Holly Mount' })).toBeUndefined()
    expect(streetAddress({ 'addr:housenumber': '12' })).toBeUndefined()
    expect(streetAddress(undefined)).toBeUndefined()
  })
})

describe('idsQuery', () => {
  it('groups ids by type in one query', () => {
    expect(idsQuery(['node/1', 'way/2', 'node/3'])).toBe('[out:json][timeout:60];(node(id:1,3);way(id:2););out tags;')
  })
})
