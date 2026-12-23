import { describe, expect, it } from 'vitest'
import { distanceKm, nearestNeighbourhood, normaliseWebsite, toCandidate, websiteKey, type OsmElement } from './osm.ts'
import { venuesQuery } from './overpass.ts'
import { asKnown, candidateCuisineGroup, countSite, gapScore, likePicksScore, profilePicks, removeDuplicates, removeKnown, shortlist, thinSpots, type Candidate } from './shortlist.ts'
import { knownZones, shortBoroughName, zoneFor } from './zones.ts'

const HACKNEY = 'London Borough of Hackney'

function element(tags: Record<string, string>, extra: Partial<OsmElement> = {}): OsmElement {
  return { type: 'node', id: 1, lat: 51.54, lon: -0.06, tags: { amenity: 'restaurant', name: 'Candle Room', website: 'candleroom.co.uk', ...tags }, ...extra }
}

describe('toCandidate', () => {
  it('keeps a named restaurant, bar or pub with a website', () => {
    expect(toCandidate(element({}), HACKNEY)).toMatchObject({
      osmId: 'node/1',
      name: 'Candle Room',
      amenity: 'restaurant',
      website: 'https://candleroom.co.uk/',
      borough: HACKNEY,
    })
  })

  it('uses the centre of buildings and areas', () => {
    const way = element({}, { type: 'way', id: 9, lat: undefined, lon: undefined, center: { lat: 51.5, lon: -0.1 } })
    expect(toCandidate(way, HACKNEY)).toMatchObject({ osmId: 'way/9', lat: 51.5, lon: -0.1 })
  })

  it('skips chains, cafés, closed venues and places without a name or website', () => {
    expect(toCandidate(element({ brand: 'Pizza Express' }), HACKNEY)).toBeUndefined()
    expect(toCandidate(element({ 'brand:wikidata': 'Q123' }), HACKNEY)).toBeUndefined()
    expect(toCandidate(element({ amenity: 'cafe' }), HACKNEY)).toBeUndefined()
    expect(toCandidate(element({ disused: 'yes' }), HACKNEY)).toBeUndefined()
    expect(toCandidate(element({ name: '' }), HACKNEY)).toBeUndefined()
    expect(toCandidate(element({ website: '' }), HACKNEY)).toBeUndefined()
  })

  it('falls back to contact:website', () => {
    const tags = { website: '', 'contact:website': 'https://bar.example.com' }
    expect(toCandidate(element(tags), HACKNEY)?.website).toBe('https://bar.example.com/')
  })
})

describe('normaliseWebsite and websiteKey', () => {
  it('adds https, keeps the first of several addresses, and rejects junk', () => {
    expect(normaliseWebsite('www.example.com')).toBe('https://www.example.com/')
    expect(normaliseWebsite('https://a.com; https://b.com')).toBe('https://a.com/')
    expect(normaliseWebsite('not a url')).toBeUndefined()
    expect(normaliseWebsite(undefined)).toBeUndefined()
  })

  it('treats www, case and trailing slashes as the same site', () => {
    expect(websiteKey('https://www.Example.com/about/')).toBe(websiteKey('http://example.com/about'))
    expect(websiteKey('https://example.com/')).toBe('example.com')
  })
})

describe('neighbourhoods', () => {
  const soho = { name: 'Soho', lat: 51.5136, lon: -0.1365 }
  const coventGarden = { name: 'Covent Garden', lat: 51.5117, lon: -0.124 }

  it('measures distance in kilometres', () => {
    expect(distanceKm(soho, coventGarden)).toBeGreaterThan(0.8)
    expect(distanceKm(soho, coventGarden)).toBeLessThan(1)
  })

  it('picks the closest named neighbourhood within the limit', () => {
    const nearSoho = { lat: 51.5138, lon: -0.135 }
    expect(nearestNeighbourhood(nearSoho, [coventGarden, soho], 1.5)).toBe('Soho')
    expect(nearestNeighbourhood({ lat: 51.7, lon: -0.1 }, [soho], 1.5)).toBeUndefined()
  })
})

describe('zones', () => {
  const known = knownZones([
    { neighbourhood: 'Clerkenwell', zone: 'Central', alsoInZone: 'North' },
    { neighbourhood: 'Soho', zone: 'Central' },
  ])

  it("reuses the owner's zone for neighbourhoods already on the site", () => {
    expect(zoneFor('Clerkenwell', 'London Borough of Islington', known)).toEqual({ zone: 'Central', alsoInZone: 'North' })
  })

  it("otherwise uses the borough's default zone", () => {
    expect(zoneFor('Dalston', HACKNEY, known)).toEqual({ zone: 'East' })
  })

  it('shortens borough names', () => {
    expect(shortBoroughName(HACKNEY)).toBe('Hackney')
    expect(shortBoroughName('Royal Borough of Greenwich')).toBe('Greenwich')
    expect(shortBoroughName('City of Westminster')).toBe('Westminster')
    expect(shortBoroughName('City of London')).toBe('London')
  })
})

