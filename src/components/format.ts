import type { Place } from '../data/types'
import { PLACE_TYPE_LABELS } from '../data/vocabulary'

/** "Soho · Wine bar · ££" */
export function placeMeta(place: Place): string {
  return [place.neighbourhood, PLACE_TYPE_LABELS[place.placeType], place.priceBand].join(' · ')
}
