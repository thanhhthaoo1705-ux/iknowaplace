// The shape of a place on the site (see "Place data" in docs/PRODUCT.md).
// Imports use the .ts extension so the offline scripts can share this file.
import type { CuisineGroup, Occasion, PlaceType, PriceBand, Zone } from './vocabulary.ts'

export type PlaceSource = 'insider' | 'ai'

export type BookingLabel = 'Book a table on their site' | 'Visit website'

/** A link to a venue's menu page. 'drinks' when a bar only publishes a drinks list. */
export type MenuLink = { url: string; kind: 'food' | 'drinks' }

export type Place = {
  /** Made from the name, e.g. "andrew-edmunds". Also the place's web address. */
  id: string
  name: string
  source: PlaceSource
  /** One of the owner's favourites: shown with the "Insider's pick" label (in place of "AI-recommended"). */
  favourite?: boolean
  placeType: PlaceType
  cuisineGroup?: CuisineGroup
  /** The specific cuisine shown on screen, e.g. "Vietnamese". */
  cuisineLabel?: string
  /** The main zone, shown on cards. */
  zone: Zone
  /** Borderline neighbourhoods also appear under this zone (e.g. Clerkenwell: Central + North). */
  alsoInZone?: Zone
  neighbourhood: string
  /** Street number and name, e.g. "46 Lexington Street", from OpenStreetMap (addresses.json). */
  address?: string
  /** The menu page on the venue's own site (menu-links.json). Missing when it has none. */
  menu?: MenuLink
  /** The "why it's on the list" line. */
  shortDescription?: string
  occasions: Occasion[]
  priceBand: PriceBand
  websiteUrl?: string
  bookingUrl?: string
  bookingLabel?: BookingLabel
  /** Used to load live photos, hours and rating from Google. Filled in by the pipeline. */
  googlePlaceId?: string
  ownPhotoUrl?: string
  ownPhotoCredit?: string
  /** AI-recommended places only: kept for review, never shown on the site. */
  aiConfidence?: number
  aiEvidence?: string
  osmId?: string
  addedOn?: string
  lastChecked?: string
}
