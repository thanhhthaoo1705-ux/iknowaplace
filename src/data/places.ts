// The site's places, from generated files. Don't edit them by hand:
// - places.json: the Insider picks, from the owner's sheet (`npm run convert-picks`)
// - ai-places.json: AI-recommended places the owner kept in review (`npm run pipeline:merge`)
// - google-place-ids.json: each place's Google Place ID, for live photos and hours
//   (`npm run pipeline:place-ids`). Kept apart so the other two can be regenerated freely.
import aiPlacesJson from './ai-places.json'
import placeIds from './google-place-ids.json'
import placesJson from './places.json'
import type { Place } from './types.ts'

const ids: Record<string, string> = placeIds

export const places: Place[] = ([...placesJson, ...aiPlacesJson] as Place[]).map((place) =>
  ids[place.id] ? { ...place, googlePlaceId: ids[place.id] } : place,
)
