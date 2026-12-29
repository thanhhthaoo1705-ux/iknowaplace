// Stage 8 — menu links: the small "See the menu ↗" on a place's panel.
//
//   npm run pipeline:menus
//
// For each place without a menu link yet, reads the venue's homepage (politely, respecting
// robots.txt), finds its menu page and opens it once to check it works. Only a page on the venue's
// own site counts: never a PDF or picture, because those addresses change with the menu. We only
// link to the menu; nothing on it is stored. A place with no menu page simply gets no link.
// Links added or corrected by hand in src/data/menu-links.json are kept, and null there means
// "checked: no menu link", so a rerun doesn't bring a wrong one back. To look one up again,
// delete its entry and rerun. Check new links by eye: a few are always shops, events or another branch.

import * as cheerio from 'cheerio'
import { existsSync } from 'node:fs'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import type { MenuLink, Place } from '../../src/data/types.ts'
import { AI_PLACES_FILE, CACHE_DIR, PLACES_FILE, ROOT } from './config.ts'
import { PoliteFetcher } from './fetcher.ts'
import { isOwnWebsite } from './web.ts'

export const MENU_LINKS_FILE = resolve(ROOT, 'src/data/menu-links.json')
const CHECK_FILE = resolve(CACHE_DIR, 'menu-check.json')
/** Sites read at the same time. Places that share a site are read one after another. */
const WORKERS = 40

type VenueInfo = Pick<Place, 'placeType' | 'neighbourhood'>

const FILE = /\.(pdf|jpe?g|png|gif|webp|zip|docx?)$/i
const MENU = /\b(menus?|food|a la carte|carte)\b/
const DRINKS = /\b(drinks?|cocktails?|wines?|wine list|bar menu)\b/
/** Menus for something other than an ordinary visit. */
const OTHER = /\b(gifts?|vouchers?|christmas|xmas|festive|new years?|valentines?|mothers day|groups?|private|events?|part(y|ies)|weddings?|catering|delivery|deliveroo|takeaway|kids|childrens?|allergens?|shop|blog|news|press|jobs|careers|book|booking|reservations?|sunday|brunch|breakfast|lunch|desserts?|puddings?)\b/