function candidate(overrides: Partial<Candidate> & Pick<Candidate, 'osmId'>): Candidate {
  return {
    name: overrides.osmId,
    amenity: 'restaurant',
    website: `https://${overrides.osmId.replace('/', '-')}.example.com/`,
    lat: 51.5,
    lon: -0.1,
    borough: HACKNEY,
    neighbourhood: 'Dalston',
    zone: 'East',
    ...overrides,
  }
}

describe('removeKnown and removeDuplicates', () => {
  it('drops places already on the site by OSM id, website or name', () => {
    const list = [
      candidate({ osmId: 'node/1' }),
      candidate({ osmId: 'node/2', website: 'https://www.primeur.co.uk/' }),
      candidate({ osmId: 'node/3', name: 'The Holly Bush' }),
      candidate({ osmId: 'node/4' }),
    ]
    const known = [
      { name: 'Elsewhere', osmId: 'node/1' },
      { name: 'Primeur', websiteUrl: 'https://primeur.co.uk' },
      { name: 'Holly Bush' },
    ]
    expect(removeKnown(list, known).map((c) => c.osmId)).toEqual(['node/4'])
  })

  it('drops venues shortlisted in an earlier round', () => {
    const earlier = [candidate({ osmId: 'node/7', name: 'Old Round Bar' })]
    const list = [candidate({ osmId: 'node/7', name: 'Old Round Bar' }), candidate({ osmId: 'node/8', name: 'Brand New Bar', website: 'https://new.example' })]
    expect(removeKnown(list, earlier.map(asKnown)).map((c) => c.osmId)).toEqual(['node/8'])
  })

  it('drops the same venue listed twice', () => {
    const list = [
      candidate({ osmId: 'node/1', website: 'https://a.com/' }),
      candidate({ osmId: 'way/1', website: 'https://www.a.com' }),
      candidate({ osmId: 'node/2', name: 'Bar X' }),
      candidate({ osmId: 'way/2', name: 'Bar X' }),
    ]
    expect(removeDuplicates(list).map((c) => c.osmId)).toEqual(['node/1', 'node/2'])
  })
})

describe('gap scoring and shortlist', () => {
  const counts = countSite([
    ...Array.from({ length: 10 }, () => ({ zone: 'Central' as const, neighbourhood: 'Soho' })),
    { zone: 'East' as const, neighbourhood: 'Hackney' },
  ])
  const rules = { size: 4, typeShares: { restaurant: 0.5, bar: 0.25, pub: 0.25 }, maxZoneShare: 1, maxPerNeighbourhood: 8 }

  it('scores thin zones and near-chip neighbourhoods higher', () => {
    expect(gapScore(candidate({ osmId: 'n/1', zone: 'Central', neighbourhood: 'Soho' }), counts)).toBe(0)
    expect(gapScore(candidate({ osmId: 'n/2', zone: 'East' }), counts)).toBe(0.27)
    expect(gapScore(candidate({ osmId: 'n/3', zone: 'East', amenity: 'pub' }), counts)).toBe(0.27)
    expect(gapScore(candidate({ osmId: 'n/4', zone: 'East', neighbourhood: 'Hackney' }), counts)).toBe(0.57)
  })

  describe('thin occasion cells', () => {
    // Central is full of everything; South has no special-occasion places; North has no just-me ones.
    const site = countSite([
      ...Array.from({ length: 6 }, () => ({ zone: 'Central' as const, neighbourhood: 'Soho', occasions: ['special-occasion', 'just-me'] as const })),
      ...Array.from({ length: 6 }, () => ({ zone: 'South' as const, neighbourhood: 'Peckham', occasions: ['just-me'] as const })),
      ...Array.from({ length: 6 }, () => ({ zone: 'North' as const, neighbourhood: 'Islington', occasions: ['special-occasion'] as const })),
    ])

    it('bets on special occasion for restaurants and just me for bars', () => {
      const southRestaurant = gapScore(candidate({ osmId: 'n/1', zone: 'South', neighbourhood: 'Peckham' }), site)
      const southBar = gapScore(candidate({ osmId: 'n/2', zone: 'South', neighbourhood: 'Peckham', amenity: 'bar' }), site)
      const northBar = gapScore(candidate({ osmId: 'n/3', zone: 'North', neighbourhood: 'Islington', amenity: 'bar' }), site)
      const centralRestaurant = gapScore(candidate({ osmId: 'n/4', zone: 'Central', neighbourhood: 'Soho' }), site)
      expect(southRestaurant).toBe(0.7) // South has no special-occasion places
      expect(southBar).toBe(0) // …but plenty of just-me ones, and the same number of places as Central
      expect(northBar).toBe(0.7)
      expect(centralRestaurant).toBe(0)
    })

    it('lists the cells with at most half of the fullest zone', () => {
      expect(thinSpots(site)).toEqual(
        expect.arrayContaining([
          { zone: 'South', occasion: 'special-occasion' },
          { zone: 'North', occasion: 'just-me' },
        ]),
      )
      expect(thinSpots(site)).not.toContainEqual({ zone: 'Central', occasion: 'special-occasion' })
    })
  })

  it('keeps the mix of types, even when one type scores better', () => {
    const pubs = ['A', 'B', 'C', 'D'].map((name, i) => candidate({ osmId: `p/${i}`, amenity: 'pub', name }))
    const restaurants = ['E', 'F'].map((name, i) => candidate({ osmId: `r/${i}`, name, zone: 'Central', neighbourhood: 'Soho' }))
    const bar = candidate({ osmId: 'b/1', amenity: 'bar', name: 'G', zone: 'Central', neighbourhood: 'Soho' })
    const picked = shortlist([...pubs, ...restaurants, bar], counts, rules)
    expect(picked.map((c) => c.amenity).sort()).toEqual(['bar', 'pub', 'restaurant', 'restaurant'])
  })

  it('fills spare places from other types when one type runs out', () => {
    const pubs = ['A', 'B', 'C', 'D'].map((name, i) => candidate({ osmId: `p/${i}`, amenity: 'pub', name }))
    expect(shortlist(pubs, counts, rules)).toHaveLength(4)
  })

  it('stops one zone or neighbourhood taking over, and is deterministic', () => {
    const east = ['A', 'B', 'C'].map((name, i) => candidate({ osmId: `e/${i}`, name }))
    const central = candidate({ osmId: 'c/1', name: 'Z', zone: 'Central', neighbourhood: 'Soho' })
    const capped = shortlist([...east, central], counts, { ...rules, maxZoneShare: 0.5 })
    expect(capped.map((c) => c.name)).toEqual(['A', 'B', 'Z'])
    const perHood = shortlist(east, counts, { ...rules, maxPerNeighbourhood: 2 })
    expect(perHood.map((c) => c.name)).toEqual(['A', 'B'])
  })
})

