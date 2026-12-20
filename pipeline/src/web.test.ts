import { describe, expect, it } from 'vitest'
import { extractText, findBookingLink, isOwnWebsite, pageKey, pickImages, pickPages, robotsRules } from './web.ts'

const HOME = 'https://www.candleroom.co.uk/'

const page = (body: string, head = '') => `<html><head>${head}</head><body>${body}</body></html>`

describe('isOwnWebsite', () => {
  it("accepts a venue's own site and rejects guides, booking and social links", () => {
    expect(isOwnWebsite('https://www.andrewedmunds.com/')).toBe(true)
    expect(isOwnWebsite('https://www.instagram.com/hanar')).toBe(false)
    expect(isOwnWebsite('https://guide.michelin.com/gb/en/x')).toBe(false)
    expect(isOwnWebsite('https://www.opentable.co.uk/r/x')).toBe(false)
    expect(isOwnWebsite('https://www.quandoo.co.uk/place/x')).toBe(false)
    expect(isOwnWebsite('not a url')).toBe(false)
  })

  it("doesn't confuse a venue whose name merely contains a blocked word", () => {
    expect(isOwnWebsite('https://www.xanadu-bar.com/')).toBe(true)
  })
})

describe('pickPages', () => {
  const html = page(`
    <a href="/">Home</a>
    <a href="#top">Top</a>
    <a href="/menus">Our menus</a>
    <a href="/our-story">About us</a>
    <a href="/gallery">Gallery</a>
    <a href="/menu.pdf">Menu (PDF)</a>
    <a href="mailto:hi@candleroom.co.uk">Email</a>
    <a href="https://www.instagram.com/candleroom">Instagram</a>
    <a href="https://candleroom.co.uk/the-space">The space</a>
  `)

  it('picks an "about" page first, then a menu page, on the same site only', () => {
    expect(pickPages(html, HOME)).toEqual(['https://www.candleroom.co.uk/our-story', 'https://www.candleroom.co.uk/menus'])
  })

  it('treats links that differ only in capitals as the same page', () => {
    const html = page('<a href="/Menu">Menu</a><a href="/MENU">MENU</a><a href="/wine">Wine list</a>')
    expect(pickPages(html, HOME)).toEqual(['https://www.candleroom.co.uk/Menu', 'https://www.candleroom.co.uk/wine'])
  })

  it('respects the limit and skips PDFs, emails and other sites', () => {
    const picks = pickPages(html, HOME, 5)
    expect(picks).toHaveLength(3)
    expect(picks.join(' ')).not.toMatch(/pdf|mailto|instagram/)
  })
})

