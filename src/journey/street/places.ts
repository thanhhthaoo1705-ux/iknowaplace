// The site's places in the short form the street engine (ported from the prototype) reads.
// Same fields as the prototype's tools/sync_places.py writes, plus the site's id.
import type { Place } from '../../data/types.ts'
import { PLACE_TYPE_LABELS } from '../../data/vocabulary.ts'
import type { ShortPlace } from './engine.js'

export function toShortPlace(p: Place): ShortPlace {
  return {
    id: p.id,
    n: p.name,
    nb: p.neighbourhood,
    a: p.address ?? '',
    z: p.zone,
    z2: p.alsoInZone ?? '',
    t: PLACE_TYPE_LABELS[p.placeType],
    g: p.cuisineGroup ?? '',
    c: p.cuisineLabel ?? '',
    p: p.priceBand,
    o: p.occasions,
    d: p.shortDescription ?? '',
    f: !!p.favourite,
    ai: p.source === 'ai',
    b: p.bookingUrl ?? '',
    w: p.websiteUrl ?? '',
    m: p.menu?.url ?? '',
    md: p.menu?.kind === 'drinks',
    gid: p.googlePlaceId ?? '',
  }
}
