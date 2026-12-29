import { describe, expect, it } from 'vitest'
import { findMenu, isMenuPage, menuCandidates } from './menus.ts'

const home = 'https://venue.co.uk/'
const restaurant = { placeType: 'restaurant', neighbourhood: 'Soho' } as const
const bar = { placeType: 'cocktail-bar', neighbourhood: 'Soho' } as const
const best = (html: string, venue: typeof restaurant | typeof bar = restaurant, website = home) =>
  menuCandidates(html, website, website, venue)[0]

describe('menuCandidates', () => {
  it('finds the menu page', () => {
    expect(best('<a href="/about">About</a><a href="/menus">Menus</a>')).toEqual({ url: 'https://venue.co.uk/menus', kind: 'food' })
  })
  it('never picks a PDF, a picture or another site', () => {
    expect(best('<a href="/menu.pdf">Menu</a><a href="/menu.jpg">Menu</a><a href="https://other.com/menu">Menu</a>')).toBeUndefined()
  })
  it('skips menus for other things, like groups, Christmas or gift vouchers', () => {
    expect(best('<a href="/christmas-menu">Menu</a><a href="/group-menus">Group menus</a>')).toBeUndefined()
  })
  it('ignores the button that opens the navigation', () => {
    expect(best('<a href="#">Menu</a><a href="#mobile-menu">Menu</a><div id="mobile-menu"></div>')).toBeUndefined()
  })
  it('accepts a menu section on the homepage only if it exists', () => {
    expect(best('<a href="#menu">Menu</a><section id="menu"></section>')?.url).toBe('https://venue.co.uk/#menu')
    expect(best('<a href="#menu">Menu</a>')).toBeUndefined()
  })
  it('prefers food, and offers drinks alone only for bars', () => {
    expect(best('<a href="/drinks">Drinks</a><a href="/food">Food</a>', bar)?.url).toBe('https://venue.co.uk/food')
    expect(best('<a href="/cocktails">Cocktails</a>', bar)).toEqual({ url: 'https://venue.co.uk/cocktails', kind: 'drinks' })
    expect(best('<a href="/wine-list">Wine list</a>')).toBeUndefined()
  })
  it("prefers the right branch's menu", () => {
    expect(best('<a href="/hackney/menu">Menu</a><a href="/soho/menu">Menu</a>')?.url).toBe('https://venue.co.uk/soho/menu')
    const website = 'https://venue.co.uk/restaurants/one'
    expect(best('<a href="/menu">Menu</a><a href="/restaurants/one/menu">Menu</a>', restaurant, website)?.url).toBe(`${website}/menu`)
  })
})

describe('isMenuPage', () => {
  it('rejects a menu address that sends you home, to a file or elsewhere', () => {
    expect(isMenuPage('https://www.venue.co.uk/menu', home)).toBe(true)
    expect(isMenuPage('https://venue.co.uk/', home)).toBe(false)
    expect(isMenuPage('https://venue.co.uk/files/menu.pdf', home)).toBe(false)
    expect(isMenuPage('https://other.com/menu', home)).toBe(false)
  })
})

describe('findMenu', () => {
  it('leaves out a menu page that no longer opens', async () => {
    const get = async (url: string) =>
      url === home ? { ok: true as const, url, html: '<a href="/menu">Menu</a>' } : { ok: false as const, reason: 'HTTP 404' }
    expect((await findMenu({ get }, { ...restaurant, websiteUrl: home })).menu).toBeUndefined()
  })
})
