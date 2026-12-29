import { expect, it } from 'vitest'
import aiPlaces from './ai-places.json'
import menuLinks from './menu-links.json'
import insiderPlaces from './places.json'

const links = Object.entries(menuLinks)

it('has menu links only for places on the site', () => {
  const ids = new Set([...insiderPlaces, ...aiPlaces].map((p) => p.id))
  expect(links.filter(([id]) => !ids.has(id))).toEqual([])
})

it('links to web pages, never to a PDF or picture', () => {
  for (const [id, link] of links) {
    if (link) expect(new URL(link.url).pathname, id).not.toMatch(/\.(pdf|jpe?g|png|gif|webp|docx?)$/i)
  }
})
