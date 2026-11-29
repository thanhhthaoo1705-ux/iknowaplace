import { describe, expect, it } from 'vitest'
import { londonDayIndex, photoUrl, ratingText, readAllowance, readPlace, splitDay } from './places'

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
  const week = ['Monday: Closed', 'Tuesday: 5–11 PM', 'Wednesday: 5–11 PM', 'Thursday: 5–11 PM', 'Friday: 5 PM–12 AM', 'Saturday: 5 PM–12 AM', 'Sunday: Closed']

  it('keeps photos with their photographer, hours, rating and Maps link', () => {
    const d = readPlace({
      photos: [
        { name: 'p/1', widthPx: 4000, heightPx: 3000, authorAttributions: [{ displayName: 'Sam', uri: 'https://maps.google.com/sam' }] },
        { name: 'p/2', widthPx: 800, heightPx: 600, authorAttributions: [] },
        { widthPx: 1 }, // no name: dropped
      ],
      currentOpeningHours: { openNow: true, weekdayDescriptions: week },
      rating: 4.6,
      userRatingCount: 1234,
      googleMapsUri: 'https://maps.google.com/?cid=1',
    })
    expect(d.photos).toEqual([
      { name: 'p/1', widthPx: 4000, heightPx: 3000, author: { name: 'Sam', url: 'https://maps.google.com/sam' } },
      { name: 'p/2', widthPx: 800, heightPx: 600 },
    ])
    expect(d).toMatchObject({ openNow: true, weekHours: week, rating: 4.6, ratingCount: 1234, mapsUrl: 'https://maps.google.com/?cid=1' })
  })

  it('falls back to regular hours, and copes with an empty or odd answer', () => {
    expect(readPlace({ regularOpeningHours: { weekdayDescriptions: week } }).weekHours).toEqual(week)
    expect(readPlace({ regularOpeningHours: { weekdayDescriptions: ['Monday: 9–5'] } }).weekHours).toBeUndefined()
    expect(readPlace(null)).toEqual({ photos: [] })
    expect(readPlace('nonsense')).toEqual({ photos: [] })
  })
})

describe('londonDayIndex', () => {
  it("uses London's day, Monday = 0", () => {
    expect(londonDayIndex(new Date('2026-11-30T12:00:00Z'))).toBe(0) // a Monday
    expect(londonDayIndex(new Date('2026-11-29T12:00:00Z'))).toBe(6) // a Sunday
    // 23:30 on Sunday in New York is already Monday morning in London
    expect(londonDayIndex(new Date('2026-11-30T04:30:00Z'))).toBe(0)
  })
})

describe('splitDay and ratingText', () => {
  it('splits a line of hours at the first colon only', () => {
    expect(splitDay('Friday: 5:00 PM – 12:00 AM')).toEqual({ day: 'Friday', hours: '5:00 PM – 12:00 AM' })
  })

  it('formats the rating', () => {
    expect(ratingText(4.56, 1234)).toBe('4.6 · 1,234 reviews')
    expect(ratingText(5, 1)).toBe('5.0 · 1 review')
    expect(ratingText(4)).toBe('4.0')
  })
})
