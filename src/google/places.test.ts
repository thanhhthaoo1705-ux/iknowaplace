import { describe, expect, it } from 'vitest'
import { photoUrl, readAllowance, readPlace } from './places'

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
