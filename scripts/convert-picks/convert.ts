// Converts the rows of the Insider picks sheet (data/insider-picks.xlsx, "Picks" tab)
// into the site's places and the AI answer key.
//
// This file only transforms data (no file reading), so it is easy to test.
// run.ts does the reading and writing.

import type { BookingLabel, Place } from '../../src/data/types.ts'
import {
  CUISINE_GROUPS,
  OCCASIONS,
  PLACE_TYPES,
  PRICE_BANDS,
  ZONES,
  type CuisineGroup,
  type Occasion,
  type PlaceType,
  type PriceBand,
  type Zone,
} from '../../src/data/vocabulary.ts'

/** One row of the answer key: the owner's verdict and tags for a place, "yes" or "no". */
export type AnswerKeyEntry = {
  id: string
  name: string
  passesRule: boolean
  neighbourhood?: string
  zone?: Zone
  alsoInZone?: Zone
  placeType?: PlaceType
  cuisineGroup?: CuisineGroup
  occasions: Occasion[]
  priceBand?: PriceBand
  websiteUrl?: string
  note?: string
}

export type Problem = {
  /** The row number as shown in Excel. */
  row: number
  name: string
  message: string
}

export type ConvertResult = {
  places: Place[]
  answerKey: AnswerKeyEntry[]
  /** Problems that stop the conversion. */
  errors: Problem[]
  /** Things worth knowing that don't stop it (e.g. an empty note). */
  warnings: Problem[]
}

type Cell = string | number | boolean | Date | null | undefined

// Columns are found by the start of their header text, so they can be
// reordered in the sheet without breaking the converter.
const COLUMNS = {
  name: 'Name',
  passes: 'Passes the rule?',
  neighbourhood: 'Neighbourhood',
  zone: 'Zone *',
  zone2: 'Zone 2',
  placeType: 'Place type',
  cuisineGroup: 'Cuisine group',
  cuisineLabel: 'Cuisine label',
  occasion1: 'Occasion 1',
  occasion2: 'Occasion 2',
  occasion3: 'Occasion 3',
  occasion4: 'Occasion 4',
  occasion5: 'Occasion 5',
  priceBand: 'Price band',
  website: 'Website',
  booking: 'Booking link',
  buttonLabel: 'Button label',
  note: 'Your note',
  favourite: "Insider's pick?",
} as const
type ColumnKey = keyof typeof COLUMNS

// Columns a sheet may leave out. Older AI review sheets have no "Insider's pick?" column.
const OPTIONAL_COLUMNS: ColumnKey[] = ['favourite']

const OCCASION_COLUMNS: ColumnKey[] = ['occasion1', 'occasion2', 'occasion3', 'occasion4', 'occasion5']
const EXAMPLE_PREFIX = '(EXAMPLE)'

/** Turns a place name into a URL-friendly id: "51 Cave à Manger" → "51-cave-a-manger". */
export function makeId(name: string): string {
  return name
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '') // remove accents
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

/** The button label follows the links: a booking link means "Book a table on their site". */
export function bookingLabelFor(bookingUrl?: string, websiteUrl?: string): BookingLabel | undefined {
  if (bookingUrl) return 'Book a table on their site'
  if (websiteUrl) return 'Visit website'
  return undefined
}

/** A booking link the pipeline found on a venue's own website (`npm run pipeline:booking`). */
export type FoundBooking = { url: string; foundOn: string; via: string }

/**
 * Adds the booking links the pipeline found to places whose sheet row has none. A link the
 * owner entered in the sheet always wins and is never replaced.
 */
export function withFoundBookings<P extends Place>(places: P[], found: Record<string, FoundBooking>): P[] {
  return places.map((place) => {
    const link = found[place.id]
    if (place.bookingUrl || !link) return place
    return { ...place, bookingUrl: link.url, bookingLabel: bookingLabelFor(link.url, place.websiteUrl) }
  })
}

/** Finds an allowed value that differs only in case, spaces or underscores. */
export function suggest(value: string, allowed: readonly string[]): string | undefined {
  const simplify = (s: string) => s.toLowerCase().replace(/[\s_]+/g, '-')
  return allowed.find((option) => simplify(option) === simplify(value))
}

function text(cell: Cell): string | undefined {
  if (cell === null || cell === undefined) return undefined
  const value = String(cell).trim()
  return value === '' ? undefined : value
}

function isUrl(value: string): boolean {
  return /^https?:\/\/\S+$/.test(value)
}