/** "/À-la-carte_Menus" → "a la carte menus", so words can be matched whole. */
const words = (s: string) => {
  let text = s
  try {
    text = decodeURIComponent(s)
  } catch {
    // A stray % in an address: match it as it is.
  }
  return text.normalize('NFD').replace(/[\u0300-\u036f'’]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
}
const site = (url: URL) => url.hostname.replace(/^www\./, '')
const trimmed = (path: string) => path.replace(/\/+$/, '')

/** The menu links on a page, best first. */
export function menuCandidates(html: string, pageUrl: string, website: string, venue: VenueInfo): MenuLink[] {
  const $ = cheerio.load(html)
  const page = new URL(pageUrl)
  // A branch's own page on a group's site, e.g. "/restaurants/soho".
  const branch = trimmed(new URL(website).pathname)
  const area = words(venue.neighbourhood)
  const found = new Map<string, { link: MenuLink; score: number }>()

  $('a[href], media-item[href]').each((_, el) => {
    let url: URL
    try {
      url = new URL($(el).attr('href')!.trim(), page)
    } catch {
      return
    }
    if (!/^https?:$/.test(url.protocol) || site(url) !== site(page) || FILE.test(url.pathname)) return
    const samePage = trimmed(url.pathname) === trimmed(page.pathname)
    if (samePage) {
      // Only a section that really exists ("#menu"), not a button that opens the site's navigation.
      const id = url.hash.slice(1)
      if (!id || !MENU.test(words(id)) || /\b(nav|mobile|toggle|main|open|header)\b/.test(words(id))) return
      if (!$('[id]').toArray().some((e) => $(e).attr('id') === id)) return
    } else {
      url.hash = ''
      if (!trimmed(url.pathname)) return
    }

    const text = words($(el).text()).slice(0, 60)
    const path = words(url.pathname + url.hash)
    const label = `${text} ${path}`
    const isMenu = MENU.test(label)
    const isDrinks = DRINKS.test(label)
    if ((!isMenu && !isDrinks) || OTHER.test(label)) return
    const drinksOnly = isDrinks && !/\bfood\b/.test(label)
    // A restaurant's wine list alone doesn't answer "what's the food like?".
    if (drinksOnly && venue.placeType === 'restaurant') return

    let score = drinksOnly ? 0 : 10
    if (/^(our |the |view |see )*(food )?menus?$/.test(text)) score += 4
    if (/\bmenus?\b/.test(path)) score += 3
    if (label.includes(area)) score += 6
    if (branch && url.pathname.startsWith(`${branch}/`)) score += 8
    score -= trimmed(url.pathname).split('/').length // The overview page rather than one menu in it.
    const address = url.toString()
    if (score > (found.get(address)?.score ?? -Infinity)) {
      found.set(address, { link: { url: address, kind: drinksOnly ? 'drinks' : 'food' }, score })
    }
  })
  return [...found.values()].sort((a, b) => b.score - a.score).map((f) => f.link)
}

/** Whether the opened menu page is still a page of its own (some sites send old addresses home). */
export function isMenuPage(finalUrl: string, website: string): boolean {
  const url = new URL(finalUrl)
  const home = new URL(website)
  return site(url) === site(home) && !FILE.test(url.pathname) && !!trimmed(url.pathname) && trimmed(url.pathname) !== trimmed(home.pathname)
}

type Check = { name: string; website: string; menu?: MenuLink; problem?: string; others?: string[] }

export async function findMenu(fetcher: Pick<PoliteFetcher, 'get'>, place: VenueInfo & { websiteUrl: string }): Promise<Pick<Check, 'menu' | 'problem' | 'others'>> {
  const home = await fetcher.get(place.websiteUrl)
  if (!home.ok) return { problem: home.reason }
  const candidates = menuCandidates(home.html, home.url, place.websiteUrl, place)
  const others = candidates.map((c) => c.url)
  for (const link of candidates.slice(0, 2)) {
    if (new URL(link.url).hash) return { menu: link, others }
    const page = await fetcher.get(link.url)
    if (page.ok && isMenuPage(page.url, home.url)) return { menu: link, others }
  }
  return { others }
}

async function main() {
  const places: Place[] = [
    ...JSON.parse(await readFile(PLACES_FILE, 'utf8')),
    ...JSON.parse(await readFile(AI_PLACES_FILE, 'utf8')),
  ]
  const links: Record<string, MenuLink | null> = existsSync(MENU_LINKS_FILE) ? JSON.parse(await readFile(MENU_LINKS_FILE, 'utf8')) : {}
  const checks: Record<string, Check> = {}

  // One group per site, so a restaurant group's site is never asked for two pages at once.
  const groups = new Map<string, Place[]>()
  for (const p of places) {
    if (p.id in links || !p.websiteUrl || !isOwnWebsite(p.websiteUrl)) continue
    const key = site(new URL(p.websiteUrl))
    groups.set(key, [...(groups.get(key) ?? []), p])
  }
  const queue = [...groups.values()].sort((a, b) => b.length - a.length)
  const fetcher = new PoliteFetcher()
  const worker = async () => {
    for (let group = queue.shift(); group; group = queue.shift()) {
      for (const p of group) {
        const result = await findMenu(fetcher, { ...p, websiteUrl: p.websiteUrl! })
        checks[p.id] = { name: p.name, website: p.websiteUrl!, ...result }
        if (result.menu) links[p.id] = result.menu
      }
    }
  }
  await Promise.all(Array.from({ length: WORKERS }, worker))

  // Same order as the places, so the file's diffs stay readable.
  const sorted = Object.fromEntries(places.filter((p) => p.id in links).map((p) => [p.id, links[p.id]]))
  await writeFile(MENU_LINKS_FILE, JSON.stringify(sorted, null, 2) + '\n')
  await mkdir(CACHE_DIR, { recursive: true })
  await writeFile(CHECK_FILE, JSON.stringify(checks, null, 2))
  const all = Object.values(checks)
  console.log(`${Object.values(sorted).filter(Boolean).length} of ${places.length} places have a menu link.`)
  console.log(`Checked now: ${all.length}; no menu page found: ${all.filter((c) => !c.menu && !c.problem).length}; site couldn't be read: ${all.filter((c) => c.problem).length}.`)
}

if (import.meta.main) await main()
