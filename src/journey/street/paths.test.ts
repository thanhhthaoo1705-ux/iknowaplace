import { describe, expect, it } from 'vitest'
import { fromStreetArea, streetPath, toStreetArea } from './paths.ts'

describe('street paths', () => {
  it('names a zone and Anywhere the way the engine does', () => {
    expect(toStreetArea({ kind: 'zone', zone: 'East' })).toEqual({ kind: 'zone', name: 'East' })
    expect(toStreetArea({ kind: 'anywhere' })).toEqual({ kind: 'all', name: 'London' })
    expect(fromStreetArea({ kind: 'all', name: 'London' })).toEqual({ kind: 'anywhere' })
  })

  it('writes the street address', () => {
    expect(streetPath('date-night', { kind: 'zone', name: 'East' })).toBe('/street?occasion=date-night&zone=east')
    expect(streetPath('just-me', { kind: 'all', name: 'London' })).toBe('/street?occasion=just-me')
  })
})