export function convertPicks(rows: Cell[][]): ConvertResult {
  const result: ConvertResult = { places: [], answerKey: [], errors: [], warnings: [] }
  const [header, ...body] = rows
  if (!header) {
    result.errors.push({ row: 1, name: '', message: 'The sheet is empty.' })
    return result
  }

  // Work out which column holds what.
  const headerText = header.map((cell) => text(cell) ?? '')
  const columnIndex = {} as Record<ColumnKey, number>
  for (const [key, title] of Object.entries(COLUMNS) as [ColumnKey, string][]) {
    const index = headerText.findIndex((h) => h.startsWith(title))
    if (index === -1 && !OPTIONAL_COLUMNS.includes(key)) {
      result.errors.push({ row: 1, name: '', message: `Can't find the "${title}" column.` })
    }
    columnIndex[key] = index
  }
  if (result.errors.length > 0) return result

  const seenIds = new Map<string, number>()

  body.forEach((cells, i) => {
    const rowNumber = i + 2 // +1 for the header, +1 because Excel counts from 1
    const get = (key: ColumnKey) => text(cells[columnIndex[key]])
    const name = get('name')
    if (!name || name.startsWith(EXAMPLE_PREFIX)) return // blank or example row

    const errors: string[] = []
    const warn = (message: string) => result.warnings.push({ row: rowNumber, name, message })

    // Checks a value against a locked list; returns it typed, or records an error.
    function pick<T extends string>(key: ColumnKey, allowed: readonly T[], label: string): T | undefined {
      const value = get(key)
      if (value === undefined) return undefined
      if ((allowed as readonly string[]).includes(value)) return value as T
      const hint = suggest(value, allowed)
      errors.push(`'${value}' isn't a ${label}${hint ? ` — did you mean '${hint}'?` : '.'}`)
      return undefined
    }

    const passesText = get('passes')?.toLowerCase()
    if (passesText !== 'yes' && passesText !== 'no') {
      errors.push(`"Passes the rule?" must be yes or no (found '${get('passes') ?? 'nothing'}').`)
    }
    const passesRule = passesText === 'yes'

    const neighbourhood = get('neighbourhood')
    const zone = pick('zone', ZONES, 'zone')
    let alsoInZone = pick('zone2', ZONES, 'zone')
    if (alsoInZone && alsoInZone === zone) {
      warn('Zone 2 is the same as Zone, so it was ignored.')
      alsoInZone = undefined
    }
    const placeType = pick('placeType', PLACE_TYPES, 'place type')
    const cuisineGroup = pick('cuisineGroup', CUISINE_GROUPS, 'cuisine group')
    const priceBand = pick('priceBand', PRICE_BANDS, 'price band')

    const occasions: Occasion[] = []
    for (const key of OCCASION_COLUMNS) {
      const occasion = pick(key, OCCASIONS, 'occasion')
      if (occasion && !occasions.includes(occasion)) occasions.push(occasion)
    }
    // Keep occasions in the locked order, whatever order the columns used.
    occasions.sort((a, b) => OCCASIONS.indexOf(a) - OCCASIONS.indexOf(b))

    const websiteUrl = get('website')
    const bookingUrl = get('booking')
    for (const [label, url] of [['Website', websiteUrl], ['Booking link', bookingUrl]] as const) {
      if (url && !isUrl(url)) errors.push(`${label} '${url}' should start with http:// or https://.`)
    }

    // "Insider's pick?" marks the owner's favourites. Blank means no.
    const favouriteText = get('favourite')?.toLowerCase()
    if (favouriteText !== undefined && favouriteText !== 'yes' && favouriteText !== 'no') {
      errors.push(`"Insider's pick?" must be yes, no or blank (found '${get('favourite')}').`)
    }
    const favourite = passesRule && favouriteText === 'yes'
    if (!passesRule && favouriteText === 'yes') {
      warn(`Marked as an Insider's pick but doesn't pass the rule, so it was ignored.`)
    }

    const note = get('note')
    const id = makeId(name)
    const earlierRow = seenIds.get(id)
    if (earlierRow) errors.push(`Same id ("${id}") as row ${earlierRow}. Names must be unique.`)
    seenIds.set(id, rowNumber)

    if (passesRule) {
      // Fields every place on the site needs.
      if (!neighbourhood) errors.push('Neighbourhood is missing.')
      if (!get('zone')) errors.push('Zone is missing.')
      if (!get('placeType')) errors.push('Place type is missing.')
      if (!get('priceBand')) errors.push('Price band is missing.')
      if (occasions.length === 0 && !OCCASION_COLUMNS.some((k) => get(k))) {
        errors.push('Needs at least one occasion.')
      }
      if (!websiteUrl) errors.push('Website is missing.')
      if (!get('cuisineGroup')) warn('No cuisine group.')
      if (!note) warn('No note yet, so the card has no "why it\'s on the list" line.')

      const sheetLabel = get('buttonLabel')
      const label = bookingLabelFor(bookingUrl, websiteUrl)
      if (sheetLabel && label && sheetLabel !== label) {
        warn(`Button label '${sheetLabel}' doesn't match the links, so '${label}' is used.`)
      }
    }

    if (errors.length > 0) {
      for (const message of errors) result.errors.push({ row: rowNumber, name, message })
      return
    }

    result.answerKey.push({
      id,
      name,
      passesRule,
      neighbourhood,
      zone,
      alsoInZone,
      placeType,
      cuisineGroup,
      occasions,
      priceBand,
      websiteUrl,
      note,
    })

    if (passesRule) {
      // The checks above guarantee these are present.
      result.places.push({
        id,
        name,
        source: 'insider',
        placeType: placeType!,
        cuisineGroup,
        cuisineLabel: get('cuisineLabel'),
        zone: zone!,
        alsoInZone,
        neighbourhood: neighbourhood!,
        shortDescription: note,
        occasions,
        priceBand: priceBand!,
        websiteUrl,
        bookingUrl,
        bookingLabel: bookingLabelFor(bookingUrl, websiteUrl),
        ...(favourite ? { favourite: true } : {}),
      })
    }
  })

  return result
}
