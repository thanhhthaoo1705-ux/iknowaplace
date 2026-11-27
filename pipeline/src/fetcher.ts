// Polite page fetching: checks robots.txt once per site, waits between requests to the
// same site (longer if the site asks), identifies itself, and only accepts HTML pages.

import { USER_AGENT } from './config.ts'
import { robotsRules, type RobotsRules } from './web.ts'

/** Minimum pause between two requests to the same site. */
const SAME_SITE_PAUSE_MS = 3_000
/** We honour a site's Crawl-delay up to this many seconds (longer and we skip the site). */
const MAX_CRAWL_DELAY_S = 20
const TIMEOUT_MS = 15_000
const MAX_BYTES = 8_000_000

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

const MAX_IMAGE_BYTES = 3_000_000
const MIN_IMAGE_BYTES = 15_000
const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp']

export type ImageResult = { ok: true; bytes: Buffer; mimeType: string } | { ok: false; reason: string }

export type FetchResult =
  | { ok: true; url: string; html: string }
  | { ok: false; reason: string }

export class PoliteFetcher {
  private robots = new Map<string, RobotsRules>()
  private lastRequest = new Map<string, number>()

  private async wait(host: string, extraSeconds = 0) {
    const pause = Math.max(SAME_SITE_PAUSE_MS, extraSeconds * 1000)
    const since = Date.now() - (this.lastRequest.get(host) ?? 0)
    if (since < pause) await sleep(pause - since)
    this.lastRequest.set(host, Date.now())
  }

  private async rulesFor(url: URL): Promise<RobotsRules> {
    const key = url.origin
    const known = this.robots.get(key)
    if (known) return known
    const robotsUrl = `${url.origin}/robots.txt`
    await this.wait(url.hostname)
    let rules: RobotsRules
    try {
      const response = await fetch(robotsUrl, {
        headers: { 'User-Agent': USER_AGENT },
        signal: AbortSignal.timeout(TIMEOUT_MS),
      })
      rules = robotsRules(robotsUrl, response.status, response.ok ? await response.text() : '')
    } catch {
      rules = robotsRules(robotsUrl, 'error', '')
    }
    this.robots.set(key, rules)
    return rules
  }

  async get(address: string): Promise<FetchResult> {
    let url: URL
    try {
      url = new URL(address)
    } catch {
      return { ok: false, reason: 'not a valid address' }
    }
    const rules = await this.rulesFor(url)
    if (!rules.allows(url.toString())) return { ok: false, reason: 'robots.txt asks us not to read this page' }
    if ((rules.crawlDelaySeconds ?? 0) > MAX_CRAWL_DELAY_S) return { ok: false, reason: 'site asks for a very long crawl delay' }

    await this.wait(url.hostname, rules.crawlDelaySeconds)
    try {
      const response = await fetch(url, {
        headers: { 'User-Agent': USER_AGENT, Accept: 'text/html' },
        redirect: 'follow',
        signal: AbortSignal.timeout(TIMEOUT_MS),
      })
      if (!response.ok) return { ok: false, reason: `HTTP ${response.status}` }
      const type = response.headers.get('content-type') ?? ''
      if (!type.includes('html')) return { ok: false, reason: `not a web page (${type || 'unknown type'})` }
      const html = await response.text()
      if (html.length > MAX_BYTES) return { ok: false, reason: 'page too large' }
      // A redirect to another site (e.g. a booking platform) is checked against that site's robots.txt too.
      const finalUrl = new URL(response.url || url.toString())
      if (finalUrl.origin !== url.origin && !(await this.rulesFor(finalUrl)).allows(finalUrl.toString())) {
        return { ok: false, reason: 'redirected to a page robots.txt disallows' }
      }
      return { ok: true, url: finalUrl.toString(), html }
    } catch (error) {
      return { ok: false, reason: error instanceof Error ? error.message : String(error) }
    }
  }

  /** Downloads one photo (JPEG, PNG or WebP), with the same robots.txt checks and pauses. */
  async getImage(address: string): Promise<ImageResult> {
    let url: URL
    try {
      url = new URL(address)
    } catch {
      return { ok: false, reason: 'not a valid address' }
    }
    const rules = await this.rulesFor(url)
    if (!rules.allows(url.toString())) return { ok: false, reason: 'robots.txt disallows' }
    if ((rules.crawlDelaySeconds ?? 0) > MAX_CRAWL_DELAY_S) return { ok: false, reason: 'crawl delay too long' }
    await this.wait(url.hostname, rules.crawlDelaySeconds)
    try {
      const response = await fetch(url, {
        headers: { 'User-Agent': USER_AGENT, Accept: 'image/jpeg,image/png,image/webp' },
        signal: AbortSignal.timeout(TIMEOUT_MS),
      })
      if (!response.ok) return { ok: false, reason: `HTTP ${response.status}` }
      const mimeType = (response.headers.get('content-type') ?? '').split(';')[0].trim()
      if (!IMAGE_TYPES.includes(mimeType)) return { ok: false, reason: `not a photo (${mimeType || 'unknown'})` }
      const bytes = Buffer.from(await response.arrayBuffer())
      if (bytes.length > MAX_IMAGE_BYTES) return { ok: false, reason: 'photo too large' }
      if (bytes.length < MIN_IMAGE_BYTES) return { ok: false, reason: 'too small to be a photo of the room' }
      return { ok: true, bytes, mimeType }
    } catch (error) {
      return { ok: false, reason: error instanceof Error ? error.message : String(error) }
    }
  }
}