describe('findBookingLink', () => {
  it('prefers a booking platform link', () => {
    const html = page('<a href="/reservations">Reserve</a><a href="https://www.sevenrooms.com/reservations/candle">Book</a>')
    expect(findBookingLink(html, HOME)).toEqual({ url: 'https://www.sevenrooms.com/reservations/candle', kind: 'platform' })
  })

  it("falls back to the site's own booking page, marked for the owner to confirm", () => {
    expect(findBookingLink(page('<a href="/book-a-table">Book a table</a>'), HOME)).toEqual({
      url: 'https://www.candleroom.co.uk/book-a-table',
      kind: 'own-page',
    })
  })

  it('ignores pages about walk-ins (no dishonest "Book a table" buttons)', () => {
    const html = page('<a href="/first-come-first-served/">Bookings</a><a href="/walk-ins">Book? Walk-ins only</a>')
    expect(findBookingLink(html, HOME)).toBeUndefined()
  })

  it('follows booking pages linked from site-builder elements, not just <a> (Cargo sites)', () => {
    const html = page('<link rel="stylesheet" href="/reserve.css"><media-item class="linked" href="reservation"></media-item>')
    expect(findBookingLink(html, HOME)).toEqual({ url: 'https://www.candleroom.co.uk/reservation', kind: 'own-page' })
  })

  it('finds nothing when there is no booking link', () => {
    expect(findBookingLink(page('<a href="/menus">Menus</a>'), HOME)).toBeUndefined()
  })

  it('finds a booking frame embedded in the page', () => {
    const html = page('<iframe src="https://booking.resdiary.com/widget/Standard/CandleRoom/1234"></iframe>')
    expect(findBookingLink(html, HOME)).toEqual({ url: 'https://booking.resdiary.com/widget/Standard/CandleRoom/1234', kind: 'platform' })
  })

  it("turns SevenRooms' widget set-up into the venue's booking page", () => {
    const html = page('<script src="https://www.sevenrooms.com/widget/embed.js"></script><script>SevenroomsWidget.init({ venueId: "candleroom", triggerId: "b" })</script>')
    expect(findBookingLink(html, HOME)).toEqual({ url: 'https://www.sevenrooms.com/reservations/candleroom', kind: 'platform' })
  })

  it("turns an OpenTable widget's restaurant number into OpenTable's booking page", () => {
    const html = page('<script src="//www.opentable.co.uk/widget/reservation/loader?rid=98765&type=standard"></script>')
    expect(findBookingLink(html, HOME)).toEqual({ url: 'https://www.opentable.co.uk/restref/client/?rid=98765', kind: 'platform' })
  })

  it('counts the same booking page written twice only once', () => {
    const html = page('<a href="https://www.sevenrooms.com/reservations/candle">Book</a><a href="https://sevenrooms.com/reservations/candle/?utm_source=site">Reserve</a>')
    expect(findBookingLink(html, HOME)?.kind).toBe('platform')
  })

  it('treats every OpenTable link with the same restaurant number as one booking page', () => {
    const html = page(
      '<a href="https://www.opentable.co.uk/restref/client/?restref=4275&lang=en-GB&corrid=abc">Book</a>' +
        '<a href="https://www.opentable.co.uk/clos-maggiore-reservations-london?restref=4275&ot_source=Restaurant%20website">Reserve</a>',
    )
    expect(findBookingLink(html, HOME)).toEqual({ url: 'https://www.opentable.co.uk/restref/client/?rid=4275', kind: 'platform' })
  })

  it('skips pages for groups, events, private hire and vouchers', () => {
    const html = page('<a href="/group-bookings.htm">Group bookings</a><a href="https://www.sevenrooms.com/events/candle/private-dining">Private dining</a>')
    expect(findBookingLink(html, HOME)).toBeUndefined()
  })

  it("keeps a booking link that only sets the party size", () => {
    expect(findBookingLink(page('<a href="https://resy.com/cities/ldn/candle?party_size=2">Book</a>'), HOME)?.kind).toBe('platform')
  })

  it('counts the two ways SevenRooms writes one venue as one page', () => {
    const html = page('<a href="https://www.sevenrooms.com/reservations/kittyfishers">Book</a><a href="https://www.sevenrooms.com/explore/kittyfishers/reservations/create/search">Reserve</a>')
    expect(findBookingLink(html, HOME)?.kind).toBe('platform')
  })

  it('skips mailing-list pages, unfilled code templates and other cities', () => {
    const html = page(
      '<a href="https://www.sevenrooms.com/explore/candle/subscription?embed=1">Join</a>' +
        '<script>var u = "https://www.sevenrooms.com/reservations/${venue}?default_date=$DATE"</script>' +
        '<a href="https://resy.com/cities/new-york-ny/venues/candle-nyc">New York</a>',
    )
    expect(findBookingLink(html, HOME)).toBeUndefined()
  })

  it('opens the booking page on no fixed date or tab', () => {
    expect(findBookingLink(page('<a href="https://www.sevenrooms.com/explore/candle/reservations/create/search?date=2025-10-22&searchTab=group_bookings">Book</a>'), HOME)?.url).toBe(
      'https://www.sevenrooms.com/explore/candle/reservations/create/search',
    )
  })

  it("doesn't take a contact page or the homepage as the booking page", () => {
    expect(findBookingLink(page('<a href="/contact-us/">Bookings</a><a href="/#book">Book</a>'), HOME)).toBeUndefined()
  })

  it('drops tracking tags from booking links', () => {
    expect(findBookingLink(page('<a href="https://www.sevenrooms.com/reservations/candle?utm_source=site&venue=x">Book</a>'), HOME)?.url).toBe(
      'https://www.sevenrooms.com/reservations/candle?venue=x',
    )
  })

  it("doesn't guess between several booking pages (a group site with many branches)", () => {
    const html = page('<a href="https://www.sevenrooms.com/reservations/candle-soho">Soho</a><a href="https://www.sevenrooms.com/reservations/candle-city">City</a>')
    expect(findBookingLink(html, HOME)).toEqual({
      url: 'https://www.sevenrooms.com/reservations/candle-soho',
      kind: 'unsure',
      options: ['https://www.sevenrooms.com/reservations/candle-soho', 'https://www.sevenrooms.com/reservations/candle-city'],
    })
  })

  it("ignores platform homepages, widget scripts and guide pages that aren't booking pages", () => {
    const html = page(
      '<a href="https://www.opentable.co.uk/">OpenTable</a><script src="https://www.sevenrooms.com/widget/embed.js"></script>' +
        '<a href="https://www.designmynight.com/london/bars/soho/candle-room">As seen on DesignMyNight</a>',
    )
    expect(findBookingLink(html, HOME)).toBeUndefined()
  })
})

