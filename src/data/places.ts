// The site's places, from generated files. Don't edit them by hand:
// - places.json: the Insider picks, from the owner's sheet (`npm run convert-picks`)
// - ai-places.json: AI-recommended places the owner kept in review (`npm run pipeline:merge`)
// - google-place-ids.json: each place's Google Place ID, for live photos and hours
//   (`npm run pipeline:place-ids`). Kept apart so the other two can be regenerated freely.
// - addresses.json: each place's street address from OpenStreetMap (`npm run pipeline:addresses`)
// - menu-links.json: the menu page on each venue's own site (`npm run pipeline:menus`);
//   null means checked, no menu link
import addressesJson from './addresses.json'
import aiPlacesJson from './ai-places.json'
import placeIds from './google-place-ids.json'
import menuLinksJson from './menu-links.json'
import placesJson from './places.json'
import type { MenuLink, Place } from './types.ts'

const ids: Record<string, string> = placeIds
const addresses: Record<string, string> = addressesJson
const menuLinks = menuLinksJson as Record<string, MenuLink | null>

/**
 * Websites we don't link to for now; the place stays on the list, without its "Website ↗" button.
 * Passione Vino's site showed online-casino spam on 29 Dec 2026, so it may be hacked (owner). Once it's
 * clean, take these out.
 */
const HIDDEN_WEBSITES = ['passione-vino-shoreditch', 'passione-vino-exmouth-market']

export const places: Place[] = ([...placesJson, ...aiPlacesJson] as Place[]).map((place) => ({
  ...place,
  ...(HIDDEN_WEBSITES.includes(place.id) && { websiteUrl: undefined }),
  ...(ids[place.id] && { googlePlaceId: ids[place.id] }),
  ...(addresses[place.id] && { address: addresses[place.id] }),
  ...(menuLinks[place.id] && { menu: menuLinks[place.id]! }),
}))
