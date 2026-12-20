// Reading venue websites: which pages to read, how to turn them into plain text, and
// whether robots.txt allows it. Pure functions (no network), so they're easy to test.

import * as cheerio from 'cheerio'
import robotsParser from 'robots-parser'

/** The name our requests use, matched against robots.txt rules. */
export const ROBOT_NAME = 'iknowaplace-pipeline'

/**
 * Aggregators, booking platforms, guides and social sites. We never read these for evidence
 * (CLAUDE.md: no scraping aggregators). A venue whose only link is one of these is skipped.
 */
const NOT_OWN_WEBSITE = [
  'instagram.com', 'facebook.com', 'tiktok.com', 'twitter.com', 'x.com', 'linktr.ee',
  'google.com', 'goo.gl', 'tripadvisor.', 'timeout.com', 'yelp.', 'guide.michelin.com',
  'squaremeal.co.uk', 'opentable.', 'sevenrooms.com', 'resy.com', 'designmynight.com',
  'quandoo.', 'bookatable.', 'thefork.', 'exploretock.com', 'tock.com', 'deliveroo.', 'ubereats.', 'just-eat.',
]

/** Booking platforms whose links count as "book a table" links. */
const BOOKING_HOSTS = ['opentable.', 'sevenrooms.com', 'resy.com', 'designmynight.com', 'quandoo.', 'bookatable.', 'thefork.', 'exploretock.com', 'tock.com', 'resdiary.com', 'tablein.com', 'collinsbookings.com', 'formitable.com', 'eatapp.co', 'tableagent.com']

const hostMatches = (host: string, patterns: string[]) =>
  patterns.some((p) => (p.endsWith('.') ? host.includes(p) : host === p || host.endsWith(`.${p}`)))

export function isOwnWebsite(url: string): boolean {
  try {
    return !hostMatches(new URL(url).hostname.toLowerCase(), NOT_OWN_WEBSITE)
  } catch {
    return false
  }
}

const sameSite = (a: URL, b: URL) => a.hostname.replace(/^www\./, '') === b.hostname.replace(/^www\./, '')

/** Words that suggest a page describes the place itself, best first. */
const ABOUT_WORDS = /\b(about|our[- ]story|story|the[- ](restaurant|bar|pub|room|space)|space|venue|interiors?|history|philosophy|who[- ]we[- ]are)\b/i
const MENU_WORDS = /\b(menus?|food|drinks?|wine[- ]list|cocktails?|dining)\b/i
const SKIP_LINK = /\.(pdf|jpe?g|png|gif|webp|zip|docx?)(\?|$)|^(mailto|tel|javascript):/i

/**
 * Up to `max` links on the same site worth reading after the homepage: an "about" type page
 * first (it says most about the atmosphere), then a menu page.
 */
/**
 * Anything a visitor can click to open a page: <a> links, and the link elements some site
 * builders use instead (Cargo writes <media-item href="reservation">). Stylesheet <link>s and
 * <base> are not pages.
 */
const LINKS = '[href]:not(link):not(base)'

export function pickPages(html: string, pageUrl: string, max = 2): string[] {
  const $ = cheerio.load(html)
  const base = new URL(pageUrl)
  const about: string[] = []
  const menu: string[] = []
  $(LINKS).each((_, el) => {
    const href = $(el).attr('href')?.trim() ?? ''
    if (!href || href.startsWith('#') || SKIP_LINK.test(href)) return
    let url: URL
    try {
      url = new URL(href, base)
    } catch {
      return
    }
    if (!/^https?:$/.test(url.protocol) || !sameSite(url, base)) return
    url.hash = ''
    const clean = url.toString()
    if (clean === base.toString() || url.pathname === '/' || url.pathname === '') return
    const label = `${$(el).text()} ${url.pathname}`
    if (ABOUT_WORDS.test(label) && !about.includes(clean)) about.push(clean)
    else if (MENU_WORDS.test(label) && !menu.includes(clean)) menu.push(clean)
  })
  const picks = [about[0], menu[0], ...about.slice(1), ...menu.slice(1)].filter((u): u is string => !!u)
  // "/Menu" and "/MENU" are usually the same page: keep one.
  const seen = new Set<string>()
  return picks.filter((u) => !seen.has(u.toLowerCase()) && seen.add(u.toLowerCase())).slice(0, max)
}

