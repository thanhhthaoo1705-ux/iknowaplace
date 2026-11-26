import { describe, expect, it } from 'vitest'
import {
  CUISINE_GROUPS,
  OCCASIONS,
  OCCASION_LABELS,
  PLACE_TYPES,
  PRICE_BANDS,
  ZONES,
} from './vocabulary'

// These checks guard the locked vocabulary in docs/PRODUCT.md
// against accidental edits.
describe('locked vocabulary', () => {
  it('has the five occasions, each with a label', () => {
    expect(OCCASIONS).toHaveLength(5)
    for (const occasion of OCCASIONS) {
      expect(OCCASION_LABELS[occasion]).toBeTruthy()
    }
  })

  it('has four place types, four price bands and five zones', () => {
    expect(PLACE_TYPES).toHaveLength(4)
    expect(PRICE_BANDS).toEqual(['£', '££', '£££', '££££'])
    expect(ZONES).toHaveLength(5)
  })

  it('has 15 cuisine groups plus Bar, with no duplicates', () => {
    expect(CUISINE_GROUPS).toHaveLength(16)
    expect(new Set(CUISINE_GROUPS).size).toBe(CUISINE_GROUPS.length)
    expect(CUISINE_GROUPS).toContain('Bar')
  })
})
