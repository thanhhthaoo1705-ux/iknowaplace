import { describe, expect, it } from 'vitest'
import { ANYWHERE, NO_FILTERS, type Query } from './listing.ts'
import { areaLabel, paramsToQuery, queryToParams, resultsPath, slug } from './url.ts'

describe('slug', () => {
  it('makes readable web-address words', () => {
    expect(slug('British & Irish')).toBe('british-and-irish')
    expect(slug('Italian & pizza')).toBe('italian-and-pizza')
    expect(slug('North')).toBe('north')
  })
})

describe('search ↔ web address', () => {
  const full: Query = {
    occasion: 'date-night',
    area: { kind: 'neighbourhood', neighbourhood: 'Covent Garden' },
    filters: { maxPrice: '£££', cuisines: ['British & Irish', 'Bar'], types: ['wine-bar'] },
  }

  it('writes a readable address', () => {
    expect(resultsPath(full)).toBe(
      '/results?occasion=date-night&neighbourhood=Covent+Garden&price=3&cuisine=british-and-irish&cuisine=bar&type=wine-bar',
    )
    expect(resultsPath({ area: ANYWHERE, filters: NO_FILTERS })).toBe('/results')
  })

  it('reads back exactly what it wrote', () => {
    expect(paramsToQuery(queryToParams(full))).toEqual(full)
    const zone: Query = { occasion: 'family', area: { kind: 'zone', zone: 'North' }, filters: NO_FILTERS }
    expect(paramsToQuery(queryToParams(zone))).toEqual({ ...zone, filters: { ...NO_FILTERS, maxPrice: undefined } })
  })

  it("keeps the Insider's pick switch in the address", () => {
    const picks: Query = { area: ANYWHERE, filters: { ...NO_FILTERS, picksOnly: true } }
    expect(resultsPath(picks)).toBe('/results?picks=1')
    expect(paramsToQuery(queryToParams(picks)).filters.picksOnly).toBe(true)
    expect(paramsToQuery(new URLSearchParams('picks=yes')).filters.picksOnly).toBeUndefined()
  })

  it('ignores unknown or hand-edited values', () => {
    const query = paramsToQuery(
      new URLSearchParams('occasion=brunch&zone=narnia&price=9&cuisine=martian&cuisine=bar&cuisine=bar&type=cafe'),
    )
    expect(query).toEqual({
      occasion: undefined,
      area: ANYWHERE,
      filters: { maxPrice: undefined, cuisines: ['Bar'], types: [] },
    })
  })
})

describe('areaLabel', () => {
  it('describes each kind of area', () => {
    expect(areaLabel(ANYWHERE)).toBe('Anywhere in London')
    expect(areaLabel({ kind: 'zone', zone: 'East' })).toBe('East London')
    expect(areaLabel({ kind: 'neighbourhood', neighbourhood: 'Soho' })).toBe('Soho')
  })
})