export type BookingLink = {
  url: string
  /**
   * 'platform' = one booking platform page (trusted, added automatically);
   * 'own-page' = the site's own booking page (owner confirms in review);
   * 'unsure' = several different booking pages, e.g. a group site listing every branch (owner picks in review).
   */
  kind: 'platform' | 'own-page' | 'unsure'
  /** For 'unsure': every booking page found. */
  options?: string[]
}

const WALK_IN = /first[- ]come|walk[- ]?ins?|no[- ]book|don'?t take (bookings|reservations)/i

/** Booking platforms that are also guides (reviews, listings, what's on). */
const GUIDE_AND_BOOKING_HOSTS = ['designmynight.com', 'thefork.', 'quandoo.', 'bookatable.']

/** Pages for groups, events, private hire or gift vouchers: not "book a table" pages. */
// Whole words only, so a setting like party_size=2 doesn't count.
const NOT_BOOKING_A_TABLE = /\b(groups?|private|events?|hire|party|parties|functions?|gifts?|vouchers?|christmas|masterclass(es)?|tastings?|subscription|experiences?|quiz(-night)?|memberbooking|members?)\b/i
/** Tracking tags, and settings that would open the booking page on a fixed (often past) date or a set tab. */
const DROP_PARAMS = /^(utm_\w+|ot_source|otsource|corrid|correlationid|gclid|fbclid|_kx|tracking|client_id|ref|date|default_date|start_time|sd|avt|p|halo|primary_venue_id|searchtab|hidetabs|hideaddress)$/i

/** Files and loader scripts on a booking platform are not pages a visitor can book on. */
const NOT_A_PAGE = /\.(js|css|png|jpe?g|gif|svg|webp|ico|woff2?|json)$/i
const NOT_A_PAGE_PATH = /\/(static|assets|cdn|scripts?)\/|\/widget\/reservation\/loader|\/embed\.js/i

/**
 * A booking platform address a visitor can actually book on, or undefined. OpenTable widgets only
 * carry the restaurant's number (rid), so they become OpenTable's standard booking page for it.
 * A platform's bare homepage is not a booking link.
 */
