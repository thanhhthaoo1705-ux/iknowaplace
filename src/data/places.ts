// The site's places, generated from the Insider picks sheet by `npm run convert-picks`
// (and later by the pipeline). Don't edit places.json by hand.
import placesJson from './places.json'
import type { Place } from './types.ts'

export const places = placesJson as Place[]