describe('pageKey', () => {
  it('tells DesignMyNight venues apart by their venue_id (every booking page is /book)', () => {
    const a = 'https://bookings.designmynight.com/book?venue_id=5cab49a27864b545187baba3&source=partner'
    const b = 'https://bookings.designmynight.com/book?venue_id=546cb6f62b588ff241b8f47d&source=partner'
    expect(pageKey(a)).not.toBe(pageKey(b))
    expect(pageKey(a)).toBe(pageKey(a.replace('&source=partner', '')))
  })
})

describe('extractText', () => {
  it('keeps the title, descriptions and visible text, without scripts or styles', () => {
    const html = page(
      '<h1>Candle Room</h1><script>track()</script><style>p{}</style><p>An  intimate,\n\n candlelit   room.</p>',
      '<title>Candle Room · Soho</title><meta name="description" content="Wine bar in Soho">',
    )
    const { title, text } = extractText(html)
    expect(title).toBe('Candle Room · Soho')
    expect(text).toContain('Wine bar in Soho')
    expect(text).toContain('An intimate, candlelit room.')
    expect(text).not.toContain('track()')
  })

  it('caps very long pages', () => {
    const { text } = extractText(page(`<p>${'candle '.repeat(5000)}</p>`), 100)
    expect(text.length).toBeLessThanOrEqual(101)
    expect(text.endsWith('…')).toBe(true)
  })
})

describe('robotsRules', () => {
  const url = 'https://www.candleroom.co.uk/robots.txt'

  it('follows the rules for everyone and for us by name', () => {
    const rules = robotsRules(url, 200, 'User-agent: *\nDisallow: /private\n\nUser-agent: iknowaplace-pipeline\nDisallow: /menus\nCrawl-delay: 5')
    expect(rules.allows('https://www.candleroom.co.uk/our-story')).toBe(true)
    expect(rules.allows('https://www.candleroom.co.uk/menus')).toBe(false)
    expect(rules.crawlDelaySeconds).toBe(5)
  })

  it('reads everything when there is no robots.txt, and nothing when it cannot be checked', () => {
    expect(robotsRules(url, 404, '').allows(HOME)).toBe(true)
    expect(robotsRules(url, 503, '').allows(HOME)).toBe(false)
    expect(robotsRules(url, 'error', '').allows(HOME)).toBe(false)
  })

  it('respects a site that blocks all robots', () => {
    expect(robotsRules(url, 200, 'User-agent: *\nDisallow: /').allows(HOME)).toBe(false)
  })
})

describe('pickImages', () => {
  it('takes the share image first, then the largest version of content photos', () => {
    const html = page(
      `<img src="/img/logo.png" alt="Candle Room logo">
       <img src="/icons/star.svg">
       <img src="/small.jpg" width="80" height="80">
       <img srcset="/room-400.jpg 400w, /room-1600.jpg 1600w" src="/room-400.jpg" alt="The dining room">
       <img data-src="/bar.jpg" src="data:image/gif;base64,AAAA">
       <img src="https://cdn.example.com/candles.webp">`,
      '<meta property="og:image" content="https://www.candleroom.co.uk/share.jpg">',
    )
    expect(pickImages(html, HOME)).toEqual([
      'https://www.candleroom.co.uk/share.jpg',
      'https://www.candleroom.co.uk/room-1600.jpg',
      'https://www.candleroom.co.uk/bar.jpg',
      'https://cdn.example.com/candles.webp',
    ])
  })

  it('finds nothing on a page without photos', () => {
    expect(pickImages(page('<p>No pictures here</p>'), HOME)).toEqual([])
  })
})