export function bookingPageUrl(address: string): string | undefined {
  let url: URL
  try {
    url = new URL(address.replace(/&amp;/g, '&'))
  } catch {
    return undefined
  }
  if (!/^https?:$/.test(url.protocol)) return undefined
  const host = url.hostname.toLowerCase()
  if (!hostMatches(host, BOOKING_HOSTS)) return undefined
  // Unfilled templates in a page's code (e.g. ${state.venueId} or $DATE) are not addresses.
  if (/[$`{}]|%7B|%24/i.test(address)) return undefined
  // A Resy page for a venue in another city (group sites list their New York branches too).
  if (host.includes('resy.com') && url.pathname.includes('/cities/') && !/\/cities\/(ldn|london)/i.test(url.pathname)) return undefined
  // OpenTable links carry the restaurant's number (rid or restref): every form of it becomes its standard booking page.
  const rid = url.searchParams.get('rid') ?? url.searchParams.get('restref')
  if (host.includes('opentable.') && rid && /^\d+$/.test(rid)) return `https://www.opentable.co.uk/restref/client/?rid=${rid}`
  if (host.includes('opentable.') && /restref|booking\//i.test(url.pathname)) return undefined // a booking form with no restaurant number
  if (NOT_BOOKING_A_TABLE.test(url.pathname + url.search)) return undefined
  if (NOT_A_PAGE.test(url.pathname) || NOT_A_PAGE_PATH.test(url.pathname)) return undefined
  if ((url.pathname === '/' || url.pathname === '') && !url.search) return undefined
  // These sites are also guides: only their booking pages count, not reviews or listings.
  if (hostMatches(host, GUIDE_AND_BOOKING_HOSTS) && !/book|reserv|availability|widget|venue-?id/i.test(url.pathname + url.search)) return undefined
  url.hash = ''
  for (const key of [...url.searchParams.keys()]) if (DROP_PARAMS.test(key)) url.searchParams.delete(key)
  return url.toString()
}

/**
 * The venue a booking address is for, as the platform names it: SevenRooms writes one venue as
 * /reservations/<venue> or /explore/<venue>/…, OpenTable as a restaurant number or /r/<name>,
 * Resy as /venues/<name>. Other platforms: the page's path.
 */
export function venueSlug(address: string): string {
  const url = new URL(address)
  const host = url.hostname.toLowerCase()
  const path = url.pathname.toLowerCase()
  if (host.includes('sevenrooms.com')) {
    const m = path.match(/\/(?:reservations|explore|experiences)\/([^/]+)/)
    if (m) return m[1]
  }
  if (host.includes('opentable.')) {
    const rid = url.searchParams.get('rid') ?? url.searchParams.get('restref')
    if (rid) return `rid${rid}`
    const m = path.match(/^\/(?:r\/)?([^/]+)/)
    if (m) return m[1]
  }
  if (host.includes('resy.com')) {
    const m = path.match(/\/venues\/([^/]+)/)
    if (m) return m[1]
  }
  // DesignMyNight's booking pages all live at /book: the venue is the venue_id.
  const venueId = url.searchParams.get('venue_id')
  if (host.includes('designmynight.com') && venueId) return `venue${venueId}`
  return path.replace(/\/$/, '')
}

/** Two addresses for the same venue on the same platform count once. */
const platformOf = (host: string) => BOOKING_HOSTS.find((h) => hostMatches(host, [h])) ?? host
export const pageKey = (address: string) => `${platformOf(new URL(address).hostname.toLowerCase())}:${venueSlug(address)}`

/**
 * A link to the venue's booking page, if there is one. Booking platforms win, found in links,
 * embedded booking frames, widget scripts or the page's own code; otherwise a "book"/"reserve"
 * page on the venue's own site, unless it's about walk-ins. Several different platform pages
 * (a group site listing all its branches) are not guessed between: they come back as 'unsure'.
 */
export function findBookingLink(html: string, pageUrl: string): BookingLink | undefined {
  const $ = cheerio.load(html)
  const base = new URL(pageUrl)
  const platform: string[] = []
  const addPlatform = (address: string | undefined) => {
    const page = address && bookingPageUrl(address)
    if (page && !platform.some((p) => pageKey(p) === pageKey(page))) platform.push(page)
  }
  let ownPage: string | undefined
  $(LINKS).each((_, el) => {
    const href = $(el).attr('href')?.trim() ?? ''
    let url: URL
    try {
      url = new URL(href, base)
    } catch {
      return
    }
    if (!/^https?:$/.test(url.protocol)) return
    addPlatform(url.toString())
    const label = `${$(el).text()} ${url.pathname}`
    const looksLikeBooking = /\b(book(ings?)?|reserv(e|ations?))\b/i.test(label) || /book|reserv/i.test(url.pathname)
    const aPage = url.pathname.length > 1 && !/contact/i.test(url.pathname)
    if (!ownPage && aPage && sameSite(url, base) && looksLikeBooking && !WALK_IN.test(label) && !NOT_BOOKING_A_TABLE.test(label)) ownPage = url.toString()
  })
  // Booking frames and widgets: <iframe src>, script addresses, and addresses written into the page's code.
  $('iframe[src], script[src]').each((_, el) => {
    try {
      addPlatform(new URL($(el).attr('src') ?? '', base).toString())
    } catch {
      /* not an address */
    }
  })
  const code = html.replace(/\\\//g, '/').replace(/&quot;|&#34;|&#x22;/gi, '"')
  for (const match of code.matchAll(/https?:\/\/[^\s"'<>\\)]+/g)) addPlatform(match[0])
  // SevenRooms' widget names the venue in its set-up call; its booking page is /reservations/<venue>.
  for (const match of code.matchAll(/SevenroomsWidget\.init\(\s*\{[^}]*?venueId\s*:\s*['"]([\w-]+)['"]/gi)) {
    addPlatform(`https://www.sevenrooms.com/reservations/${match[1]}`)
  }

  if (platform.length === 1) return { url: platform[0], kind: 'platform' }
  if (platform.length > 1) return { url: platform[0], kind: 'unsure', options: platform }
  if (ownPage) return { url: ownPage, kind: 'own-page' }
  return undefined
}

/** The readable text of a page: title, descriptions, headings and paragraphs, tidied and capped. */
export function extractText(html: string, maxChars = 6_000): { title: string; text: string } {
  const $ = cheerio.load(html)
  $('script, style, noscript, svg, iframe, form, template').remove()
  const title = $('title').first().text().trim()
  const descriptions = [
    $('meta[name="description"]').attr('content'),
    $('meta[property="og:description"]').attr('content'),
  ].filter((d): d is string => !!d?.trim())
  const tidy = (s: string) => s.replace(/\s+/g, ' ').trim()
  // Read block by block (headings, paragraphs, list items…) so text doesn't run together.
  const blocks = $('h1, h2, h3, h4, h5, h6, p, li, blockquote, figcaption, dt, dd, td')
    .map((_, el) => tidy($(el).text()))
    .get()
    .filter(Boolean)
  // Some sites put everything in plain <div>s: fall back to all the visible text.
  const content = blocks.join(' ').length >= 200 ? blocks : [tidy($('body').text())]
  const text = [...new Set([...descriptions.map(tidy), ...content])].join('\n').trim()
  return { title, text: text.length > maxChars ? `${text.slice(0, maxChars)}…` : text }
}

export type RobotsRules = { allows: (url: string) => boolean; crawlDelaySeconds?: number }

/**
 * Rules from a site's robots.txt. A missing file (404) allows everything; if the file
 * couldn't be read at all (server error, timeout) we play safe and read nothing.
 */
export function robotsRules(robotsUrl: string, status: number | 'error', body: string): RobotsRules {
  if (status === 'error' || status >= 500) return { allows: () => false }
  if (status >= 400) return { allows: () => true }
  const robots = robotsParser(robotsUrl, body)
  return {
    allows: (url) => robots.isAllowed(url, ROBOT_NAME) !== false,
    crawlDelaySeconds: robots.getCrawlDelay(ROBOT_NAME),
  }
}

// ---------- Photos ----------

const NOT_A_PHOTO = /logo|icon|favicon|sprite|badge|award|payment|visa|mastercard|tripadvisor|map[-_.]|placeholder|blank|spacer|pixel|avatar|signature/i

/** The largest image in a srcset ("a.jpg 400w, b.jpg 1200w" → "b.jpg"). */
function largestFromSrcset(srcset: string): string | undefined {
  let best: { url: string; size: number } | undefined
  for (const part of srcset.split(',')) {
    const [url, descriptor = '1x'] = part.trim().split(/\s+/)
    const size = parseFloat(descriptor) * (descriptor.endsWith('x') ? 1000 : 1)
    if (url && (!best || size > best.size)) best = { url, size }
  }
  return best?.url
}

/**
 * Photos on a page worth showing the AI, best first: the page's share image, then the
 * content images, skipping logos, icons, tiny images, SVGs and GIFs.
 */
export function pickImages(html: string, pageUrl: string): string[] {
  const $ = cheerio.load(html)
  const found: string[] = []
  const add = (raw: string | undefined) => {
    if (!raw || raw.startsWith('data:')) return
    try {
      const url = new URL(raw.trim(), pageUrl)
      if (!/^https?:$/.test(url.protocol)) return
      if (/\.(svg|gif|ico)(\?|$)/i.test(url.pathname) || NOT_A_PHOTO.test(url.pathname)) return
      const clean = url.toString()
      if (!found.includes(clean)) found.push(clean)
    } catch {
      // not a usable address
    }
  }
  add($('meta[property="og:image"]').attr('content'))
  add($('meta[name="twitter:image"]').attr('content'))
  $('img').each((_, el) => {
    const img = $(el)
    const alt = img.attr('alt') ?? ''
    if (NOT_A_PHOTO.test(alt)) return
    const width = Number(img.attr('width'))
    const height = Number(img.attr('height'))
    if ((width && width < 300) || (height && height < 200)) return
    const srcset = img.attr('srcset') ?? img.attr('data-srcset')
    add((srcset && largestFromSrcset(srcset)) || img.attr('data-src') || img.attr('data-lazy-src') || img.attr('src'))
  })
  return found
}
