import { describe, expect, it } from 'vitest'
import { allowanceStep, photoUrl, readAllowance, readPlace } from './places'

describe('photoUrl', () => {
  it("asks Google for the photo's reusable image address, at one shared width", () => {
    expect(photoUrl({ name: 'places/abc/photos/xyz' }, 800, 'KEY')).toBe(
      'https://places.googleapis.com/v1/places/abc/photos/xyz/media?maxWidthPx=800&skipHttpRedirect=true&key=KEY',
    )
    expect(photoUrl({ name: 'p' }, undefined, 'K')).toContain('maxWidthPx=1000')
  })
})

describe('readAllowance', () => {
  it("keeps today's count and starts afresh on a new day", () => {
    expect(readAllowance('{"day":"2026-11-29","used":12}', '2026-11-29')).toEqual({ day: '2026-11-29', used: 12 })
    expect(readAllowance('{"day":"2026-11-28","used":40}', '2026-11-29')).toEqual({ day: '2026-11-29', used: 0 })
  })

  it('treats missing or broken data as a fresh day', () => {
    expect(readAllowance(null, '2026-11-29').used).toBe(0)
    expect(readAllowance('nonsense', '2026-11-29').used).toBe(0)
    expect(readAllowance('{"day":"2026-11-29","used":-3}', '2026-11-29').used).toBe(0)
  })
})

describe('readPlace', () => {
  it('keeps photos with their photographer, and ignores everything else', () => {
    const d = readPlace({
      photos: [
        { name: 'p/1', widthPx: 4000, heightPx: 3000, authorAttributions: [{ displayName: 'Sam', uri: 'https://maps.google.com/sam' }] },
        { name: 'p/2', widthPx: 800, heightPx: 600, authorAttributions: [] },
        { widthPx: 1 }, // no name: dropped
      ],
      rating: 4.6,
    })
    expect(d).toEqual({
      photos: [
        { name: 'p/1', widthPx: 4000, heightPx: 3000, author: { name: 'Sam', url: 'https://maps.google.com/sam' } },
        { name: 'p/2', widthPx: 800, heightPx: 600 },
      ],
    })
  })

  it('copes with an empty or odd answer', () => {
    expect(readPlace(null)).toEqual({ photos: [] })
    expect(readPlace('nonsense')).toEqual({ photos: [] })
  })
})

describe('allowanceStep', () => {
  const day = '2026-12-23'
  it('grants and counts photos while some are left', () => {
    expect(allowanceStep({ day, used: 3 }, 4)).toEqual({ granted: true, tell: false, next: { day, used: 4 } })
  })
  it('refuses once used up, and tells the visitor the first time only', () => {
    const first = allowanceStep({ day, used: 4 }, 4)
    expect(first).toEqual({ granted: false, tell: true, next: { day, used: 4, told: true } })
    expect(allowanceStep(first.next, 4)).toEqual({ granted: false, tell: false, next: first.next })
  })
  it('remembers being told for the same day only', () => {
    expect(readAllowance('{"day":"2026-12-23","used":4,"told":true}', day).told).toBe(true)
    expect(readAllowance('{"day":"2026-12-22","used":4,"told":true}', day).told).toBeUndefined()
  })
})
