// The site's places, from generated files. Don't edit them by hand:
// - places.json: the Insider picks, from the owner's sheet (`npm run convert-picks`)
// - ai-places.json: AI-recommended places the owner kept in review (`npm run pipeline:merge`)
// - google-place-ids.json: each place's Google Place ID, for live photos and hours
//   (`npm run pipeline:place-ids`). Kept apart so the other two can be regenerated freely.
// - addresses.json: each place's street address from OpenStreetMap (`npm run pipeline:addresses`)
import addressesJson from './addresses.json'
import aiPlacesJson from './ai-places.json'
import placeIds from './google-place-ids.json'
import placesJson from './places.json'
import type { Place } from './types.ts'

const ids: Record<string, string> = placeIds
const addresses: Record<string, string> = addressesJson

export const places: Place[] = ([...placesJson, ...aiPlacesJson] as Place[]).map((place) => ({
  ...place,
  ...(ids[place.id] && { googlePlaceId: ids[place.id] }),
  ...(addresses[place.id] && { address: addresses[place.id] }),
}))
