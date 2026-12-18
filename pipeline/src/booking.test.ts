import { describe, expect, it } from 'vitest'
import { checkSite, foundBookings, type BookingCheck } from './booking.ts'

const HOME = 'https://www.candleroom.co.uk/'
const page = (body: string) => `<html><body>${body}</body></html>`
/** A stand-in for the polite fetcher: answers from a list of pages, and remembers what was asked. */
const fakeFetcher = (pages: Record<string, string>) => {
  const asked: string[] = []
  return {
    asked,
    get: async (url: string) => {
      asked.push(url)
      return pages[url] ? { ok: true as const, url, html: pages[url] } : { ok: false as const, reason: 'HTTP 404' }
    },
  }
}

describe('checkSite', () => {
  it('takes a booking platform link straight from the homepage', async () => {
    const f = fakeFetcher({ [HOME]: page('<a href="https://www.sevenrooms.com/reservations/candle">Book</a>') })
    expect(await checkSite(f, HOME)).toEqual({ result: { url: 'https://www.sevenrooms.com/reservations/candle', kind: 'platform', via: 'homepage' } })
    expect(f.asked).toEqual([HOME])
  })

  it("follows the venue's own booking page to the platform link on it", async () => {
    const f = fakeFetcher({
      [HOME]: page('<a href="/reservations">Reservations</a>'),
      'https://www.candleroom.co.uk/reservations': page('<iframe src="https://booking.resdiary.com/widget/Standard/CandleRoom/1234"></iframe>'),
    })
    expect(await checkSite(f, HOME)).toEqual({
      result: { url: 'https://booking.resdiary.com/widget/Standard/CandleRoom/1234', kind: 'platform', via: 'booking page' },
    })
  })

  it("keeps the venue's own booking page, for the owner to check, when it has no platform link", async () => {
    const f = fakeFetcher({ [HOME]: page('<a href="/book">Book a table</a>'), 'https://www.candleroom.co.uk/book': page('<form></form>') })
    expect((await checkSite(f, HOME)).result).toEqual({ url: 'https://www.candleroom.co.uk/book', kind: 'own-page', via: 'homepage' })
  })

  it("says why when the site can't be read", async () => {
    expect(await checkSite(fakeFetcher({}), HOME)).toEqual({ problem: 'homepage: HTTP 404' })
  })
})

describe('foundBookings', () => {
  it('adds only clear platform pages, never own pages or group sites', () => {
    const check = (id: string, result?: BookingCheck['result']): BookingCheck => ({ id, name: id, website: HOME, checkedOn: '2026-12-18', result })
    const found = foundBookings([
      check('a', { url: 'https://www.sevenrooms.com/reservations/a', kind: 'platform', via: 'homepage' }),
      check('b', { url: 'https://b.example/book', kind: 'own-page', via: 'homepage' }),
      check('c', { url: 'https://www.sevenrooms.com/reservations/c1', kind: 'unsure', options: [], via: 'homepage' }),
      check('d'),
    ])
    expect(found).toEqual({ a: { url: 'https://www.sevenrooms.com/reservations/a', foundOn: '2026-12-18', via: 'homepage' } })
  })
})
