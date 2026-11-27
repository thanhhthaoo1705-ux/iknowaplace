// Which zone (Central, North, East, South, West) a discovered place belongs to.
//
// If its neighbourhood is already on the site, we reuse the owner's choice (including the
// second zone for borderline areas like Clerkenwell). Otherwise we fall back to a default
// zone for the borough, and the place's zone can be corrected during review.

import type { Zone } from '../../src/data/vocabulary.ts'

export const BOROUGH_ZONES: Record<string, Zone> = {
  'City of London': 'Central',
  'City of Westminster': 'Central',
  'London Borough of Camden': 'North',
  'London Borough of Islington': 'North',
  'London Borough of Haringey': 'North',
  'London Borough of Barnet': 'North',
  'London Borough of Enfield': 'North',
  'London Borough of Brent': 'North',
  'London Borough of Hackney': 'East',
  'London Borough of Tower Hamlets': 'East',
  'London Borough of Newham': 'East',
  'London Borough of Waltham Forest': 'East',
  'London Borough of Redbridge': 'East',
  'London Borough of Barking and Dagenham': 'East',
  'London Borough of Havering': 'East',
  'London Borough of Lambeth': 'South',
  'London Borough of Southwark': 'South',
  'London Borough of Wandsworth': 'South',
  'London Borough of Lewisham': 'South',
  'Royal Borough of Greenwich': 'South',
  'London Borough of Croydon': 'South',
  'London Borough of Merton': 'South',
  'London Borough of Sutton': 'South',
  'London Borough of Bromley': 'South',
  'London Borough of Bexley': 'South',
  'Royal Borough of Kingston upon Thames': 'South',
  'Royal Borough of Kensington and Chelsea': 'West',
  'London Borough of Hammersmith and Fulham': 'West',
  'London Borough of Ealing': 'West',
  'London Borough of Hounslow': 'West',
  'London Borough of Richmond upon Thames': 'West',
  'London Borough of Hillingdon': 'West',
  'London Borough of Harrow': 'West',
}

export const BOROUGHS = Object.keys(BOROUGH_ZONES)

/** "London Borough of Hackney" → "Hackney", "City of Westminster" → "Westminster". */
export function shortBoroughName(borough: string): string {
  return borough.replace(/^(London Borough of|Royal Borough of|City of)\s+/, '')
}

export type KnownZones = Map<string, { zone: Zone; alsoInZone?: Zone }>

/** Neighbourhood → zone(s), as already chosen on the site. */
export function knownZones(places: { neighbourhood: string; zone: Zone; alsoInZone?: Zone }[]): KnownZones {
  const map: KnownZones = new Map()
  for (const p of places) {
    if (!map.has(p.neighbourhood)) map.set(p.neighbourhood, { zone: p.zone, alsoInZone: p.alsoInZone })
  }
  return map
}

export function zoneFor(neighbourhood: string, borough: string, known: KnownZones): { zone: Zone; alsoInZone?: Zone } {
  return known.get(neighbourhood) ?? { zone: BOROUGH_ZONES[borough] ?? 'Central' }
}
