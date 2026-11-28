// The site's places, from two generated files. Don't edit either by hand:
// - places.json: the Insider picks, from the owner's sheet (`npm run convert-picks`)
// - ai-places.json: AI-recommended places the owner kept in review (`npm run pipeline:merge`)
import aiPlacesJson from './ai-places.json'
import placesJson from './places.json'
import type { Place } from './types.ts'

export const places = [...placesJson, ...aiPlacesJson] as Place[]
