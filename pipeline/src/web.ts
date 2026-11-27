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
const BOOKING_HOSTS = ['opentable.', 'sevenrooms.com', 'resy.com', 'designmynight.com', 'quandoo.', 'bookatable.', 'thefork.', 'exploretock.com', 'tock.com', 'resdiary.com', 'tablein.com', 'collinsbookings.com']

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
export function pickPages(html: string, pageUrl: string, max = 2): string[] {
  const $ = cheerio.load(html)
  const base = new URL(pageUrl)
  const about: string[] = []
  const menu: string[] = []
  $('a[href]').each((_, el) => {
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
  /** 'platform' = a booking platform (trusted); 'own-page' = the site's own page (owner confirms in review). */
  kind: 'platform' | 'own-page'
}

const WALK_IN = /first[- ]come|walk[- ]?ins?|no[- ]book|don'?t take (bookings|reservations)/i

/**
 * A link to the venue's booking page, if there is one. Booking platforms win; otherwise a
 * "book"/"reserve" page on the venue's own site, unless it's about walk-ins.
 */
export function findBookingLink(html: string, pageUrl: string): BookingLink | undefined {
  const $ = cheerio.load(html)
  const base = new URL(pageUrl)
  let platform: string | undefined
  let ownPage: string | undefined
  $('a[href]').each((_, el) => {
    const href = $(el).attr('href')?.trim() ?? ''
    let url: URL
    try {
      url = new URL(href, base)
    } catch {
      return
    }
    if (!/^https?:$/.test(url.protocol)) return
    const host = url.hostname.toLowerCase()
    if (!platform && hostMatches(host, BOOKING_HOSTS)) platform = url.toString()
    const label = `${$(el).text()} ${url.pathname}`
    const looksLikeBooking = /\b(book(ings?)?|reserv(e|ations?))\b/i.test(label) || /book|reserv/i.test(url.pathname)
    if (!ownPage && sameSite(url, base) && looksLikeBooking && !WALK_IN.test(label)) ownPage = url.toString()
  })
  if (platform) return { url: platform, kind: 'platform' }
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