describe('venuesQuery', () => {
  it('asks for restaurants, bars and pubs with a website, skipping chains, in one borough', () => {
    const q = venuesQuery(HACKNEY)
    expect(q).toContain('area["name"="London Borough of Hackney"]')
    expect(q).toContain('restaurant|bar|pub')
    expect(q).toContain('[!"brand"]')
    expect(q).toContain('["contact:website"]')
  })
})

describe('likePicksScore', () => {
  const cand = (over: Partial<Candidate>): Candidate =>
    ({ osmId: 'node/1', name: 'X', amenity: 'restaurant', neighbourhood: 'Soho', zone: 'Central', ...over }) as Candidate
  const profile = profilePicks([
    { neighbourhood: 'Soho', zone: 'Central', cuisineGroup: 'French' },
    { neighbourhood: 'Soho', zone: 'Central', cuisineGroup: 'French' },
    { neighbourhood: 'Hackney', zone: 'East', cuisineGroup: 'Bar' },
  ])

  it('scores highest where the picks cluster and for their main cuisine', () => {
    expect(likePicksScore(cand({ osmCuisine: 'french' }), profile)).toBe(1)
    expect(likePicksScore(cand({ osmCuisine: 'indian', neighbourhood: 'Peckham', zone: 'South' }), profile)).toBe(0)
  })

  it('counts an unknown cuisine a little, bars as "Bar" and pubs as British', () => {
    expect(likePicksScore(cand({}), profile)).toBe(0.68) // 0.45 + 0.15 + 0.4 × 0.2
    expect(candidateCuisineGroup({ amenity: 'bar' })).toBe('Bar')
    expect(candidateCuisineGroup({ amenity: 'pub' })).toBe('British & Irish')
    expect(candidateCuisineGroup({ amenity: 'restaurant', osmCuisine: 'regional;italian' })).toBe('Italian & pizza')
  })

  it('can replace the gap score in the shortlist', () => {
    const list = [cand({ osmId: 'node/2', name: 'B', osmCuisine: 'indian', neighbourhood: 'Peckham', zone: 'South' }), cand({ osmId: 'node/3', name: 'A', osmCuisine: 'french' })]
    const rules = { size: 1, typeShares: { restaurant: 1, bar: 0, pub: 0 }, maxZoneShare: 1, maxPerNeighbourhood: 5 }
    expect(shortlist(list, countSite([]), rules, (c) => likePicksScore(c, profile)).map((c) => c.name)).toEqual(['A'])
  })
})
