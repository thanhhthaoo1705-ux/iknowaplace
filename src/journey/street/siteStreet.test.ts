// The site's Saved list, which reuses the street's List view (siteStreet.ts).
import { beforeAll, describe, expect, it, vi } from 'vitest'
import { places } from '../../data/places'
import { SiteStreet } from './siteStreet'

const names = places.slice(0, 3).map((p) => p.name)

// The engine reads the reduced-motion setting when it's made; the tests run outside a browser.
beforeAll(() => {
  vi.stubGlobal('window', { matchMedia: () => ({ matches: false }) })
})

describe('Saved list', () => {
  it('lists the saved places of every occasion, in the order they were saved', () => {
    const s = new SiteStreet()
    s.setSaved([names[2], names[0]])
    s.showSaved()
    expect(s.onSaved).toBe(true)
    expect(s.zonePlaces(s.state.area).map((p) => p.n)).toEqual([names[2], names[0]])
    expect(s.renderVals().listTitle).toBe('Saved')
    expect(s.renderVals().stepLabel).toBe('')
  })

  it('says so when nothing is saved', () => {
    const s = new SiteStreet()
    s.showSaved()
    expect(s.renderVals().listItems).toEqual([])
    expect(s.renderVals().listSub).toMatch(/^Nothing saved yet/)
  })

  it('is list only, and puts the visitor’s own view back on leaving', () => {
    const s = new SiteStreet()
    s.setState({ view: 'street', glOff: false })
    s.showSaved()
    expect(s.state).toMatchObject({ view: 'list', glOff: true })
    s.setState({ stage: 'area' })
    expect(s.onSaved).toBe(false)
    expect(s.state).toMatchObject({ view: 'street', glOff: false })
  })
})
