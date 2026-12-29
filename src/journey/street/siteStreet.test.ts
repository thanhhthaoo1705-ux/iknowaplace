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

describe('Choosing an area', () => {
  const central = { kind: 'zone', name: 'Central' } as const

  it('always opens the street, even when List was the last view used', () => {
    const s = new SiteStreet()
    s.setState({ view: 'list', glOff: false })
    s.startDive(central, 'date-night')
    expect(s.state).toMatchObject({ stage: 'dive', view: 'street' })
  })

  it('stays on the list on a device that can’t show the street', () => {
    const s = new SiteStreet()
    s.setState({ view: 'list', glOff: true })
    s.startDive(central, 'date-night')
    expect(s.state.view).toBe('list')
  })
})

describe('List view only (phones)', () => {
  const central = { kind: 'zone', name: 'Central' } as const

  it('starts on the List view, with no Street view to switch to', () => {
    const s = new SiteStreet(true)
    expect(s.state).toMatchObject({ view: 'list', glOff: true })
    expect(s.renderVals().canStreet).toBe(false)
  })

  it('opens the chosen area as a list, with no 3D set up', async () => {
    const s = new SiteStreet(true)
    s.startDive(central, 'date-night')
    await s.enterStreet()
    expect(s.state).toMatchObject({ stage: 'street', view: 'list', glOff: true })
    expect(s.renderer).toBeUndefined()
    expect(s.renderVals().isList).toBe(true)
    expect(s.renderVals().listItems.length).toBeGreaterThan(0)
  })

  it('goes back to the map from "← Map", not to the "no 3D" notice', async () => {
    const s = new SiteStreet(true)
    s.startDive(central, 'date-night')
    await s.enterStreet()
    s.toMap()
    expect(s.state.stage).toBe('area')
    expect(s.state.noGL).toBe(false)
  })

  it('stays list only after leaving Saved', () => {
    const s = new SiteStreet(true)
    s.showSaved()
    s.setState({ stage: 'area' })
    expect(s.state).toMatchObject({ view: 'list', glOff: true })
  })
})

describe('Street view label', () => {
  it('names the occasion by candlelight, then the area', () => {
    const s = new SiteStreet()
    s.setState({ stage: 'street', occ: 'date-night', area: { kind: 'all', name: 'London' } })
    expect(s.renderVals().stepLabel).toBe('Date night by candlelight · Anywhere in London')
    s.setState({ occ: 'just-me', area: { kind: 'zone', name: 'North' } })
    expect(s.renderVals().stepLabel).toBe('Just me, by candlelight · North London')
  })
})
